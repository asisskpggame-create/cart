# STEP21 — Creative Studio Pro (partial)
- Locked layers no longer expose transform handles or editable inspector controls.
- Layer ordering swaps adjacent layers and normalizes zIndex.
- Removed misleading grouping control (no actual group transformations existed).
- Added opacity control and simplified Persian inspector labels.
- Duplicate IDs use randomUUID.
Validation: TypeScript parser passed for changed TSX. Full build and browser tests not run. Existing STEP20 media security and persistence gaps remain. Advanced crop, true grouping and comprehensive undo/redo remain open.
