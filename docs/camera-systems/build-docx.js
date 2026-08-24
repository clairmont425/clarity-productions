const fs = require('fs');
const d = require('docx');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, BorderStyle, HeadingLevel, PageOrientation,
  LevelFormat, ExternalHyperlink,
} = d;

// ---- identity ----------------------------------------------------------
const INK   = '101819';
const INK2  = '3D4B4C';
const INK3  = '69797A';
const AMBER = '9A6206';
const TEAL  = '215C66';
const RISK  = '95371F';
const RULE  = 'C3CDCA';
const SURF  = 'F5F7F6';
const AMBS  = 'F7EEDC';

const DISPLAY = 'Arial Narrow';
const BODY    = 'Calibri';
const MONO    = 'Consolas';

const TEXT_W = 10080;              // 7.0in in DXA
const IMG_W  = 672;                // 7.0in in px @ 96dpi (docx-js unit)

const NONE = { style: BorderStyle.NONE, size: 0, color: 'auto' };
const noBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE,
                    insideHorizontal: NONE, insideVertical: NONE };

// ---- helpers -----------------------------------------------------------
const sp = (b, a) => ({ before: b, after: a });

const eyebrow = (t, color = AMBER) => new Paragraph({
  spacing: sp(0, 100),
  children: [new TextRun({ text: t.toUpperCase(), font: MONO, size: 15, color, characterSpacing: 30 })],
});

const h2 = (idx, t) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: sp(360, 140),
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 6 } },
  children: [
    new TextRun({ text: idx + '   ', font: MONO, size: 16, color: AMBER }),
    new TextRun({ text: t.toUpperCase(), font: DISPLAY, size: 40, bold: true, color: INK }),
  ],
});

const h3 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: sp(260, 80),
  children: [new TextRun({ text: t, font: DISPLAY, size: 28, bold: true, color: INK })],
});

const p = (t, opts = {}) => new Paragraph({
  spacing: sp(0, opts.after ?? 140),
  children: [new TextRun({ text: t, font: BODY, size: opts.size ?? 21, color: opts.color ?? INK2 })],
});

// paragraph with an amber emphasis span: pass ['plain', ['hot'], 'plain']
const pm = (parts, opts = {}) => new Paragraph({
  spacing: sp(0, opts.after ?? 140),
  children: parts.map(x => Array.isArray(x)
    ? new TextRun({ text: x[0], font: BODY, size: opts.size ?? 21, color: AMBER, bold: true })
    : new TextRun({ text: x, font: BODY, size: opts.size ?? 21, color: opts.color ?? INK2 })),
});

const bullet = (t) => new Paragraph({
  numbering: { reference: 'dot', level: 0 },
  spacing: sp(0, 40),
  children: [new TextRun({ text: t, font: BODY, size: 20, color: INK2 })],
});

const fig = (file, ratio, caption, lead) => {
  const h = Math.round(IMG_W / ratio);
  return [
    new Paragraph({
      spacing: sp(200, 60), alignment: AlignmentType.CENTER,
      children: [new ImageRun({ type: 'png', data: fs.readFileSync(file),
                                transformation: { width: IMG_W, height: h } })],
    }),
    new Paragraph({
      spacing: sp(0, 220),
      children: [
        new TextRun({ text: lead + ' ', font: BODY, size: 18, bold: true, color: INK2 }),
        new TextRun({ text: caption, font: BODY, size: 18, color: INK3 }),
      ],
    }),
  ];
};

const cell = (children, width, shade) => new TableCell({
  width: { size: width, type: WidthType.DXA },
  shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: 'auto' } : undefined,
  margins: { top: 140, bottom: 140, left: 160, right: 160 },
  children,
});

// two-column spec table
const spec = (rows) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [2900, 7180],
  borders: {
    top:    { style: BorderStyle.SINGLE, size: 6, color: RULE },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE },
    left: NONE, right: NONE,
    insideHorizontal: { style: BorderStyle.SINGLE, size: 6, color: RULE },
    insideVertical: NONE,
  },
  rows: rows.map(([k, v]) => new TableRow({ children: [
    cell([new Paragraph({ children: [new TextRun({ text: k.toUpperCase(), font: MONO, size: 16, color: INK })] })], 2900),
    cell([new Paragraph({ children: [new TextRun({ text: v, font: BODY, size: 20, color: INK2 })] })], 7180),
  ]})),
});

