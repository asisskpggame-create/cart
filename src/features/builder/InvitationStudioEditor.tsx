import { stationery } from '../../modules/template-engine/stationery';
import { navigate } from '../../router';
import {
  centerOnCard,
  coverCrop,
  historyShortcut,
  TEXT_ENTRY_SELECTOR,
  moveLayers,
  nextZIndex,
  outsideSafeArea,
  reorderLayer,
  type LayerMove,
  SAFE_MARGIN,
} from './layer-tools';
import { FontSizeField } from './FontSizeField';
import { ColorField } from './ColorField';
import { PositionField } from './PositionField';
import { EnvelopeDesignPanel } from './EnvelopeDesignPanel';
import { EVENT_FIELDS, EMPTY_EVENT, readEventDetails, personalizedTitle, type EventDetails } from '../../modules/template-engine/event-details';
import {
  draftProjectPath,
  draftStorageKey,
  draftTemplatePath,
  isDraftEditorPath,
  parseDraftId,
  rememberDraftReference,
  resolveDraftReference,
} from './draft-reference';
import {
  markDraftEdited,
  draftSaveStatus,
  needsDraftWarning,
  type DraftSaveStatus,
} from './draft-save-state';
import { auth as firebaseAuth, googleAuthProvider } from '../../lib/firebase';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import Konva from 'konva';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  Music,
  Type,
  Image as ImageIcon,
  Square,
  ArrowRight,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Lock,
  Unlock,
  Copy,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Layers,
  Save,
  Eye,
  History,
  Upload,
  MoveUp,
  MoveDown,
  Grid,
  FolderKanban,
} from 'lucide-react';
import {
  INITIAL_MASTER_TEMPLATES,
  CanvasElementSchemaZod,
  AudioConfigurationSchemaZod,
  OpeningSceneSequenceSchemaZod,
  type CanvasElementSpec,
  type ValidatedTemplateSpec,
  type SupportedLocale,
} from '../../modules/template-engine/template-schema';

import { inviteAudio, BUILTIN_MUSIC_LIBRARY } from '../../modules/audio-engine/web-audio-synth';

interface StudioEditorProps {
  initialLocale?: SupportedLocale;
  initialTemplate?: ValidatedTemplateSpec;
}

interface VersionSnapshot {
  versionId: string;
  label: string;
  savedAt: string;
  elements: CanvasElementSpec[];
}

export const InvitationStudioEditor: React.FC<StudioEditorProps> = (props) => {
  const [uid, setUid] = useState<string | null>();
  useEffect(() => onAuthStateChanged(firebaseAuth, (user) => setUid(user?.uid ?? null)), []);
  if (uid === undefined) return <p role="status">در حال بررسی حساب…</p>;
  return <AccountEditor key={uid ?? ''} {...props} account={uid} />;
};

const StudioGuestPreview = React.lazy(() => import('./StudioGuestPreview').then(m => ({ default: m.StudioGuestPreview })));

