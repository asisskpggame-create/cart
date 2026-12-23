export type DraftReference = { kind: 'new' } | { kind: 'restore'; id: number } | { kind: 'invalid' };

// The project endpoint accepts positive PostgreSQL integer IDs only.
export function parseDraftId(value: unknown): number | null {
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)))
    return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

export function draftStorageKey(uid: string, slug: string): string {
  return `eyvan:project:${uid}:${slug}`;
}

export function resolveDraftReference(
  search: string,
  slug: string,
  readStored: () => string | null
): DraftReference {
  const params = new URLSearchParams(search);
  const explicit = params.has('project') || params.has('template');
  if (params.get('new') === '1') return explicit ? { kind: 'invalid' } : { kind: 'new' };
  if (explicit) {
    const id = parseDraftId(params.get('project'));
    return id !== null &&
      params.get('template') === slug &&
      params.getAll('project').length === 1 &&
      params.getAll('template').length === 1
      ? { kind: 'restore', id }
      : { kind: 'invalid' };
  }
  // Storage is a convenience pointer, never a dependency for explicit project URLs.
  try {
    const id = parseDraftId(readStored());
    return id === null ? { kind: 'new' } : { kind: 'restore', id };
  } catch {
    return { kind: 'new' };
  }
}

export function draftTemplatePath(templateId: string, fresh = false): string {
  return `/studio/${templateId}${fresh ? '?new=1' : ''}`;
}

export function isDraftEditorPath(pathname: string, templateId: string): boolean {
  return pathname.replace(/\/+$/, '') === draftTemplatePath(templateId);
}

export function draftProjectPath(templateId: string, templateSlug: string, id: number): string {
  const params = new URLSearchParams({ project: String(id), template: templateSlug });
  return `${draftTemplatePath(templateId)}?${params}`;
}

// Browser persistence failures must not mark a server-confirmed save as failed.
// Update the address and the cache independently, preserving either usable pointer.
export function rememberDraftReference(updateAddress: () => void, updateCache: () => void): boolean {
  let remembered = false;
  for (const update of [updateAddress, updateCache]) {
    try {
      update();
      remembered = true;
    } catch {
      // The other pointer can still succeed.
    }
  }
  return remembered;
}