// three thesis cards
const cards = (items) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [3360, 3360, 3360],
  borders: {
    top:    { style: BorderStyle.SINGLE, size: 6, color: RULE },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE },
    left:   { style: BorderStyle.SINGLE, size: 6, color: RULE },
    right:  { style: BorderStyle.SINGLE, size: 6, color: RULE },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 6, color: RULE },
    insideVertical:   { style: BorderStyle.SINGLE, size: 6, color: RULE },
  },
  rows: [new TableRow({ children: items.map(([k, t, b]) => cell([
    new Paragraph({ spacing: sp(0, 80), children: [new TextRun({ text: k.toUpperCase(), font: MONO, size: 14, color: AMBER, characterSpacing: 30 })] }),
    new Paragraph({ spacing: sp(0, 80), children: [new TextRun({ text: t.toUpperCase(), font: DISPLAY, size: 24, bold: true, color: INK })] }),
    new Paragraph({ children: [new TextRun({ text: b, font: BODY, size: 18, color: INK2 })] }),
  ], 3360, SURF))})],
});

// callout box
const callout = (label, text, color) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [TEXT_W],
  borders: {
    top: NONE, bottom: NONE, right: NONE,
    left: { style: BorderStyle.SINGLE, size: 18, color },
    insideHorizontal: NONE, insideVertical: NONE,
  },
  rows: [new TableRow({ children: [cell([
    new Paragraph({ spacing: sp(0, 60), children: [new TextRun({ text: label.toUpperCase(), font: MONO, size: 14, color, characterSpacing: 30 })] }),
    new Paragraph({ children: [new TextRun({ text, font: BODY, size: 19, color: INK2 })] }),
  ], TEXT_W, SURF)]})],
});

// ---- body --------------------------------------------------------------
const kids = [];

// masthead
kids.push(eyebrow('Systems retention brief  ·  Gameplay cameras'));
kids.push(new Paragraph({ spacing: sp(0, 0), children: [
  new TextRun({ text: 'IN-ENGINE', font: DISPLAY, size: 96, bold: true, color: INK })] }));
kids.push(new Paragraph({ spacing: sp(0, 160), children: [
  new TextRun({ text: 'CAMERA RIG', font: DISPLAY, size: 96, color: INK3 })] }));
kids.push(new Paragraph({ spacing: sp(0, 180), children: [new TextRun({
  text: 'The gameplay camera stack we shipped last project, what each layer actually does, and why composition has to stay in engine — next to combat design — on the next one.',
  font: BODY, size: 24, color: INK2 })] }));
kids.push(new Paragraph({
  spacing: sp(0, 120),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'PREPARED FOR TECH CENTER     ·     BUILT WITH ENG     ·     SOURCE: GP CAMERA EXPECTATIONS', font: MONO, size: 15, color: INK3 })],
}));

// 01
kids.push(h2('01', 'Why this matters'));
kids.push(p('We built a camera stack that let artists and designers compose shots in engine — against live lighting, live layout, and live gameplay state — without exporting a single animation. I would like to bring that stack across, at whatever depth the new project’s goals support.', { size: 24 }));
kids.push(p('The systems below are not a wish list. They shipped, they were used daily by animation, cinematics, level design and mission design, and most of them exist because ENG invested in making camera authoring a first-class in-engine activity rather than an import step.'));
kids.push(new Paragraph({ spacing: sp(120, 0), children: [] }));
kids.push(cards([
  ['Flexibility', 'Composition sits next to combat design', 'Framing changes are made in engine, in the same session, against the real encounter. No export, no round trip, no waiting to see whether it reads.'],
  ['Coverage', 'One rig, every gameplay mode', 'Traversal, melee, vehicle and weapon cameras all read the same parameter set. A mode-specific composition is a data change, not a new system.'],
  ['Context', 'Authored cameras inherit live state', 'The rig applies keys relative to the camera’s current pose and the player’s current gameplay context — precisely what an exported camera cannot do.'],
]));