const AccountEditor: React.FC<StudioEditorProps & { account: string | null }> = ({
  account,
  initialTemplate,
  initialLocale = 'fa',
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewButton = useRef<HTMLButtonElement>(null);
  const [activeTemplate, setActiveTemplate] = useState<ValidatedTemplateSpec>(
    initialTemplate ?? INITIAL_MASTER_TEMPLATES[0]
  );
  const [locale, setLocale] = useState<SupportedLocale>(initialLocale);
  const [elements, setElements] = useState<CanvasElementSpec[]>(
    () => (initialTemplate ?? INITIAL_MASTER_TEMPLATES[0]).elements
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    (initialTemplate ?? INITIAL_MASTER_TEMPLATES[0]).elements[0]?.id ?? null
  );

  const [batchIds, setBatchIds] = useState<string[]>([]);
  useEffect(() => {
    setBatchIds([]);
  }, [activeTemplate.slug]);
  // Undo / Redo Stacks
  const [undoStack, setUndoStack] = useState<CanvasElementSpec[][]>([]);
  const [redoStack, setRedoStack] = useState<CanvasElementSpec[][]>([]);

  // Zoom, Snap Guides, and Active Scene/Page Tab
  const [tool, setTool] = useState<'design' | 'text' | 'music' | 'canvas'>('canvas');
  const closeTool = () => {
    stopAudio();
    setTool('canvas');
  };
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape' && window.matchMedia('(max-width: 1023px)').matches) closeTool();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [localAudio, setLocalAudio] = useState('');
  const audioUrl = useRef<string | null>(null);
  const stopAudio = () => {
    inviteAudio.stopMusic(0);
    setAudioPlaying(false);
  };
  useEffect(
    () => () => {
      inviteAudio.stopMusic(0);
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    },
    []
  );
  const changeAudio = (patch: Partial<ValidatedTemplateSpec['audioConfig']>) => {
    setActiveTemplate((t) => ({ ...t, audioConfig: { ...t.audioConfig, ...patch } }));
    setSaveStatus(markDraftEdited);
  };
  const [zoom, setZoom] = useState(0.85);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const fitCanvas = useCallback(() => {
    const width = workspaceRef.current?.clientWidth;
    if (width)
      setZoom(
        Math.min(
          0.85,
          Math.max(
            0.28,
            (window.innerHeight - (window.innerWidth < 1024 ? 300 : 312)) /
              activeTemplate.canvasHeight
          ),
          Math.max(
            0.05,
            (width - (window.innerWidth >= 640 ? 74 : 52)) / activeTemplate.canvasWidth
          )
        )
      );
  }, [activeTemplate.canvasWidth, activeTemplate.canvasHeight]);
  useEffect(() => {
    const node = workspaceRef.current;
    if (!node) return;
    fitCanvas();
    const observer = new ResizeObserver(fitCanvas);
    observer.observe(node);
    window.addEventListener('resize', fitCanvas);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fitCanvas);
    };
  }, [fitCanvas]);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  // Inline Text Editing Input
  const [inlineEditingText, setInlineEditingText] = useState<string>('');

  // Autosave & PostgreSQL Save Status
  const [saveStatus, setSaveStatus] = useState<DraftSaveStatus>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>('');
  const [versionHistory, setVersionHistory] = useState<VersionSnapshot[]>([
    {
      versionId: 'v_initial',
      label: 'نسخه پایه قالب (بدون تغییر در قالب اصلی)',
      savedAt: new Date().toLocaleTimeString('fa-IR'),
      elements: (initialTemplate ?? INITIAL_MASTER_TEMPLATES[0]).elements,
    },
  ]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState<boolean>(false);

  // Konva Stage & Refs
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const layerRef = useRef<Konva.Layer | null>(null);
  const guidesLayerRef = useRef<Konva.Layer | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const saveInFlight = useRef(false);
  const editorMounted = useRef(true);
  useEffect(() => {
    editorMounted.current = true;
    return () => { editorMounted.current = false; };
  }, []);
  const [restoreStatus, setRestoreStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const projectId = useRef<number | null>(null);
  const [eventDetails, setEventDetails] = useState<EventDetails>(EMPTY_EVENT);
  const eventComplete = EVENT_FIELDS.every(([key]) => eventDetails[key].trim());
  const latest = useRef({ activeTemplate, elements, locale, eventDetails });
  latest.current = { activeTemplate, elements, locale, eventDetails };
  useEffect(() => {
    projectId.current = null;
    setEventDetails(EMPTY_EVENT);
    let cancelled = false;
    let controller: AbortController | undefined;
    setRestoreStatus('loading');
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if ((user?.uid ?? null) !== account) return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      setRestoreStatus('loading');
      try {
        if (!user) {
          if (!cancelled) setRestoreStatus('ready');
          return;
        }
        const key = draftStorageKey(user.uid, activeTemplate.slug);
        const reference = resolveDraftReference(location.search, activeTemplate.slug, () =>
          localStorage.getItem(key)
        );
        if (reference.kind === 'invalid') throw new Error('Invalid project reference');
        if (reference.kind === 'new') {
          if (cancelled || request.signal.aborted) return;
          // A new authenticated draft starts from the catalog, never from another project's preview.
          const base = INITIAL_MASTER_TEMPLATES.find((t) => t.slug === activeTemplate.slug);
          if (base) {
            setActiveTemplate(base);
            setElements(base.elements);
            setSelectedId(base.elements[0]?.id ?? null);
            setBatchIds([]);
            setUndoStack([]);
            setRedoStack([]);
            setVersionHistory([
              { versionId: 'v_initial', label: 'نسخه پایه قالب', savedAt: '', elements: base.elements },
            ]);
          }
          setLastSavedTime('');
          setSaveStatus('saved');
          setRestoreStatus('ready');
          return;
        }
        const { id } = reference;
        const response = await fetch(`/api/v1/invite/studio/project/${id}`, {
          headers: { Authorization: `Bearer ${await user.getIdToken()}` },
          signal: request.signal,
        });
        if (!response.ok) throw new Error('Restore failed');
        const { data } = await response.json();
        if (parseDraftId(data?.id) !== id) throw new Error('Project ID mismatch');
        const decode = (value: unknown) => (typeof value === 'string' ? JSON.parse(value) : value);
        const canvas = decode(data.canvasStateJson);
        if (canvas.templateSlug !== activeTemplate.slug) throw new Error('Template mismatch');
        const restored = CanvasElementSchemaZod.array().parse(canvas.elements);
        const audio = AudioConfigurationSchemaZod.parse(decode(data.audioConfigJson));
        const opening = OpeningSceneSequenceSchemaZod.parse(decode(data.openingSceneConfigJson));
        if (
          cancelled ||
          request.signal.aborted ||
          firebaseAuth.currentUser?.uid !== user.uid ||
          !isDraftEditorPath(location.pathname, activeTemplate.id)
        )
          return;
        projectId.current = id;
        rememberDraftReference(
          () => history.replaceState(
            history.state, '', draftProjectPath(activeTemplate.id, activeTemplate.slug, id)
          ),
          () => localStorage.setItem(key, String(id))
        );
        setElements(restored);
        setEventDetails(readEventDetails(canvas.eventDetails, readEventDetails(data.eventDetails)));
        setActiveTemplate((t) => ({ ...t, audioConfig: audio, openingSequence: opening }));
        if (['fa', 'en', 'ar'].includes(canvas.locale)) setLocale(canvas.locale);
        setSelectedId(restored[0]?.id ?? null);
        setBatchIds([]);
        setUndoStack([]);
        setRedoStack([]);
        setVersionHistory([
          { versionId: 'v_restored', label: 'پیش‌نویس بازیابی‌شده', savedAt: '', elements: restored },
          ...INITIAL_MASTER_TEMPLATES.filter((t) => t.slug === activeTemplate.slug).map((t) => ({
            versionId: 'v_initial', label: 'نسخه پایه قالب', savedAt: '', elements: t.elements,
          })),
        ]);
        setLastSavedTime('');
        setSaveStatus('saved');
        setRestoreStatus('ready');
        setNotice('پیش‌نویس ذخیره‌شده بازیابی شد.');
      } catch {
        if (!cancelled && !request.signal.aborted) setRestoreStatus('error');
      }
    });
    return () => {
      cancelled = true;
      controller?.abort();
      unsubscribe();
    };
  }, [activeTemplate.slug, restoreAttempt]);
  const selectedElement = elements.find((el) => el.id === selectedId) ?? null;
  const unsafeLayers = outsideSafeArea(
    elements,
    activeTemplate.canvasWidth,
    activeTemplate.canvasHeight
  );

  // Push state to undo stack before mutating elements
  // Continuous typing in one field is a single undo step
  const lastEdit = useRef({ key: '', at: 0 });
  const updateElementsWithHistory = useCallback(
    (
      updater: CanvasElementSpec[] | ((prev: CanvasElementSpec[]) => CanvasElementSpec[]),
      mergeKey = ''
    ) => {
      const next = typeof updater === 'function' ? updater(elements) : updater;
      if (JSON.stringify(next) === JSON.stringify(elements)) return;
      const now = Date.now();
      const merge =
        mergeKey !== '' && mergeKey === lastEdit.current.key && now - lastEdit.current.at < 1000;
      lastEdit.current = { key: mergeKey, at: now };
      setUndoStack((u) => (merge && u.length ? u : [...u.slice(-49), elements]));
      setRedoStack([]);
      setSaveStatus(markDraftEdited);
      setElements(next);
    },
    [elements]
  );

  // Switch Master Template without mutating original template definitions
  const handleSelectMasterTemplate = (tpl: ValidatedTemplateSpec) => {
    if (tpl.id === activeTemplate.id || saveInFlight.current) return;
    if (needsDraftWarning(saveStatus) && !window.confirm('تغییرات ذخیره نشده‌اند. قالب عوض شود؟'))
      return;
    const fresh = new URLSearchParams(location.search).get('new') === '1';
    navigate(draftTemplatePath(tpl.id, fresh));
  };

  const startNewDraft = () => {
    if (!window.confirm('پیش‌نویس جدید از قالب پایه شروع شود؟ پروژه قبلی حذف نمی‌شود.')) return;
    history.replaceState(history.state, '', draftTemplatePath(activeTemplate.id, true));
    setRestoreStatus('loading');
    setRestoreAttempt((attempt) => attempt + 1);
  };

  // Sync inline editor text when selected element changes
  useEffect(() => {
    if (selectedElement) {
      const val =
        locale === 'fa'
          ? selectedElement.textFa
          : locale === 'ar'
            ? selectedElement.textAr || selectedElement.textFa
            : selectedElement.textEn;
      setInlineEditingText(val || '');
    } else {
      setInlineEditingText('');
    }
  }, [selectedElement, locale]);

  // Save Project to PostgreSQL Backend
  const saveProjectToPostgres = useCallback(
    async (label = 'ذخیره دستی پروژه در PostgreSQL') => {
      if (saveInFlight.current || restoreStatus !== 'ready') return;
      saveInFlight.current = true;
      setSaveStatus('saving');
      try {
        const user = firebaseAuth.currentUser;
        if (!user || user.uid !== account) throw new Error('Authentication required');
        const storageKey = draftStorageKey(user.uid, activeTemplate.slug);
        const storedId = projectId.current;
        const res = await fetch('/api/v1/invite/studio/save-project', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${await user.getIdToken()}`,
          },
          body: JSON.stringify({
            ...(storedId !== null && storedId > 0 ? { eventId: storedId } : {}),
            title: personalizedTitle(activeTemplate.localizedMeta.fa.title),
            locale,
            envelopeStyle: activeTemplate.openingSequence.envelopeStyle,
            // Send only filled fields so an empty form never erases stored values.
            ...Object.fromEntries(
              Object.entries(eventDetails).filter(([, value]) => value.trim())
            ),
            waxSealMonogram: activeTemplate.openingSequence.waxSealMonogram,
            canvasStateJson: {
              templateSlug: activeTemplate.slug,
              locale,
              canvasWidth: activeTemplate.canvasWidth,
              canvasHeight: activeTemplate.canvasHeight,
              backgroundColor: activeTemplate.palette.backgroundHex,
              elements,
              eventDetails,
            },
            openingSceneConfigJson: activeTemplate.openingSequence,
            audioConfigJson: activeTemplate.audioConfig,
            versionLabel: label,
          }),
        });
        if (res.ok) {
          const result = await res.json();
          const id = parseDraftId(result.data?.id);
          if (id === null || (storedId !== null && id !== storedId))
            throw new Error('Invalid project ID');
          if (!editorMounted.current || firebaseAuth.currentUser?.uid !== user.uid) return;
          projectId.current = id;
          const remembered = rememberDraftReference(
            () => {
              if (!isDraftEditorPath(location.pathname, activeTemplate.id))
                throw new Error('Editor no longer active');
              history.replaceState(
                history.state, '', draftProjectPath(activeTemplate.id, activeTemplate.slug, id)
              );
            },
            () => localStorage.setItem(storageKey, String(id))
          );
          if (!remembered)
            setNotice('ذخیره انجام شد. برای باز کردن دوباره از داشبورد استفاده کنید.');
          const nowStr = new Date().toLocaleTimeString('fa-IR');
          setSaveStatus(
            draftSaveStatus(
              latest.current.elements === elements &&
                latest.current.activeTemplate === activeTemplate &&
                latest.current.locale === locale &&
                latest.current.eventDetails === eventDetails
            )
          );
          setLastSavedTime(nowStr);
          setVersionHistory((prev) => [
            {
              versionId: `v_${Date.now()}`,
              label,
              savedAt: nowStr,
              elements: JSON.parse(JSON.stringify(elements)),
            },
            ...prev.slice(0, 11),
          ]);
        } else if (editorMounted.current) {
          setSaveStatus('error');
        }
      } catch {
        if (editorMounted.current) setSaveStatus('error');
      } finally {
        saveInFlight.current = false;
      }
    },
    [account, activeTemplate, elements, locale, eventDetails, restoreStatus]
  );

  const [authBusy, setAuthBusy] = useState(false);
  async function changeAccount() {
    if (authBusy || saveInFlight.current) return;
    if (
      needsDraftWarning(saveStatus) &&
      !window.confirm('با تغییر حساب، ویرایش‌های ذخیره‌نشده از دست می‌روند. ادامه می‌دهید؟')
    )
      return;
    setAuthBusy(true);
    setNotice('');
    try {
      if (account) await signOut(firebaseAuth);
      else await signInWithPopup(firebaseAuth, googleAuthProvider);
    } catch (error) {
      const code = (error as { code?: string }).code;
      setNotice(
        code === 'auth/popup-closed-by-user'
          ? 'ورود لغو شد.'
          : code === 'auth/popup-blocked'
            ? 'اجازه باز شدن پنجره ورود را در مرورگر فعال کنید.'
            : 'تغییر حساب انجام نشد. دوباره تلاش کنید.'
      );
    } finally {
      setAuthBusy(false);
    }
  }

  // Autosave debounce when unsaved changes occur
  useEffect(() => {
    if (!account || saveStatus !== 'unsaved' || restoreStatus !== 'ready') return;
    const timer = window.setTimeout(() => {
      void saveProjectToPostgres('ذخیره خودکار (Autosave)');
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [account, saveStatus, saveProjectToPostgres, restoreStatus]);

  // Warn on reload/closing while a draft is dirty or a request is pending.
  useEffect(() => {
    if (!needsDraftWarning(saveStatus)) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveStatus]);

  useEffect(() => {
    let active = true;
    void document.fonts.load('39px Amiri', 'دعوت').then(() => {
      if (active) layerRef.current?.batchDraw();
    });
    return () => {
      active = false;
    };
  }, []);
  // Build & Render Native Konva.Stage inside stageContainerRef
  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container) return;

    const width = activeTemplate.canvasWidth;
    const height = activeTemplate.canvasHeight;

    if (!stageRef.current) {
      const stage = new Konva.Stage({
        container,
        width: width * zoom,
        height: height * zoom,
        scaleX: zoom,
        scaleY: zoom,
      });
      const mainLayer = new Konva.Layer();
      const guidesLayer = new Konva.Layer();
      stage.add(mainLayer);
      stage.add(guidesLayer);
      stageRef.current = stage;
      layerRef.current = mainLayer;
      guidesLayerRef.current = guidesLayer;
    }

    const stage = stageRef.current;
    const layer = layerRef.current!;
    const guidesLayer = guidesLayerRef.current!;

    stage.width(width * zoom);
    stage.height(height * zoom);
    stage.scale({ x: zoom, y: zoom });

    layer.destroyChildren();
    guidesLayer.destroyChildren();

    // 1. Background Surface
    const bgRect = new Konva.Rect({
      x: 0,
      y: 0,
      width,
      height,
      fill: activeTemplate.palette.surfaceHex || activeTemplate.palette.backgroundHex,
      listening: true,
    });
    bgRect.on('click tap', () => {
      setSelectedId(null);
    });
    layer.add(bgRect);

    // 2. Render sorted elements by zIndex
    const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    let selectedNode: Konva.Node | null = null;

    sorted.forEach((el) => {
      if (el.type === 'IMAGE_PLACEHOLDER' && el.imageUrl) {
        const node = new Konva.Image({
          id: el.id,
          x: el.x,
          y: el.y,
          width: el.width,
          height: el.height,
          rotation: el.rotation,
          opacity: el.opacity,
          draggable: !el.isLocked,
          image: new window.Image(),
        });
        const img = new window.Image();
        img.onload = () => {
          if (node.getLayer()) {
            node.image(img);
            node.crop(
              coverCrop(
                img.naturalWidth,
                img.naturalHeight,
                el.width,
                el.height,
                el.cropZoom,
                el.cropX,
                el.cropY
              )
            );
            node.getLayer()?.batchDraw();
          }
        };
        img.src = el.imageUrl;
        node.on('click tap', (e) => {
          e.cancelBubble = true;
          setSelectedId(el.id);
        });
        node.on('dragend transformend', () => {
          updateElementsWithHistory((prev) =>
            prev.map((item) =>
              item.id === el.id
                ? {
                    ...item,
                    x: Math.round(node.x()),
                    y: Math.round(node.y()),
                    width: Math.max(20, node.width() * node.scaleX()),
                    height: Math.max(20, node.height() * node.scaleY()),
                    rotation: node.rotation(),
                  }
                : item
            )
          );
        });
        layer.add(node);
        if (selectedId === el.id) selectedNode = node;
        return;
      }
      if (el.type === 'ORNAMENT_FRAME' || el.type === 'DIVIDER') {
        const rectNode = new Konva.Rect({
          id: el.id,
          x: el.x,
          y: el.y,
          width: el.width,
          height: Math.max(el.height, el.type === 'DIVIDER' ? 3 : 20),
          fill: el.type === 'DIVIDER' ? el.fill : undefined,
          stroke: el.fill || activeTemplate.palette.accentGoldHex,
          strokeWidth: el.type === 'DIVIDER' ? 1 : 0,
          listening: el.type !== 'ORNAMENT_FRAME' || !el.isLocked,
          opacity: el.opacity,
          rotation: el.rotation,
          draggable: !el.isLocked,
        });

        if (el.type === 'ORNAMENT_FRAME') {
          const art = new Image();
          art.onload = () => {
            if (!rectNode.getLayer()) return;
            rectNode.fillPatternScale({
              x: el.width / art.naturalWidth,
              y: el.height / art.naturalHeight,
            });
            rectNode.fillPatternImage(art);
            layer.batchDraw();
          };
          art.src = stationery[activeTemplate.palette.borderStyle];
        } else if (el.isLocked) {
          rectNode.height(1);
          rectNode.offsetY(-el.height / 2);
        }
        rectNode.on('click tap', (e) => {
          e.cancelBubble = true;
          setSelectedId(el.id);
        });

        rectNode.on('dragmove', () => {
          guidesLayer.destroyChildren();
          if (snapEnabled) {
            const centerX = width / 2;
            const nodeCenterX = rectNode.x() + rectNode.width() / 2;
            if (Math.abs(nodeCenterX - centerX) < 8) {
              rectNode.x(centerX - rectNode.width() / 2);
              const guideLine = new Konva.Line({
                points: [centerX, 0, centerX, height],
                stroke: '#C5A059',
                strokeWidth: 1.5,
                dash: [6, 4],
              });
              guidesLayer.add(guideLine);
            }
          }
          guidesLayer.batchDraw();
        });

        rectNode.on('dragend transformend', () => {
          guidesLayer.destroyChildren();
          guidesLayer.batchDraw();
          const newX = Math.round(rectNode.x());
          const newY = Math.round(rectNode.y());
          const newW = Math.max(20, Math.round(rectNode.width() * rectNode.scaleX()));
          const newH = Math.max(4, Math.round(rectNode.height() * rectNode.scaleY()));
          const newRot = Math.round(rectNode.rotation());
          rectNode.scaleX(1);
          rectNode.scaleY(1);

          updateElementsWithHistory((prev) =>
            prev.map((item) =>
              item.id === el.id
                ? { ...item, x: newX, y: newY, width: newW, height: newH, rotation: newRot }
                : item
            )
          );
        });

        layer.add(rectNode);
        if (el.id === selectedId) {
          selectedNode = rectNode;
        }
      } else {
        // Text, Badge, or Image Placeholder rendered on Konva Canvas
        const textContent =
          locale === 'fa'
            ? el.textFa
            : locale === 'ar'
              ? el.textAr || el.textFa
              : el.textEn || el.textFa;

        const textNode = new Konva.Text({
          id: el.id,
          x: el.x,
          y: el.y,
          width: el.width,
          direction: locale === 'en' ? 'ltr' : 'rtl',
          text: textContent ?? '',
          fontSize: el.fontSize,
          fontFamily: el.fontFamily || 'Vazirmatn',
          fontStyle: el.fontWeight === 'bold' ? 'bold' : 'normal',
          fill: el.fill,
          align: el.align,
          lineHeight: el.lineHeight || 1.5,
          letterSpacing: locale === 'en' ? el.letterSpacing || 0 : 0,
          opacity: el.opacity,
          rotation: el.rotation,
          draggable: !el.isLocked,
          padding: 6,
        });

        textNode.height(Math.max(el.height, textNode.height()));
        textNode.verticalAlign('middle');
        textNode.on('click tap', (e) => {
          e.cancelBubble = true;
          setSelectedId(el.id);
        });

        textNode.on('dragmove', () => {
          guidesLayer.destroyChildren();
          if (snapEnabled) {
            const centerX = width / 2;
            const nodeCenterX = textNode.x() + textNode.width() / 2;
            if (Math.abs(nodeCenterX - centerX) < 10) {
              textNode.x(centerX - textNode.width() / 2);
              const vGuide = new Konva.Line({
                points: [centerX, 0, centerX, height],
                stroke: '#C5A059',
                strokeWidth: 1.5,
                dash: [6, 4],
              });
              guidesLayer.add(vGuide);
            }
            const centerY = height / 2;
            const nodeCenterY = textNode.y() + textNode.height() / 2;
            if (Math.abs(nodeCenterY - centerY) < 10) {
              textNode.y(centerY - textNode.height() / 2);
              const hGuide = new Konva.Line({
                points: [0, centerY, width, centerY],
                stroke: '#1E4D3B',
                strokeWidth: 1.5,
                dash: [6, 4],
              });
              guidesLayer.add(hGuide);
            }
          }
          guidesLayer.batchDraw();
        });

        textNode.on('dragend transformend', () => {
          guidesLayer.destroyChildren();
          guidesLayer.batchDraw();
          const newX = Math.round(textNode.x());
          const newY = Math.round(textNode.y());
          const newW = Math.max(60, Math.round(textNode.width() * textNode.scaleX()));
          const newRot = Math.round(textNode.rotation());
          textNode.scaleX(1);
          textNode.scaleY(1);

          updateElementsWithHistory((prev) =>
            prev.map((item) =>
              item.id === el.id
                ? { ...item, x: newX, y: newY, width: newW, rotation: newRot }
                : item
            )
          );
        });

        textNode.height(Math.max(el.height, textNode.height()));
        textNode.verticalAlign('middle');
        layer.add(textNode);
        if (el.id === selectedId) {
          selectedNode = textNode;
        }
      }
    });

    // Safe-area guide; follows the guide-lines toggle and never catches taps
    if (snapEnabled) {
      layer.add(
        new Konva.Rect({
          x: SAFE_MARGIN,
          y: SAFE_MARGIN,
          width: width - SAFE_MARGIN * 2,
          height: height - SAFE_MARGIN * 2,
          stroke: '#C5A059',
          strokeWidth: 1,
          dash: [4, 6],
          opacity: 0.6,
          listening: false,
        })
      );
    }

    // 3. Attach Konva.Transformer to active selection
    if (selectedNode && !elements.find((el) => el.id === selectedId)?.isLocked) {
      const tr = new Konva.Transformer({
        nodes: [selectedNode],
        borderStroke: '#C5A059',
        borderStrokeWidth: 1.5,
        anchorStroke: '#1C1B1A',
        anchorFill: '#FAF7F2',
        anchorSize: 9,
        rotateAnchorOffset: 24,
        enabledAnchors: [
          'top-left',
          'top-right',
          'bottom-left',
          'bottom-right',
          'middle-left',
          'middle-right',
        ],
      });
      layer.add(tr);
    }

    layer.batchDraw();
  }, [activeTemplate, elements, selectedId, zoom, locale, snapEnabled, updateElementsWithHistory]);

  // Cleanup Konva Stage on unmount
  useEffect(() => {
    return () => {
      if (stageRef.current) {
        stageRef.current.destroy();
        stageRef.current = null;
      }
    };
  }, []);

  // Studio Tool Actions
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    lastEdit.current.key = '';
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r.slice(-49), elements]);
    setUndoStack((u) => u.slice(0, -1));
    setElements(previous);
    setSelectedId((id) => (previous.some((el) => el.id === id) ? id : null));
    setSaveStatus(markDraftEdited);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    lastEdit.current.key = '';
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u.slice(-49), elements]);
    setRedoStack((r) => r.slice(0, -1));
    setElements(next);
    setSelectedId((id) => (next.some((el) => el.id === id) ? id : null));
    setSaveStatus(markDraftEdited);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        restoreStatus !== 'ready' ||
        target?.closest(TEXT_ENTRY_SELECTOR) || document.querySelector('dialog[open]')
      )
        return;
      const action = historyShortcut(event);
      if (!action) return;
      event.preventDefault();
      if (action === 'redo') handleRedo();
      else handleUndo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [elements, undoStack, redoStack, restoreStatus]);

  const handleAddTextLayer = () => {
    const newId = `el_text_${Date.now()}`;
    const newLayer: CanvasElementSpec = {
      id: newId,
      type: 'TEXT',
      name: 'لایه متن جدید',
      x: 60,
      y: 320,
      width: 400,
      height: 60,
      rotation: 0,
      zIndex: nextZIndex(elements),
      isLocked: false,
      opacity: 1,
      textFa: 'متن دعوت‌نامه سفارشی خود را اینجا بنویسید',
      textEn: 'Write your custom luxury invitation text here',
      textAr: 'اكتب نص الدعوة المخصص هنا',
      fontFamily: 'Vazirmatn',
      fontSize: 20,
      fontWeight: 'bold',
      letterSpacing: 0,
      lineHeight: 1.6,
      align: 'center',
      fill: activeTemplate.palette.primaryTextHex,
    };
    updateElementsWithHistory((prev) => [...prev, newLayer]);
    setSelectedId(newId);
  };

  const handleAddOrnamentBorder = () => {
    const newId = `el_ornament_${Date.now()}`;
    const newLayer: CanvasElementSpec = {
      id: newId,
      type: 'ORNAMENT_FRAME',
      name: 'کادر طلاکوب تزئینی',
      x: 36,
      y: 36,
      width: activeTemplate.canvasWidth - 72,
      height: activeTemplate.canvasHeight - 72,
      rotation: 0,
      zIndex: nextZIndex(elements),
      isLocked: false,
      opacity: 0.85,
      textFa: '',
      textEn: '',
      textAr: '',
      fontFamily: 'Vazirmatn',
      fontSize: 16,
      fontWeight: 'normal',
      letterSpacing: 0,
      lineHeight: 1.4,
      align: 'center',
      fill: '#C5A059',
    };
    updateElementsWithHistory((prev) => [...prev, newLayer]);
    setSelectedId(newId);
  };

  const uploadMedia = async (file: File) => {
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error('ابتدا وارد حساب شوید.');
    const res = await fetch('/api/v1/invite/media', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${await user.getIdToken()}`,
        'Content-Type': 'application/octet-stream',
      },
      body: file,
    });
    if (!res.ok)
      throw new Error(
        res.status === 413
          ? 'حجم فایل یا سهمیه ذخیره‌سازی بیش از حد مجاز است.'
          : res.status === 429
            ? 'تعداد درخواست‌ها زیاد است؛ کمی بعد تلاش کنید.'
            : 'آپلود ناموفق بود.'
      );
    return (await res.json()).url as string;
  };
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (!['image/png', 'image/jpeg'].includes(file.type))
        throw new Error('PNG یا JPEG انتخاب کنید.');
      const imageUrl = await uploadMedia(file);
      const id = `el_img_${Date.now()}`;
      updateElementsWithHistory((prev) => [
        ...prev,
        {
          id,
          type: 'IMAGE_PLACEHOLDER',
          name: file.name,
          x: 90,
          y: 240,
          width: 240,
          height: 240,
          rotation: 0,
          zIndex: nextZIndex(prev),
          isLocked: false,
          opacity: 1,
          imageUrl,
          textFa: '',
          textEn: '',
          textAr: '',
          fontFamily: 'Vazirmatn',
          fontSize: 22,
          fontWeight: 'normal',
          fill: '#1C1B1A',
          letterSpacing: 0,
          lineHeight: 1.5,
          align: 'center',
        },
      ]);
      setSelectedId(id);
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'آپلود ناموفق');
    }
  };

  const handleDuplicateSelected = () => {
    if (!selectedElement) return;
    const copyId = `${selectedElement.id}_copy_${crypto.randomUUID()}`;
    const copy: CanvasElementSpec = {
      ...selectedElement,
      id: copyId,
      name: `${selectedElement.name} (کپی)`,
      x: selectedElement.x + 20,
      y: selectedElement.y + 20,
      zIndex: nextZIndex(elements),
      isLocked: false,
    };
    updateElementsWithHistory((prev) => [...prev, copy]);
    setSelectedId(copyId);
  };

  const handleDeleteSelected = () => {
    if (!selectedElement || selectedElement.isLocked) return;
    updateElementsWithHistory((prev) => prev.filter((item) => item.id !== selectedElement.id));
    setSelectedId(null);
  };

  const handlePropertyChange = <K extends keyof CanvasElementSpec>(
    key: K,
    value: CanvasElementSpec[K],
    continuous = false
  ) => {
    if (!selectedId || selectedElement?.isLocked) return;
    updateElementsWithHistory(
      (prev) => prev.map((item) => (item.id === selectedId ? { ...item, [key]: value } : item)),
      String(key).startsWith('text') || key === 'fontSize' || continuous
        ? `${selectedId}:${String(key)}`
        : ''
    );
  };

  const handleMoveLayerOrder = (move: LayerMove) => {
    if (!selectedElement || selectedElement.isLocked) return;
    updateElementsWithHistory((prev) => reorderLayer(prev, selectedElement.id, move));
  };
  const canMoveLayer = (move: LayerMove) =>
    !!selectedElement &&
    !selectedElement.isLocked &&
    reorderLayer(elements, selectedElement.id, move) !== elements;

  const [couponCode, setCouponCode] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState('');
  const [share, setShare] = useState('');
  useEffect(() => {
    setShare('');
    setNotice('');
  }, [activeTemplate.slug]);
  async function publish() {
    const user = firebaseAuth.currentUser;
    if (!user || user.uid !== account) return setNotice('برای انتشار وارد حساب شوید.');
    setPublishing(true);
    setNotice('');
    try {
      const id = projectId.current;
      if (!id) return setNotice('ابتدا پروژه را ذخیره کنید.');
      if (!eventComplete) return setNotice('پیش از انتشار، «مشخصات مراسم» را کامل کنید.');
      const headers = {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + (await user.getIdToken()),
      };
      const post = async (path: string, body: object) => {
        const result = await fetch('/api/v1/invite/events/' + id + '/' + path, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });
        if (path === 'checkout' && result.status === 400)
          throw Error('کد تخفیف نامعتبر یا تمام شده است.');
        if (result.status === 409)
          throw Error('درخواست پرداخت در حال انجام است. کمی بعد دوباره تلاش کنید.');
        if (!result.ok) throw Error();
        return result.json();
      };
      let quote = await post('checkout', { couponCode });
      if (quote.amount) {
        if (
          !window.confirm(
            (quote.discount
              ? 'قیمت پایه: ' +
                quote.base.toLocaleString('fa-IR') +
                ' تومان\nتخفیف: ' +
                quote.discount.toLocaleString('fa-IR') +
                ' تومان\n'
              : '') +
              'پرداخت ' +
              quote.amount.toLocaleString('fa-IR') +
              ' تومان برای انتشار این دعوت‌نامه؟'
          )
        )
          return;
        quote = await post('checkout', { confirmToman: quote.amount, couponCode });
      }
      if (firebaseAuth.currentUser !== user) return;
      if (quote.url) return window.location.assign(quote.url);
      if (!quote.ready) return setNotice('مبلغ تغییر کرد. دوباره بررسی کنید.');
      const published = await post('toggle-publish', { isPublished: true });
      setShare('/i/' + activeTemplate.id + '?event=' + encodeURIComponent(published.data.slug));
      setNotice('دعوت‌نامه منتشر شد.');
    } catch (e) {
      setNotice(
        e instanceof Error && e.message
          ? e.message
          : 'انتشار انجام نشد. وضعیت اتصال و درگاه را بررسی کنید.'
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <section dir="rtl" className="studio-frame flex flex-col bg-ink text-paper">
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-white/10">
        <button
          type="button"
          className="flex items-center gap-1 min-h-11 text-sm"
          onClick={() => {
            if (
              saveStatus === 'saved' ||
              window.confirm('تغییرات ذخیره نشده‌اند. از استودیو خارج شوید؟')
            )
              navigate('/templates');
          }}
        >
          <ArrowRight size={18} />
          قالب‌ها
        </button>
        <h1 className="truncate text-sm font-bold">
          {activeTemplate.localizedMeta.fa.title.split('(')[0]}
        </h1>
        <span className="hidden lg:block truncate text-sm">
          {account ? firebaseAuth.currentUser?.email || 'حساب من' : 'حالت مهمان'}
        </span>
        <button
          type="button"
          className="min-h-11 rounded-lg border border-gold/60 px-2 text-xs shrink-0 text-paper disabled:opacity-50"
          onClick={changeAccount}
          disabled={authBusy || saveStatus === 'saving' || publishing}
        >
          {authBusy ? 'لطفاً صبر کنید…' : account ? 'خروج از حساب' : 'ورود با گوگل'}
        </button>
      </div>
      {restoreStatus !== 'ready' && (
        <div role="status" className="p-5">
          {!account ? (
            'حالت مهمان · برای ذخیره، پیش از ویرایش وارد شوید'
          ) : restoreStatus === 'loading' ? (
            'در حال بازیابی پروژه…'
          ) : (
            <div className="space-y-2">
              <p>پیش‌نویس بازیابی نشد. پروژه دیگری به‌جای آن باز نشده است.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="min-h-11 rounded-lg border border-gold/60 px-3" onClick={() => setRestoreAttempt((v) => v + 1)}>
                  تلاش دوباره
                </button>
                <button type="button" className="min-h-11 rounded-lg border border-white/30 px-3" onClick={startNewDraft}>
                  شروع پیش‌نویس جدید
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <div inert={restoreStatus !== 'ready' || publishing} className="contents">
        <details className="shrink-0 border-b border-white/10 px-4">
          <summary className="min-h-11 flex items-center cursor-pointer text-sm font-bold">
            مشخصات مراسم{eventComplete ? '' : ' (برای انتشار لازم است)'}
          </summary>
          <div className="grid gap-2 pb-3 sm:grid-cols-2 max-h-[40vh] overflow-y-auto">
            {EVENT_FIELDS.map(([key, label]) => (
              <label key={key} className="grid gap-1 text-xs">
                {label}
                <input
                  value={eventDetails[key]}
                  maxLength={200}
                  onChange={(e) => {
                    setEventDetails((v) => ({ ...v, [key]: e.target.value }));
                    setSaveStatus(markDraftEdited);
                  }}
                  className="min-h-11 rounded-lg border border-white/20 bg-transparent px-3 text-base"
                />
              </label>
            ))}
          </div>
        </details>
        <div className="studio-bar">
          <div className="studio-zoom">
            {' '}
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="بازگشت (Undo)"
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-paper hover:border-gold/50 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>بازگشت</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              title="انجام مجدد (Redo)"
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-paper hover:border-gold/50 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
              <span>تکرار</span>
            </button>
            <div className="h-5 w-px bg-white/10 mx-1" />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.05, Number((z - 0.1).toFixed(2))))}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-paper hover:border-gold/50"
              title="کوچک‌نمایی بوم"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={fitCanvas}
              aria-label="اندازه مناسب صفحه"
              title="اندازه مناسب صفحه"
              className="min-h-11 px-2 text-xs text-gold"
            >
              {Math.round(zoom * 100)}٪
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-paper hover:border-gold/50"
              title="بزرگ‌نمایی بوم"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
          <div className="studio-commands">
            <button
              type="button"
              disabled={
                !account || restoreStatus !== 'ready' || saveStatus === 'saving' || authBusy
              }
              onClick={() => void saveProjectToPostgres('ذخیره نسخه توسط طراح در استودیو')}
              className="flex items-center gap-1.5 rounded-lg border border-gold/60 bg-forest px-3.5 min-h-11 text-xs font-bold text-paper hover:bg-forest/80"
            >
              <Save className="h-3.5 w-3.5 text-gold" />
              <span>
                ذخیره<span className="sr-only"> پروژه</span>
              </span>
            </button>

              <button
                ref={previewButton}
                type="button"
                onClick={() => {
                  stopAudio();
                  setPreviewOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-gold px-3.5 min-h-11 text-xs font-bold text-ink shadow-md hover:bg-[#d4b26a]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>
                  پیش‌نمایش<span className="sr-only"> مهمان</span>
                </span>
              </button>
          </div>
          <details
            className="studio-more"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.currentTarget.open = false;
                e.currentTarget.querySelector('summary')?.focus();
              }
            }}
          >
            <summary>تنظیمات</summary>
            <div>
              {' '}
              <button
                type="button"
                aria-pressed={snapEnabled}
                onClick={() => setSnapEnabled((s) => !s)}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                  snapEnabled
                    ? 'border-gold bg-gold/20 text-gold'
                    : 'border-white/10 bg-white/5 text-parchment/60'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>خطوط راهنما</span>
              </button>
              {/* Language / Script Switcher (Persian RTL, English LTR, Arabic RTL) */}
              <div className="flex items-center rounded-lg border border-white/10 bg-black/30 p-0.5 text-xs">
                {(['fa', 'en', 'ar'] as SupportedLocale[]).map((loc) => (
                  <button
                    aria-pressed={locale === loc}
                    key={loc}
                    type="button"
                    onClick={() => {
                      setLocale(loc);
                      setSaveStatus(markDraftEdited);
                    }}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      locale === loc ? 'bg-gold text-ink' : 'text-parchment/70 hover:text-white'
                    }`}
                  >
                    {loc === 'fa' ? 'فارسی' : loc === 'en' ? 'English' : 'العربية'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.closest('details')?.removeAttribute('open');
                  setShowHistoryDrawer((v) => !v);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-paper hover:border-gold"
              >
                <History className="h-3.5 w-3.5 text-gold" />
                <span>تاریخچه نسخه ({versionHistory.length})</span>
              </button>
            </div>
          </details>
        </div>
        <div className="studio-info">
          <span role="status" aria-live="polite">
            {!account
              ? 'برای ذخیره، پیش از ویرایش وارد شوید.'
              : restoreStatus === 'loading'
                ? 'در حال بازیابی پروژه…'
                : restoreStatus === 'error'
                  ? 'بازیابی ناموفق؛ ذخیره غیرفعال است'
                  : saveStatus === 'saved'
                    ? lastSavedTime
                      ? `ذخیره شده: ${lastSavedTime}`
                      : 'آماده ویرایش'
                    : saveStatus === 'saving'
                      ? 'در حال ذخیره…'
                      : saveStatus === 'error'
                        ? 'ذخیره ناموفق بود. دوباره ذخیره کنید.'
                        : 'تغییرات ذخیره نشده'}
          </span>
          {account && (
            <label className="flex items-center gap-2 text-sm">
              کد تخفیف (اختیاری)
              <input
                dir="ltr"
                value={couponCode}
                maxLength={32}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="w-28 border border-white/30 rounded-lg px-2 min-h-11"
                disabled={publishing}
              />
            </label>
          )}
          <button
            type="button"
            hidden={!account}
            className="rounded-lg bg-gold px-4 py-2 text-ink disabled:opacity-50"
            disabled={!account || saveStatus !== 'saved' || publishing}
            onClick={publish}
          >
            {publishing ? 'در حال بررسی…' : 'انتشار'}
          </button>

          <span role="status">{notice}</span>
          {share && (
            <a
              className="text-gold underline"
              href={share}
              target="_blank"
              rel="noopener noreferrer"
            >
              مشاهده و کپی لینک مهمان
            </a>
          )}
          {restoreStatus === 'error' && (
            <button type="button" onClick={() => setRestoreAttempt((v) => v + 1)}>
              تلاش مجدد برای بازیابی
            </button>
          )}
        </div>
        {/* Optional Version History Drawer */}
        {showHistoryDrawer && (
          <div className="border-b border-gold/30 bg-[#23211F] px-5 py-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gold">نسخه‌های ذخیره‌شده</span>
              <button
                type="button"
                onClick={() => setShowHistoryDrawer(false)}
                className="text-xs text-parchment/70 hover:text-white"
              >
                بستن ×
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {versionHistory.map((ver) => (
                <button
                  key={ver.versionId}
                  type="button"
                  onClick={() => {
                    updateElementsWithHistory(JSON.parse(JSON.stringify(ver.elements)));
                  }}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 text-xs hover:border-gold"
                >
                  <span className="font-semibold text-paper">{ver.label}</span>
                  <span className="text-[11px] text-gold">{ver.savedAt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <nav
          aria-label="ابزار طراحی"
          className="studio-mobile-nav fixed bottom-0 inset-x-0 z-40 flex justify-around gap-1 overflow-x-auto lg:justify-start lg:pb-2 border-b border-white/10 bg-[#151413] px-2 py-2 lg:static"
        >
          {(
            [
              { id: 'canvas', label: 'کارت', Icon: Eye },
              { id: 'design', label: 'قالب و لایه‌ها', Icon: Layers },
              { id: 'text', label: 'متن', Icon: Type },
              { id: 'music', label: 'موسیقی', Icon: Music },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tool === id}
              onClick={() => {
                if (id === tool) {
                  closeTool();
                  return;
                }
                if (id !== 'music') stopAudio();
                if (id === 'text' && selectedElement?.type !== 'TEXT') {
                  const first = elements.find((el) => el.type === 'TEXT' && !el.isLocked);
                  if (first) setSelectedId(first.id);
                }
                setTool(id);
              }}
              className={`flex shrink-0 flex-col lg:flex-row justify-center items-center gap-1 lg:gap-2 rounded-lg px-2 lg:px-3 min-h-12 text-xs lg:text-sm ${tool === id ? 'bg-white/15 text-white' : 'text-parchment/70 hover:bg-white/5'}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
        {tool !== 'canvas' && (
          <button
            type="button"
            aria-label="بستن ابزار"
            onClick={closeTool}
            className="fixed inset-0 z-30 bg-black/45 lg:hidden"
          />
        )}
        {/* MAIN 3-COLUMN STUDIO BODY: Left Tools Panel | Central Konva Canvas | Right Inspector */}
        <div className="studio-mobile-body grid grid-cols-1 lg:pb-0 lg:grid-cols-12 lg:min-h-[680px]">
          {/* 2. LEFT TOOLS & LAYERS PANEL (3 Columns) */}
          <div
            className={`fixed inset-x-0 studio-mobile-sheet z-40 max-h-[60dvh] overflow-y-auto overscroll-contain rounded-t-2xl shadow-2xl lg:static lg:max-h-none lg:overflow-visible lg:rounded-none lg:shadow-none order-2 lg:order-1 lg:col-span-3 border-b lg:border-b-0 lg:border-l border-white/10 bg-[#181716] p-4 flex flex-col gap-5 ${tool === 'design' ? '' : 'hidden lg:flex'}`}
          >
            <button
              type="button"
              onClick={closeTool}
              className="min-h-11 self-end rounded-lg px-3 text-sm text-gold lg:hidden"
            >
              بستن ×
            </button>
            {/* Master Template Selector */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-gold">
                <FolderKanban className="h-3.5 w-3.5" />
                <span>قالب پایه</span>
              </label>
              <div className="space-y-1.5">
                {INITIAL_MASTER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-pressed={activeTemplate.id === tpl.id}
                    disabled={saveStatus === 'saving' || restoreStatus !== 'ready'}
                    onClick={() => handleSelectMasterTemplate(tpl)}
                    className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-right text-xs transition ${
                      activeTemplate.id === tpl.id
                        ? 'border-gold bg-gold/15 text-paper font-bold'
                        : 'border-white/10 bg-white/5 text-parchment/75 hover:border-white/25'
                    }`}
                  >
                    <span>{tpl.localizedMeta.fa.title.split('(')[0]}</span>
                    <span
                      className="w-9 h-12 shrink-0 border border-white/30"
                      style={{
                        backgroundColor: tpl.palette.surfaceHex,
                        backgroundImage: `url(${stationery[tpl.palette.borderStyle]})`,
                        backgroundSize: '100% 100%',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <EnvelopeDesignPanel key={activeTemplate.slug} template={activeTemplate} elements={elements} locale={locale}
              disabled={saveStatus === 'saving' || restoreStatus !== 'ready'}
              uploadMedia={uploadMedia}
              onArtworkChange={(surface,artwork) => {
                setActiveTemplate(t => t.slug === activeTemplate.slug ? ({ ...t, openingSequence: { ...t.openingSequence, design: { ...t.openingSequence.design, [surface]:artwork } } }) : t);
                setSaveStatus(markDraftEdited);
              }}
              onChange={(patch) => {
                setActiveTemplate(t => ({ ...t, openingSequence: { ...t.openingSequence, ...patch } }));
                setSaveStatus(markDraftEdited);
              }}
              onImport={(openingSequence, layers) => {
                setActiveTemplate(t => ({ ...t, openingSequence }));
                updateElementsWithHistory(layers);
                setSelectedId(layers[0]?.id ?? null);
                setBatchIds([]);
                setSaveStatus(markDraftEdited);
              }}/>
            {/* Add Elements Tools */}
            <div>
              <p className="mb-2 text-xs font-bold text-gold">افزودن به کارت</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleAddTextLayer}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-paper hover:border-gold hover:bg-gold/15"
                >
                  <Type className="h-4 w-4 text-gold" />
                  <span>افزودن متن</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddOrnamentBorder}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-paper hover:border-gold hover:bg-gold/15"
                >
                  <Square className="h-4 w-4 text-gold" />
                  <span>کادر طلاکوب</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-gold/50 bg-gold/10 px-3 py-2.5 text-xs font-semibold text-gold hover:bg-gold/20"
                >
                  <Upload className="h-4 w-4" />
                  <span>آپلود تصویر یا مونوگرام اختصاصی</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </div>

            {/* Layer Management & Group/Lock Controls */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-gold">
                  <Layers className="h-3.5 w-3.5" />
                  <span>مدیریت لایه‌ها ({elements.length})</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-2 text-xs">
                <span>انتخاب چند لایه برای جابه‌جایی</span>
                {(
                  [
                    [0, -10, '↑'],
                    [0, 10, '↓'],
                    [-10, 0, '←'],
                    [10, 0, '→'],
                  ] as const
                ).map(([dx, dy, label]) => (
                  <button
                    key={label}
                    type="button"
                    disabled={!elements.some((el) => batchIds.includes(el.id) && !el.isLocked)}
                    className="min-h-11 min-w-11 rounded border border-white/20 px-3 py-2 disabled:opacity-40"
                    aria-label={`جابه‌جایی ${label}`}
                    onClick={() =>
                      updateElementsWithHistory((prev) => moveLayers(prev, batchIds, dx, dy))
                    }
                  >
                    {label}
                  </button>
                ))}
                <button type="button" onClick={() => setBatchIds([])}>
                  لغو انتخاب
                </button>
              </div>
              <div className="min-h-[240px] shrink-0 space-y-1.5 overflow-y-auto max-h-[290px] pr-1">
                {[...elements]
                  .sort((a, b) => b.zIndex - a.zIndex)
                  .map((el) => {
                    const isSelected = el.id === selectedId;
                    return (
                      <div
                        key={el.id}
                        onClick={() => setSelectedId(el.id)}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-2 cursor-pointer text-xs transition ${
                          isSelected
                            ? 'border-gold bg-gold/20 text-paper'
                            : 'border-white/10 bg-black/25 text-parchment/75 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <input
                            type="checkbox"
                            aria-label={`انتخاب ${el.name}`}
                            checked={batchIds.includes(el.id)}
                            disabled={el.isLocked}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setBatchIds((ids) =>
                                checked ? [...ids, el.id] : ids.filter((id) => id !== el.id)
                              );
                            }}
                          />
                          <span className="text-[10px] font-mono text-gold">#{el.zIndex}</span>
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            className="min-h-11 min-w-0 truncate text-start font-medium"
                          >
                            {el.name}
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateElementsWithHistory((prev) =>
                                prev.map((item) =>
                                  item.id === el.id ? { ...item, isLocked: !item.isLocked } : item
                                )
                              );
                            }}
                            className="min-h-11 min-w-11 flex items-center justify-center text-parchment/70 hover:text-gold"
                            aria-label={el.isLocked ? 'باز کردن قفل لایه' : 'قفل کردن لایه'}
                            title={el.isLocked ? 'باز کردن قفل لایه' : 'قفل کردن المان تزئینی'}
                          >
                            {el.isLocked ? (
                              <Lock className="h-3.5 w-3.5 text-amber-400" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* 3. CENTRAL INTERACTIVE KONVA CANVAS WORKSPACE (6 Columns) */}
          <div
            ref={workspaceRef}
            className="studio-surface order-1 lg:order-2 lg:col-span-6 min-w-0 flex flex-col items-center justify-start bg-[#121110] p-3 sm:p-6 relative overflow-auto"
          >
            <div className="hidden lg:flex mb-3 items-center justify-between w-full max-w-[540px] text-xs text-parchment/70">
              <span>
                اندازه کارت: {activeTemplate.canvasWidth} × {activeTemplate.canvasHeight} پیکسل
              </span>
              <span className="hidden sm:inline text-gold">برای ویرایش، روی کارت کلیک کنید</span>
            </div>

            {/* Interactive Konva Stage Mount Point */}
            <div className="relative flex self-start mx-auto items-center justify-center rounded-lg border border-white/15 bg-ink p-2 shadow-lg">
              <div
                ref={stageContainerRef}
                data-testid="konva-studio-stage"
                className="overflow-hidden rounded-lg shadow-inner"
              />
            </div>

            {unsafeLayers.length > 0 && (
              <div role="status" className="mt-2 w-full max-w-[540px] text-xs text-amber-300">
                <p>این لایه‌ها از محدوده‌ی امن کارت بیرون زده‌اند:</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {unsafeLayers.map((el) => (
                    <button
                      key={el.id}
                      type="button"
                      onClick={() => setSelectedId(el.id)}
                      className="min-h-11 rounded border border-amber-300/50 px-3"
                    >
                      {el.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {audioError && (
              <p role="alert" className="text-sm text-rose-300">
                {audioError}
              </p>
            )}
            {tool === 'music' && (
              <div className="lg:order-first fixed inset-x-0 studio-mobile-sheet z-40 max-h-[60dvh] overflow-y-auto overscroll-contain rounded-t-2xl lg:static lg:max-h-none lg:overflow-visible lg:mt-4 w-full lg:max-w-[540px] space-y-3 border border-white/15 bg-[#1c1b19] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">موسیقی دعوت‌نامه</h3>
                  <button
                    type="button"
                    onClick={closeTool}
                    className="min-h-11 self-end rounded-lg px-3 text-sm text-gold lg:hidden"
                  >
                    بستن ×
                  </button>
                </div>
                <p className="text-xs text-parchment/70">
                  یک قطعه را گوش کنید یا فایل خودتان را انتخاب کنید.
                </p>
                <label className="block text-sm">
                  قطعه آماده
                  <select
                    className="mt-1 w-full rounded-lg bg-[#292724] p-3"
                    value={activeTemplate.audioConfig.musicTrackSlug}
                    onChange={(e) => {
                      stopAudio();
                      setLocalAudio('');
                      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
                      audioUrl.current = null;
                      changeAudio({ musicTrackSlug: e.target.value, customMusicUrl: undefined });
                    }}
                  >
                    {BUILTIN_MUSIC_LIBRARY.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.titleFa}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  موسیقی شخصی (MP3 / WAV)
                  <input
                    type="file"
                    accept="audio/mpeg,audio/wav"
                    className="block w-full text-xs mt-2"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      stopAudio();
                      setAudioError('');
                      try {
                        if (f.size > 20 * 1024 * 1024) throw new Error('حداکثر ۲۰ مگابایت');
                        const url = await uploadMedia(f);
                        changeAudio({ customMusicUrl: url, startOffsetSeconds: 0 });
                        setLocalAudio(f.name);
                      } catch (err) {
                        setAudioError(err instanceof Error ? err.message : 'آپلود ناموفق');
                      }
                    }}
                  />
                </label>
                {activeTemplate.audioConfig.customMusicUrl && (
                  <p className="text-xs">{localAudio || 'موسیقی شخصی'} — ذخیره شده روی سرور</p>
                )}
                {activeTemplate.audioConfig.customMusicUrl && (
                  <label className="block text-sm">
                    شروع موسیقی از ثانیه
                    <input
                      type="number"
                      min="0"
                      max="3600"
                      step="1"
                      className="mt-1 w-full rounded-lg bg-[#292724] p-3"
                      value={activeTemplate.audioConfig.startOffsetSeconds ?? 0}
                      onChange={(e) => {
                        stopAudio();
                        changeAudio({
                          startOffsetSeconds: Math.max(
                            0,
                            Math.min(3600, Number(e.target.value) || 0)
                          ),
                        });
                      }}
                    />
                  </label>
                )}
                <label className="block text-sm">
                  بلندی صدا: {Math.round(activeTemplate.audioConfig.volume * 100)}٪
                  <input
                    className="block w-full accent-[#c9a76b]"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={activeTemplate.audioConfig.volume}
                    onChange={(e) => {
                      const volume = Number(e.target.value);
                      changeAudio({ volume });
                      inviteAudio.setVolume(volume);
                    }}
                  />
                </label>
                {(['fadeInSeconds', 'fadeOutSeconds'] as const).map((key) => (
                  <label key={key} className="block text-sm">
                    {key === 'fadeInSeconds' ? 'شروع نرم' : 'پایان نرم'}:{' '}
                    {activeTemplate.audioConfig[key]} ثانیه
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      className="block w-full accent-[#c9a76b]"
                      value={activeTemplate.audioConfig[key]}
                      onChange={(e) => changeAudio({ [key]: Number(e.target.value) })}
                    />
                  </label>
                ))}
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={activeTemplate.audioConfig.autoplayOnSealBreak}
                    onChange={(e) => changeAudio({ autoplayOnSealBreak: e.target.checked })}
                  />{' '}
                  پخش پس از باز شدن مهر
                </label>
                <button
                  type="button"
                  className="min-h-11 w-full rounded-lg bg-gold text-ink font-bold"
                  onClick={() => {
                    if (audioPlaying) {
                      inviteAudio.stopMusic(activeTemplate.audioConfig.fadeOutSeconds);
                      setAudioPlaying(false);
                      return;
                    }
                    setAudioError('');
                    try {
                      inviteAudio.startMusic(activeTemplate.audioConfig.musicTrackSlug, {
                        volume: activeTemplate.audioConfig.volume,
                        fadeInSeconds: activeTemplate.audioConfig.fadeInSeconds,
                        customDataUrl: activeTemplate.audioConfig.customMusicUrl,
                        startOffsetSeconds: activeTemplate.audioConfig.startOffsetSeconds,
                        onError: () => {
                          setAudioPlaying(false);
                          setAudioError('پخش فایل ممکن نیست.');
                        },
                      });
                      setAudioPlaying(true);
                    } catch {
                      setAudioError('پخش ممکن نیست.');
                    }
                  }}
                >
                  {audioPlaying ? 'توقف' : 'پیش‌شنیدن'}
                </button>
              </div>
            )}
            {/* Inline Quick Text Editor Bar directly beneath Canvas */}
            {selectedElement?.type === 'TEXT' && tool !== 'music' && (
              <div className="mt-4 w-full max-w-[540px] rounded-xl border border-gold/35 bg-ink p-3">
                <div className="flex items-center justify-between mb-1.5 text-xs">
                  <span className="font-bold text-gold">
                    ویرایش مستقیم متن لایه انتخاب‌شده ({selectedElement.name}):
                  </span>
                  <span className="text-[11px] text-parchment/60">
                    زبان در حال ویرایش: {locale.toUpperCase()}
                  </span>
                </div>
                <textarea
                  rows={2}
                  dir={locale === 'en' ? 'ltr' : 'rtl'}
                  value={inlineEditingText}
                  aria-label="متن دعوت‌نامه"
                  disabled={selectedElement.isLocked}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInlineEditingText(val);
                    const key = locale === 'fa' ? 'textFa' : locale === 'ar' ? 'textAr' : 'textEn';
                    handlePropertyChange(key, val);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-paper focus:border-gold focus:outline-none disabled:opacity-50"
                  placeholder="متن این بخش را وارد کنید..."
                />
              </div>
            )}
          </div>

          {/* 4. RIGHT PROPERTIES INSPECTOR PANEL (3 Columns) */}
          <div
            className={`fixed inset-x-0 studio-mobile-sheet z-40 max-h-[60dvh] overflow-y-auto overscroll-contain rounded-t-2xl shadow-2xl lg:static lg:max-h-none lg:overflow-visible lg:rounded-none lg:shadow-none order-3 lg:col-span-3 border-t lg:border-t-0 lg:border-r border-white/10 bg-[#181716] p-4 flex flex-col gap-4 ${tool === 'text' ? '' : 'hidden lg:flex'}`}
          >
            <button
              type="button"
              onClick={closeTool}
              className="min-h-11 self-end rounded-lg px-3 text-sm text-gold lg:hidden"
            >
              بستن ×
            </button>
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h3 className="text-xs font-bold text-gold">تنظیمات لایه</h3>
              {selectedElement && (
                <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono text-parchment">
                  {selectedElement.type === 'TEXT'
                    ? 'متن'
                    : selectedElement.type === 'IMAGE_PLACEHOLDER'
                      ? 'تصویر'
                      : 'تزئینات'}
                </span>
              )}
            </div>

            {tool === 'text' && (
              <label className="grid gap-2 text-sm">
                انتخاب متن
                <select
                  aria-label="انتخاب متن"
                  className="rounded-lg bg-ink border border-white/25 p-2 min-h-11 min-w-0 w-full"
                  value={selectedElement?.type === 'TEXT' ? (selectedId ?? '') : ''}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  <option disabled value="">
                    یک متن انتخاب کنید
                  </option>
                  {elements
                    .filter((el) => el.type === 'TEXT')
                    .map((el) => (
                      <option key={el.id} value={el.id}>
                        {(
                          (locale === 'en' ? el.textEn : locale === 'ar' ? el.textAr : el.textFa) ||
                          el.name
                        ).slice(0, 38)}
                        {el.isLocked ? ' (قفل)' : ''}
                      </option>
                    ))}
                </select>
              </label>
            )}
            {!selectedElement ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center p-6 text-xs text-parchment/60">
                <ImageIcon className="h-8 w-8 text-gold/50 mb-2" />
                <p>یک لایه یا متن را روی بوم انتخاب کنید تا تنظیمات دقیق آن نمایش داده شود.</p>
              </div>
            ) : (
              <>
              <div className="flex flex-col gap-1 text-xs">
                {selectedElement.isLocked && (
                  <p role="status" className="text-amber-300">
                    این لایه قفل است.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    updateElementsWithHistory((prev) =>
                      prev.map((el) =>
                        el.id === selectedElement.id ? { ...el, isLocked: !el.isLocked } : el
                      )
                    )
                  }
                  className="min-h-11 rounded border border-white/20 bg-black/30 text-paper"
                >
                  {selectedElement.isLocked ? 'باز کردن قفل' : 'قفل کردن لایه'}
                </button>
              </div>
              <fieldset
                disabled={selectedElement.isLocked}
                className="space-y-4 text-xs disabled:opacity-60"
              >
                {selectedElement.type === 'TEXT' && (
                  <label className="block text-sm">
                    متن دعوت‌نامه
                    <textarea
                      rows={3}
                      dir={locale === 'en' ? 'ltr' : 'rtl'}
                      value={inlineEditingText}
                      onChange={(e) => {
                        setInlineEditingText(e.target.value);
                        handlePropertyChange(
                          locale === 'fa' ? 'textFa' : locale === 'ar' ? 'textAr' : 'textEn',
                          e.target.value
                        );
                      }}
                      className="mt-2 w-full rounded-lg bg-black/40 p-3 text-base"
                    />
                  </label>
                )}
                {selectedElement.type === 'IMAGE_PLACEHOLDER' && selectedElement.imageUrl && (
                  <div className="space-y-2">
                    <span>برش تصویر</span>
                    {(['cropX', 'cropY', 'cropZoom'] as const).map((key) => (
                      <label key={key} className="block">
                        {key === 'cropX' ? 'افقی' : key === 'cropY' ? 'عمودی' : 'بزرگ‌نمایی'}
                        <input
                          className="w-full"
                          type="range"
                          min={key === 'cropZoom' ? 1 : 0}
                          max={key === 'cropZoom' ? 3 : 1}
                          step={0.05}
                          value={selectedElement[key] ?? (key === 'cropZoom' ? 1 : 0.5)}
                          onChange={(e) => handlePropertyChange(key, Number(e.target.value))}
                        />
                      </label>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateElementsWithHistory((prev) =>
                          prev.map((el) =>
                            el.id === selectedId
                              ? { ...el, cropX: 0.5, cropY: 0.5, cropZoom: 1 }
                              : el
                          )
                        )
                      }
                    >
                      بازنشانی برش
                    </button>
                  </div>
                )}
                {/* Quick Actions: Duplicate, Lock, Reorder, Delete */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={handleDuplicateSelected}
                    className="flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/5 py-2 hover:border-gold"
                  >
                    <Copy className="h-3.5 w-3.5 text-gold" />
                    <span className="text-[10px]">کپی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveLayerOrder('up')}
                    disabled={!canMoveLayer('up')}
                    className="disabled:opacity-40 flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/5 py-2 hover:border-gold"
                  >
                    <MoveUp className="h-3.5 w-3.5 text-gold" />
                    <span className="text-[10px]">بالاتر</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveLayerOrder('down')}
                    disabled={!canMoveLayer('down')}
                    className="disabled:opacity-40 flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/5 py-2 hover:border-gold"
                  >
                    <MoveDown className="h-3.5 w-3.5 text-gold" />
                    <span className="text-[10px]">پایین‌تر</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    disabled={selectedElement.isLocked}
                    className="flex flex-col items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 py-2 text-rose-300 hover:bg-rose-500/20 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="text-[10px]">حذف</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['front', 'بردن به جلوی همه'],
                      ['back', 'بردن به پشت همه'],
                    ] as const
                  ).map(([move, label]) => (
                    <button
                      key={move}
                      type="button"
                      disabled={!canMoveLayer(move)}
                      onClick={() => handleMoveLayerOrder(move)}
                      className="min-h-11 rounded border border-white/10 bg-black/30 text-[11px] text-parchment/70 disabled:opacity-40"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Coordinates, Width & Rotation */}
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">موقعیت افقی</label>
                    <PositionField
                      key={selectedElement.id}
                      label="موقعیت افقی"
                      value={selectedElement.x}
                      disabled={selectedElement.isLocked}
                      onChange={(position) => handlePropertyChange('x', position, true)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">موقعیت عمودی</label>
                    <PositionField
                      key={selectedElement.id}
                      label="موقعیت عمودی"
                      value={selectedElement.y}
                      disabled={selectedElement.isLocked}
                      onChange={(position) => handlePropertyChange('y', position, true)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">چرخش (°)</label>
                    <input
                      type="number"
                      value={selectedElement.rotation}
                      onChange={(e) => handlePropertyChange('rotation', Number(e.target.value))}
                      className="w-full rounded border border-white/15 bg-black/40 px-2 py-1 font-mono text-xs text-white"
                    />
                  </div>
                </div>

                <label className="block">
                  شفافیت لایه
                  <input
                    aria-label="شفافیت لایه"
                    className="w-full accent-gold"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={selectedElement.opacity}
                    onChange={(e) => handlePropertyChange('opacity', Number(e.target.value))}
                  />
                </label>
                {/* Font Family & Size */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-parchment">فونت متن</label>
                  <select
                    value={selectedElement.fontFamily}
                    onChange={(e) => handlePropertyChange('fontFamily', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-2 text-xs text-paper"
                  >
                    <option value="Vazirmatn">وزیرمتن (Vazirmatn — فارسی و عربی)</option>
                    <option value="Amiri">امیری کلاسیک (Amiri — خوشنویسی)</option>
                    {!['Vazirmatn', 'Amiri'].includes(selectedElement.fontFamily ?? 'Vazirmatn') && (
                      <option value={selectedElement.fontFamily}>
                        {selectedElement.fontFamily} (فایل فونت موجود نیست)
                      </option>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">
                      اندازه قلم (px)
                    </label>
                    <FontSizeField
                      key={selectedElement.id}
                      value={selectedElement.fontSize}
                      disabled={selectedElement.isLocked}
                      onChange={(size) => handlePropertyChange('fontSize', size)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">رنگ المان</label>
                    <ColorField
                      key={selectedElement.id}
                      value={selectedElement.fill}
                      disabled={selectedElement.isLocked}
                      onChange={(color) => handlePropertyChange('fill', color, true)}
                    />
                  </div>
                </div>

                {/* Letter Spacing & Line Height */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">
                      فاصله خطوط (Line Height)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0.9}
                      max={3}
                      value={selectedElement.lineHeight}
                      onChange={(e) => handlePropertyChange('lineHeight', Number(e.target.value))}
                      className="w-full rounded border border-white/15 bg-black/40 px-2 py-1 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-parchment/60 mb-1">
                      فاصله حروف (Letter Spacing)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min={-2}
                      max={20}
                      value={selectedElement.letterSpacing}
                      onChange={(e) =>
                        handlePropertyChange('letterSpacing', Number(e.target.value))
                      }
                      className="w-full rounded border border-white/15 bg-black/40 px-2 py-1 font-mono text-xs text-white"
                    />
                  </div>
                </div>

                {/* Text Alignment Controls */}
                <div>
                  <label className="block text-[10px] text-parchment/60 mb-1">
                    تراز متن (Alignment)
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { align: 'right', icon: AlignRight, label: 'راست‌چین' },
                        { align: 'center', icon: AlignCenter, label: 'وسط‌چین' },
                        { align: 'left', icon: AlignLeft, label: 'چپ‌چین' },
                      ] as const
                    ).map((btn) => {
                      const IconComp = btn.icon;
                      return (
                        <button
                          key={btn.align}
                          type="button"
                          onClick={() => handlePropertyChange('align', btn.align)}
                          className={`flex items-center justify-center gap-1 min-h-11 rounded border py-1.5 text-[11px] ${
                            selectedElement.align === btn.align
                              ? 'border-gold bg-gold/20 text-gold'
                              : 'border-white/10 bg-black/30 text-parchment/70'
                          }`}
                        >
                          <IconComp className="h-3.5 w-3.5" />
                          <span>{btn.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Position on the card */}
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['x', 'وسط افقی کارت', activeTemplate.canvasWidth],
                      ['y', 'وسط عمودی کارت', activeTemplate.canvasHeight],
                    ] as const
                  ).map(([axis, label, size]) => (
                    <button
                      key={axis}
                      type="button"
                      disabled={selectedElement.isLocked}
                      onClick={() =>
                        handlePropertyChange(axis, centerOnCard(selectedElement, axis, size))
                      }
                      className="min-h-11 rounded border border-white/10 bg-black/30 text-[11px] text-parchment/70 disabled:opacity-40"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Luxury Brand Color Swatches */}
                <div>
                  <label className="block text-[10px] text-parchment/60 mb-1.5">
                    رنگ‌های پیشنهادی
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { hex: '#FAF7F2', name: 'Warm Ivory' },
                      { hex: '#C5A059', name: 'Champagne Gold' },
                      { hex: '#1C1B1A', name: 'Deep Charcoal' },
                      { hex: '#1E4D3B', name: 'Muted Emerald' },
                      { hex: '#EAE3D5', name: 'Soft Beige' },
                      { hex: '#6B1D2F', name: 'Royal Crimson' },
                    ].map((swatch) => (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        aria-label={swatch.name}
                        onClick={() => handlePropertyChange('fill', swatch.hex)}
                        className="h-11 w-11 rounded-full border border-white/30 transition hover:scale-110"
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>
              </fieldset>
              </>
            )}
          </div>
        </div>

        <div className="hidden">
          کارت اصلی · برای مشاهده پاکت و سایر صحنه‌ها، پیش‌نمایش مهمان را باز کنید.
        </div>
      </div>
      {previewOpen && <React.Suspense fallback={<p role="status">در حال بارگذاری پیش‌نمایش…</p>}>
        <StudioGuestPreview template={{...activeTemplate, elements}} locale={locale} details={eventDetails}
          onDismiss={() => {setPreviewOpen(false); requestAnimationFrame(() => previewButton.current?.focus());}} />
      </React.Suspense>}
    </section>
  );
};
