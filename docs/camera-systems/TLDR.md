**TL;DR — Gameplay camera systems worth bringing over**

We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible.

**Gameplay camera systems**
- **Dynamic camera states** — a prioritized stack of camera states, with one state active at any given time. States can be injected, or live permanently on the player camera manager. Each state is a BP with tunables for entry/exit blend transitions and set yaw/pitch, boom arm translate XYZ and FOV, player move set boom arm variants (sprint, walk, run), and pitch-based boom arm offset blend curves.
- **Camera modifiers** — a nested variance of camera rig boom arm settings based on conditions/logic, used for weapon variants. Modifiers blend in while the camera rig is live.
- **Post processors** — camera animation systems layered on top of the states with comprehensive tunables and input control: auto follow, vehicle forces, camera collision spring, the animatable camera rig, and aim assist.

**Presentation tools**
- **Procedural sequences (syncaction presentation cameras)** — animation independent. An in-engine data asset allows camera rig animation versatility, plus composition adjustments and blend options for framing options.
- **Override camera rig** — animation control over every gameplay camera parameter (yaw/pitch/roll, local yaw/pitch/roll, FOV, truck L/R/U, distance), and can control the camera pivot from player root to combatant root. Easy to quickly author multiple framing options off one camera animation.
- **Framing options / utility picker** — evaluates the closest and best option, applies collision logic, and avoids flipping 180°.
- **Root-based camera system** — handles syncaction animation variance gracefully; every animation doesn't need a bespoke camera animation. A 2-shot or head-to-toe, with an FOV and boom arm animation shift from the default camera, is enough to feel cinematic.
- **Anim notify in montage** — controls presentation blend timing and input bailout, and gives live updates while composing in-game content, so cinematic artists see final lighting, environment layout, everything as it is in-game and player facing.
- **Look-ats / target camera** — versatile designer-facing tool applied during layout; lerp/interp on both FOV and rotation delta, player input control tied into the tunables, bailout blends, local pan/tilt inside the override.

**Vehicle & weapon cameras**
- **Vehicle** — physics-based camera animation and yaw-based truck, auto follow and predictive follow on pitch/yaw, input sensitivity.
- **Weapon (3P)** — aim assist, keep reticle / match reticle position between aim camera transitions, snap targeting, aim friction, input sensitivity, reticle visibility.

**S7 script & volume control**
- **S7 script FX** — triggers for all camera features are available via script FX and BP: inject/remove dynamic camera states, trigger/remove procedural camera sequences, view target swap.
- **S7 camera / restriction volumes** — used to set different exploration camera states, boom arm settings and dynamic camera state settings.