// 02
kids.push(h2('02', 'How a frame resolves'));
kids.push(pm(['The dynamic camera states live on the player, but nothing addresses them directly — they are referenced through the player camera manager. A camera component on the player owns the view target, so moving between the player pawn and a standalone actor is a single ', ['view target swap'], ' rather than a bespoke path per mode.']));
kids.push(p('Everything downstream of that is additive. Each layer offsets the pose the layer below it produced; nothing replaces it. That single property is what lets an authored shot still respect collision, aim state and player input.'));
kids.push(...fig('d1.png', 3.63, 'Authored camera data enters at stage 05 and is applied on top of the live pose — and it reads that pose first. Remove the read-back arrow and every downstream guarantee about collision, aim state and input bail-out goes with it.', 'One chain, one evaluation point.'));

// 03
kids.push(h2('03', 'The layer stack'));
kids.push(p('Four layers, each with its own tunables and its own input control. Read bottom to top: the manager resolves a base pose from the active camera state, post processors offset it, and authored data offsets the result.'));
kids.push(...fig('d2.png', 2.31, 'Because every layer offsets rather than replaces, a presentation camera authored at layer 04 still inherits collision from 03 and blend behaviour from 02.', 'Additive, not exclusive.'));
kids.push(h3('What lives in each layer'));
kids.push(spec([
  ['Dynamic camera states', 'Each state is a scriptable Blueprint with its own tunables — transition blend curves, entry yaw/pitch set, and whatever per-state logic the mode needs. Scripting logic inside the state itself is what let the system keep absorbing new requirements across the project.'],
  ['Auto follow', 'Camera orbit follows player pawn facing. Used in traversal, melee and vehicle.'],
  ['Vehicle forces', 'Vehicle-physics-driven camera animation — boom arm roll, pitch and distance respond to the vehicle’s actual forces.'],
  ['Collision spring', 'World collision handling on the boom, sprung rather than snapped.'],
  ['Aim assist', 'Reticle position matched across the weapon camera transition, so the point of aim survives the change of camera.'],
]));

// 04
kids.push(h2('04', 'The animatable rig'));
kids.push(pm(['This is the piece I would most want to protect. The gameplay camera is animatable ', ['in engine'], ' — a data asset drives every camera parameter, every parameter is keyable, and the blend settings live in the same asset.'], { size: 24 }));
kids.push(p('Because the rig is parameterised rather than baked, one camera animation yields several framing options: run the same keys against a different distance, FOV or truck offset and you have a variant. That matters at volume — a good root-based camera animation system absorbs a high count of framing variants without a matching count of assets. Camera assets are passed through a utility picker that selects the best framing option for the situation and avoids flipping 180°.'));
kids.push(...fig('d3.png', 2.05, 'The same asset carries the blend settings, so a framing option and the way you get into and out of it are authored together rather than in two places.', 'Ten parameters, all keyable, all in one asset.'));
kids.push(new Paragraph({
  spacing: sp(120, 240),
  border: { top: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 10 },
            bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 10 } },
  children: [
    new TextRun({ text: 'One animation, ', font: DISPLAY, size: 40, color: INK }),
    new TextRun({ text: 'many framings', font: DISPLAY, size: 40, bold: true, color: AMBER }),
    new TextRun({ text: ' — because the rig is parameterised, not baked.', font: DISPLAY, size: 40, color: INK }),
  ],
}));

// 05
kids.push(h2('05', 'What can drive the camera'));
kids.push(p('The value of the stack is only realised if designers can reach it without engineering support. Six surfaces drive it, and every one of them is available during normal layout work.'));
kids.push(...fig('d4.png', 2.80, 'A mission designer placing a volume and an animator adding a notify are reaching the same two systems, from opposite ends of the pipeline.', 'No engineering step in the loop.'));

