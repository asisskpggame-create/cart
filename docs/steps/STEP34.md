# STEP34 — Studio stabilization (partial)
- Move history updates outside React state updater to avoid updater replay side effects.
- Keep up to 50 element snapshots, ignore unchanged snapshots, support Ctrl/Cmd+Z and redo shortcuts outside text inputs.
- Preserve empty canvas text rather than replacing it with layer name when text is empty.
- Add accessible label to text editor.
- Syntax transpilation passed. Full build, browser tests, image cropping, grouping and full project history remain open.
