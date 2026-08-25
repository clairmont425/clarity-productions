TL;DR — GAMEPLAY CAMERA TOOLSET (FGame)

We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible. The most significant systems:

GAMEPLAY CAMERA SYSTEMS
• Dynamic camera states — a prioritized stack of camera states, one active at any given time
• States can be injected, or live permanently on the player camera manager
• Each state is a BP with tunables for:
   – Entry / exit blend transitions, set yaw / pitch
   – Transition blend curves
   – Boom arm translate XYZ, FOV
   – Player move set boom arm variants — sprint, walk, run
   – Pitch-based boom arm offset blend curves
• Camera modifiers — a nested variance of camera rig boom arm settings based on conditions / logic, used for weapon variants
• Modifiers blend in while the camera rig is live
• Post processors — layer camera animation systems, with comprehensive tunables and input control, on top of the dynamic camera states:
   – Auto follow — camera auto yaw / pitch to follow player pawn facing; used in traversal, melee, vehicle
   – Vehicle forces — vehicle-physics-based camera animation: boom arm roll, pitch, distance
   – Camera collision spring
   – Animatable gameplay camera rig — all parameters keyframable, with all camera parameters and blend settings in a data asset
   – Aim assist — reticle match position across the weapon camera transition

PRESENTATION TOOLS
• Procedural sequences (syncaction presentation cameras) — animation independent
• In-engine data asset — camera rig animation versatility, composition adjustments, blend options for framing options
• Override camera rig — animation control over every gameplay camera parameter:
   – Yaw, pitch, roll
   – Local yaw, pitch, roll
   – FOV
   – Truck L / R / U
   – Distance
   – Camera pivot from player root to combatant root
• Multiple framing options quickly authored off one camera animation
• High volume of animation variance handled easily with a good root-based camera animation system
• Framing options / utility picker — evaluates closest / best option and collision logic, avoids flipping 180°
• Root-based camera system — handles syncaction animation variance gracefully; every animation doesn't need a bespoke camera animation
• 2-shot / head-to-toe, with an FOV and boom arm animation shift from the default camera, is enough to feel cinematic
• Anim notify in montage — controls presentation blend timing and input bailout
• Live updates while composing in-game content — cinematic artists see final lighting, environment layout, everything as it is in-game and player facing

LOOK-ATS / TARGET CAMERA
• Made versatile for level and mission designers to apply easily during layout
• Applied from procedural sequences, trigger plane / box, S7 script trigger, anim notify, or BP script hook
• Target lerp / interp options for both FOV and rotation delta
• Player input control closely tied into the tunables
• Bailout blend options and input
• Local camera pan / tilt while inside the camera override

VEHICLE GAMEPLAY CAMERA SYSTEMS
• Physics-based camera animation / yaw-based truck
• Auto follow / predictive follow pitch / yaw
• Input sensitivity

WEAPON CAMERAS (3P)
• Aim assist
• Keep reticle / match reticle position between aim camera transitions (OG reticle shifting)
• Snap targeting
• Aim friction
• Input sensitivity
• Reticle visibility

S7 SCRIPT FX
• Triggers for all camera features available via script FX / BP
• Inject / remove dynamic camera states
• Trigger / remove procedural camera sequences
• View target swap

S7 CAMERA / RESTRICTION VOLUMES
• Set different exploration camera states
• Set boom arm settings
• Set dynamic camera state settings

Happy to walk tech center and the SZ team through any of this in engine, and to scope what bringing the systems over looks like.