// 06
kids.push(h2('06', 'Presentation tools'));
kids.push(h3('Syncaction & procedural sequences'));
kids.push(p('Animation-independent. An in-engine camera data asset animates the rig, and the framing resolves against the combat camera’s current location and rotation — so the system handles animation variance gracefully instead of demanding one authored camera per variant. An anim notify in the montage controls presentation blend timing and input bail-out.'));
kids.push(p('Because it is all in engine, cinematic artists compose against final lighting, final environment layout and the exact player-facing frame, with live updates while they work.'));
kids.push(h3('Look-ats & target camera'));
kids.push(p('Built to be applied easily by level and mission designers during layout, and deliberately over-tunable — it earned its range of applications. Driven from procedural sequences, an S7 trigger plane or box, an anim notify, or a Blueprint script hook.'));
kids.push(p('Target lerp and interp options for both FOV and rotation delta, player input control wired directly into the tunables, bail-out blend options, and local pan/tilt while inside the camera override.'));
kids.push(h3('Boom arm animation'));
kids.push(p('Control over every camera parameter for ambient, combat and player-relative camera animation — the same parameter surface as the override rig, applied continuously rather than as a shot.'));
kids.push(h3('Weapon cameras (3P)'));
['Aim assist', 'Keep / match reticle position across the aim camera transition — removes the reticle shift', 'Snap targeting', 'Aim friction', 'Input sensitivity', 'Reticle visibility'].forEach(t => kids.push(bullet(t)));
kids.push(h3('Vehicle cameras'));
['Physics-based camera animation — vehicle forces drive boom roll, pitch and distance', 'Auto follow', 'Input sensitivity'].forEach(t => kids.push(bullet(t)));
kids.push(p('Vehicle camera is not a separate system — it is the same rig with vehicle forces driving the boom.', { after: 0 }));

// 07
kids.push(h2('07', 'In engine, not in Maya'));
kids.push(new Paragraph({ spacing: sp(60, 0), children: [] }));
kids.push(callout('Draft — needs your review', 'This section completes the argument your draft breaks off on (“if you transition the camera angle to match the first frame of the cinematic, the player is going to…”). It is written from the reasoning you described; correct the specifics before this goes out.', RISK));
kids.push(new Paragraph({ spacing: sp(180, 0), children: [] }));
kids.push(p('An exported camera arrives as an absolute transform. It does not know where the gameplay camera currently is, which way the player is facing, what the aim state is, whether collision is pushing the boom in, or what the player is doing with the stick at that moment. Blending to it means blending to a pose authored blind — and the further the player’s real state sits from the state the shot was authored against, the larger the correction on the way in and the larger the pop on the way out.'));
kids.push(p('The in-engine rig reads that state first. Keys are applied relative to the live pose, so the same authored shot lands correctly from any approach angle and the exit blends back to a camera the player still recognises. Input bail-out stays available throughout, because the rig never stopped being the gameplay camera.'));
kids.push(...fig('d5.png', 2.49, 'Both paths produce a camera; only one of them asks the game where the camera already is. Everything the tools gave us — collision-aware framing, preserved aim state, input bail-out, graceful handling of animation variance — hangs off that read-back.', 'The difference is one arrow.'));
kids.push(p('Funnelling gameplay into a cinematic is the same problem in reverse. The fewer gameplay conditions you have to change away from the player’s original positioning, the smaller the correction — and a rig that can read the current pose can meet the shot, where an exported camera can only ask the game to come to it.'));

// 08
kids.push(h2('08', 'What retention looks like'));
kids.push(h3('Three things, in priority order'));
kids.push(spec([
  ['01  The animatable rig', 'The parameterised, fully keyable in-engine rig with blend settings in the same data asset. Everything else is easier to rebuild than this, and it is the piece that keeps composition close to combat and gameplay design.'],
  ['02  The layered stack', 'States, post processors and the single camera manager evaluation point. The additive property is the thing worth preserving — it is what makes authored cameras safe.'],
  ['03  The trigger surfaces', 'Volumes, script FX, anim notifies and Blueprint hooks. Without them the systems exist but designers cannot reach them, and the tools quietly stop being used.'],
]));
kids.push(new Paragraph({ spacing: sp(220, 0), children: [] }));
kids.push(callout('Next step', 'Happy to walk tech center through any of this in engine, and to scope what a port looks like at whatever depth the new project’s goals support — from lifting the rig and its data asset wholesale, down to keeping the parameter surface and rebuilding underneath it.', AMBER));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'In-Engine Camera Rig',
  description: 'Gameplay camera systems retention brief',
  numbering: { config: [{
    reference: 'dot',
    levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 340, hanging: 200 } } } }],
  }]},
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840, orientation: PageOrientation.PORTRAIT },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
      },
    },
    children: kids,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('GP-Camera-Systems.docx', buf);
  console.log('wrote GP-Camera-Systems.docx', buf.length, 'bytes');
});
