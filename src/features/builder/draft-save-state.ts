export type DraftSaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

// Keep the in-flight status until the request settles. Otherwise a debounce
// scheduled during a slow request can fire too early and never be retried.
export function markDraftEdited(status: DraftSaveStatus): DraftSaveStatus {
  return status === 'saving' ? 'saving' : 'unsaved';
}

// Only acknowledge the exact snapshot sent to the server.
export function draftSaveStatus(snapshotIsCurrent: boolean): DraftSaveStatus {
  return snapshotIsCurrent ? 'saved' : 'unsaved';
}

export function needsDraftWarning(status: DraftSaveStatus): boolean {
  return status !== 'saved';
}
