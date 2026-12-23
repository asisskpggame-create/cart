# Envelope preview v1.1 — PARTIAL

Verified before this change: the catalog API returned eight published templates and Chrome accessibility inspection showed all eight articles. The cards of the three variants reuse existing stationery, explaining the similar gallery images.

- Gallery now shows closed envelope and open lining shape instead of the printed card as primary thumbnail; the actual printed card stays in Details.
- Editor preview reflects selected style, gate/fold, color, lining, wax and motion-feature names immediately. No animations run in thumbnail grids. The preview is a schematic material/shape swatch, not the live guest stage.
- Shared stock/lining colors with guest renderer and consistent color inputs. Both physical gate faces now have independent front/back material. Existing textures used locally.
- Search recognizes Persian opening feature names; count reflects eight catalog templates, not five categories.
- No schema, seed, audio, main menu, deployment volumes or general site layout changes.

Acceptance pending: Docker typecheck/build, open gallery at mobile/desktop widths, confirm distinct new models, search «دولنگه»، change color in studio, check guest front/back and lining matches, view card in Details, test save/reload and published view. 10.o remains open until actual comparison.
