import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markDraftEdited, draftSaveStatus, needsDraftWarning } from './draft-save-state.ts';
import {
  draftProjectPath, draftStorageKey, draftTemplatePath, isDraftEditorPath, parseDraftId,
  rememberDraftReference, resolveDraftReference,
} from './draft-reference.ts';
import {
  centerOnCard,
  coverCrop,
  historyShortcut,
  moveLayers,
  nextZIndex,
  outsideSafeArea,
  reorderLayer,
} from './layer-tools.ts';
test('cover crop and zoom', () => {
  assert.deepEqual(coverCrop(400, 200, 100, 100), { x: 100, y: 0, width: 200, height: 200 });
  assert.deepEqual(coverCrop(400, 200, 100, 100, 2, 1, 1), {
    x: 300,
    y: 100,
    width: 100,
    height: 100,
  });
});
test('batch movement respects locks and selection', () => {
  const a = [
    { id: 'a', isLocked: false, x: 0, y: 0 },
    { id: 'b', isLocked: true, x: 1, y: 1 },
    { id: 'c', isLocked: false, x: 2, y: 2 },
  ];
  assert.deepEqual(moveLayers(a, ['a', 'b'], 10, -10), [{ ...a[0], x: 10, y: -10 }, a[1], a[2]]);
  assert.equal(a[0].x, 0);
});
test('safe area flags edge and rotated layers but not decoration', () => {
  const box = { type: 'TEXT', x: 50, y: 50, width: 100, height: 40, rotation: 0 };
  const layers = [
    box,
    { ...box, x: 10 },
    { ...box, x: 40, rotation: 90 },
    { ...box, type: 'ORNAMENT_FRAME', x: 0 },
    { ...box, x: 388, y: 648 },
  ];
  assert.deepEqual(outsideSafeArea(layers, 520, 720), [layers[1], layers[2]]);
});
test('centring uses the rotated box', () => {
  const box = { x: 0, y: 0, width: 100, height: 40, rotation: 0 };
  assert.equal(centerOnCard(box, 'x', 520), 210);
  assert.equal(centerOnCard(box, 'y', 720), 340);
  assert.equal(centerOnCard({ ...box, rotation: 90 }, 'x', 520), 280);
  assert.equal(centerOnCard({ ...box, rotation: 90 }, 'y', 720), 310);
});
test('layer order moves, stops at the ends and survives gaps', () => {
  const layers = [
    { id: 'a', zIndex: 1 },
    { id: 'b', zIndex: 3 },
    { id: 'c', zIndex: 7 },
  ];
  const ids = (l: typeof layers) => l.map((el) => el.id).join('');
  assert.equal(ids(reorderLayer(layers, 'a', 'up')), 'bac');
  assert.equal(ids(reorderLayer(layers, 'a', 'front')), 'bca');
  assert.equal(ids(reorderLayer(layers, 'c', 'back')), 'cab');
  assert.equal(reorderLayer(layers, 'c', 'front'), layers);
  assert.equal(reorderLayer(layers, 'a', 'down'), layers);
  assert.equal(nextZIndex(layers), 8);
  assert.equal(nextZIndex([]), 1);
});
test('history shortcuts work on Persian and Latin layouts', () => {
  const e = { key: 'z', code: 'KeyZ', ctrlKey: true, metaKey: false, altKey: false, shiftKey: false };
  assert.equal(historyShortcut(e), 'undo');
  assert.equal(historyShortcut({ ...e, key: 'ظ' }), 'undo');
  assert.equal(historyShortcut({ ...e, key: 'ظ', shiftKey: true }), 'redo');
  assert.equal(historyShortcut({ ...e, key: 'غ', code: 'KeyY' }), 'redo');
  // A Latin layout that moves letters keeps its own meaning (QWERTZ).
  assert.equal(historyShortcut({ ...e, key: 'y' }), 'redo');
  assert.equal(historyShortcut({ ...e, ctrlKey: false }), null);
  assert.equal(historyShortcut({ ...e, altKey: true }), null);
});

// Studio draft state: a slow save must not suppress the next autosave.
test('edits during a save keep the request pending until its response', () => {
  assert.equal(markDraftEdited('saving'), 'saving');
  assert.equal(draftSaveStatus(false), 'unsaved');
  assert.equal(draftSaveStatus(true), 'saved');
});
test('failed or dirty drafts remain protected and can be edited again', () => {
  assert.equal(markDraftEdited('saved'), 'unsaved');
  assert.equal(markDraftEdited('unsaved'), 'unsaved');
  assert.equal(markDraftEdited('error'), 'unsaved');
  assert.equal(needsDraftWarning('error'), true);
  assert.equal(needsDraftWarning('saving'), true);
  assert.equal(needsDraftWarning('unsaved'), true);
  assert.equal(needsDraftWarning('saved'), false);
});

// Studio draft identity: the address is authoritative over the account/template pointer.
test('explicit draft links restore the exact project, even without browser storage', () => {
  const path = draftProjectPath('royal', 'royal-wedding', 17);
  assert.equal(path, '/studio/royal?project=17&template=royal-wedding');
  const search = new URL(path, 'https://example.test').search;
  assert.deepEqual(resolveDraftReference(search, 'royal-wedding', () => '99'), { kind: 'restore', id: 17 });
  assert.deepEqual(resolveDraftReference(search, 'royal-wedding', () => { throw Error('storage blocked'); }), { kind: 'restore', id: 17 });
});
test('new drafts and invalid explicit links never fall back to another saved project', () => {
  const cached = () => '99';
  assert.deepEqual(resolveDraftReference('?new=1', 'a', cached), { kind: 'new' });
  for (const search of ['?project=17&template=b', '?project=bad&template=a', '?project=17', '?project=17&template=a&project=22', '?new=1&project=17&template=a']) {
    assert.deepEqual(resolveDraftReference(search, 'a', cached), { kind: 'invalid' });
  }
  assert.equal(draftTemplatePath('other', true), '/studio/other?new=1');
  assert.equal(isDraftEditorPath('/studio/other/', 'other'), true);
  assert.equal(isDraftEditorPath('/studio/other', 'different'), false);
});
test('default draft pointers are isolated by account and template and reject invalid IDs', () => {
  assert.notEqual(draftStorageKey('u1', 'a'), draftStorageKey('u2', 'a'));
  assert.notEqual(draftStorageKey('u1', 'a'), draftStorageKey('u1', 'b'));
  assert.deepEqual(resolveDraftReference('', 'a', () => '23'), { kind: 'restore', id: 23 });
  assert.deepEqual(resolveDraftReference('', 'a', () => { throw Error('storage blocked'); }), { kind: 'new' });
  for (const id of [null, '', '0', '-1', '1e3', '2147483648', 3.2, Infinity, true]) assert.equal(parseDraftId(id), null);
  assert.equal(parseDraftId(2147483647), 2147483647);
});
test('browser storage failure does not invalidate server-confirmed draft pointers', () => {
  const attempts: string[] = [];
  const blocked = () => { throw Error('blocked'); };
  assert.equal(rememberDraftReference(() => { attempts.push('address'); }, blocked), true);
  assert.equal(rememberDraftReference(blocked, () => { attempts.push('cache'); }), true);
  assert.equal(rememberDraftReference(blocked, blocked), false);
  assert.deepEqual(attempts, ['address', 'cache']);
});
