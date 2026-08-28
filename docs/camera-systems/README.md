# Gameplay Camera Toolset

Visual document covering the gameplay camera systems built for FGame: the
four-layer composition stack, dynamic camera states and modifiers, the animatable camera
rig, procedural sequences, and the S7 control surfaces that reach them.

Language is the author's, spellchecked and tightened; no argument or claims were added
beyond what the source document states.

| File | What it is |
|---|---|
| `camera-rig.html` | The visual document. Self-contained page with five inline-SVG diagrams; theme-aware. Published as an Artifact. |
| `GP-Camera-Toolset.docx` | Word version of the same document, figures embedded as high-DPI PNGs. |
| `GPCamera_FramingOptions.docx` | The four-framing-option diagram: top-down camera placement plus the 2-shot each camera composes. |
| `GPCamera_UtilityPicker_Recommendation.docx` | One-page recommendation: support both procedural sequences and Maya CAS through the utility picker rig. |
| `GPCameraSystems_AtAGlance.docx` | One-page summary: each system as a line item with a single explanatory line. |
| `GPCameraToolsetItemized_V2.docx` | Current itemized TL;DR. One flat section level: every heading is a black bold Arial Narrow Heading 1 with a hairline rule. |
| `GP-Camera-Toolset-Itemized.docx` | Previous itemized draft, superseded by V2. |
| `GP-Camera-Toolset-TLDR.docx` | Prose-style bullet TL;DR as a Word doc (a sentence per item). |
| `TLDR.md` | V2 itemized list as plain text, for pasting into a message or thread. |
| `figures/framing.png` | The framing-options diagram at 3672px wide. |
| `figures/d1–d5.png` | The five diagrams rendered from the HTML at 3× for print. |
| `figpng.mjs` / `build-docx.js` / `build-tldr-docx.js` / `build-itemized-docx.js` | Regenerate the figure PNGs and each `.docx`. |

Source: `GPCameraExpectations.docx` (author's outline).

## Figures

1. **Systems map** — the four layers in composition order: dynamic camera states →
   camera modifiers → post processors → presentation tools, with the contents of each.
2. **Dynamic camera states** — a modifier blending in and out over the live rig without a
   state change, plus the four tunable groups every state carries.
3. **The animatable camera rig** — the keyframable parameters, grouped orbit / local / framing.
4. **Procedural sequences** — data asset → root-based rig animation → framing options →
   utility picker (closest/best, collision, avoid 180° flip) → presentation camera, with the
   anim notify driving blend timing and input bailout.
5. **S7 control surfaces** — six drivers into three targets: camera states, procedural
   sequences, and view target swap.

## Regenerating

```bash
node figpng.mjs      # screenshots each .fig-frame from camera-rig.html at 3x
node build-docx.js       # rebuilds GP-Camera-Toolset.docx (needs: npm i docx)
node build-tldr-docx.js  # rebuilds GP-Camera-Toolset-TLDR.docx
node build-itemized-docx.js  # rebuilds GP-Camera-Toolset-Itemized.docx
node build-itemized-v2.js    # rebuilds GPCameraToolsetItemized_V2.docx
node build-summary.js        # rebuilds GPCameraSystems_AtAGlance.docx
node build-utilitypicker.js  # rebuilds GPCamera_UtilityPicker_Recommendation.docx
python3 gen-framing.py && node shotframe.mjs && node build-framing-docx.js  # framing diagram
```
