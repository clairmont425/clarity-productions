# Gameplay Camera Systems — retention brief

Visual document covering the gameplay camera stack from the previous project: the
runtime layer architecture, the fully in-engine animatable camera rig, the trigger
surfaces designers use to reach it, and the case for retaining it on the next project.

| File | What it is |
|---|---|
| `camera-rig.html` | The visual document. Self-contained page with five inline-SVG diagrams; theme-aware. Published as an Artifact. |
| `GP-Camera-Systems.docx` | Word version of the same document, figures embedded as high-DPI PNGs. |
| `figures/d1–d5.png` | The five diagrams rendered from the HTML at 3× for print. |
| `build-docx.js` | Generates the `.docx` from the figure PNGs (`node build-docx.js`, needs `npm i docx`). |

Source: `GPCameraExpectations.docx` (author's outline draft).

## Figures

1. **How a frame resolves** — the single evaluation chain, and the read-back that lets
   authored data apply on top of the live pose instead of replacing it.
2. **The layer stack** — view target/manager → dynamic camera states → post processors →
   override rig and presentation. Additive, not exclusive.
3. **The animatable rig** — the ten keyable parameters, grouped orbit / local / framing.
4. **What can drive the camera** — six trigger surfaces into two targets.
5. **In engine vs. Maya-authored** — the same two paths, differing by one arrow.

## Open item

Section 07 ("In engine, not in Maya") completes an argument the source draft breaks off
mid-sentence. It is marked in both outputs as **Draft — needs your review** and should be
checked against the real system behaviour before the document circulates.

## Regenerating

```bash
# figures (needs playwright + the pre-installed chromium)
node figpng.mjs          # screenshots each .fig-frame at 3x into d1..d5.png
node build-docx.js       # rebuilds GP-Camera-Systems.docx
```
