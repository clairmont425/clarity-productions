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
kids.push(eyebrow('Gameplay cameras  ·  FGame  ·  For tech center / SZ'));
kids.push(new Paragraph({ spacing: sp(0, 0), children: [
  new TextRun({ text: 'GAMEPLAY', font: DISPLAY, size: 96, bold: true, color: INK })] }));
kids.push(new Paragraph({ spacing: sp(0, 160), children: [
  new TextRun({ text: 'CAMERA TOOLSET', font: DISPLAY, size: 96, color: INK3 })] }));
kids.push(new Paragraph({ spacing: sp(0, 180), children: [new TextRun({
  text: 'We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible. These were the most significant systems.',
  font: BODY, size: 24, color: INK2 })] }));
kids.push(new Paragraph({
  spacing: sp(0, 200),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     SOURCE: GP CAMERA EXPECTATIONS', font: MONO, size: 15, color: INK3 })],
}));

// TL;DR
kids.push(callout('TL;DR', 'A comprehensive in-engine gameplay camera toolset. Composition and tuning happen in engine against live gameplay, with no export step. A prioritized stack of dynamic camera states with camera modifiers underneath; auto follow, vehicle forces, collision spring, aim assist and the animatable camera rig layered on top; procedural sequences and look-ats for presentation; S7 script FX and camera volumes to reach all of it.', AMBER));

// 01
kids.push(h2('01', 'Systems map'));
kids.push(p('Four layers, composed in order. Each layer adds on top of the one below it, with its own tunables and its own input control.'));
kids.push(...fig('d1.png', 2.10, 'A presentation camera authored at layer 04 still carries the collision, follow and modifier behaviour resolved underneath it.', 'Each layer adds to the one below it.'));

// 02
kids.push(h2('02', 'Dynamic camera states'));
kids.push(pm(['Dynamic camera states use a prioritized stack, where one state is active at any given time; states can be injected, or live permanently on the player camera manager. Each state is a BP with its own tunables. Camera modifiers sit on top as a nested variance of the camera rig’s boom arm settings, selected by condition or logic — used for weapon variants — and they blend in ', ['while the camera rig is live'], ', without a state change.']));
kids.push(...fig('d2.png', 2.36, 'Because it blends over the live rig, a weapon variant changes boom arm settings without tearing down and rebuilding the camera state underneath.', 'A modifier is a variance, not a state.'));

// 03
kids.push(h2('03', 'Post processors'));
kids.push(p('Post processors give the ability to layer camera animation systems, with comprehensive tunables, on top of the dynamic camera states — with input control.'));
kids.push(spec([
  ['Auto follow', 'Camera auto yaw/pitch to follow player pawn facing. Used in traversal, melee and vehicle.'],
  ['Vehicle forces', 'Vehicle-physics-based camera animation — boom arm roll, pitch and distance.'],
  ['Camera collision spring', 'World collision handling on the boom arm.'],
  ['Animatable camera rig', 'All parameters keyframable, with all camera parameters and blend settings in a data asset.'],
  ['Aim assist', 'Reticle match position across the weapon camera transition.'],
]));

// 04
kids.push(h2('04', 'The animatable camera rig'));
kids.push(pm(['The gameplay camera is animatable ', ['in engine'], ', using a data asset with control over every gameplay camera parameter.'], { size: 24 }));
kids.push(p('It can also control the camera pivot from player root to combatant root. That makes it easy to quickly author multiple framing options off one camera animation. A high volume of animation variance is handled easily with a good root-based camera animation system.'));
kids.push(...fig('d3.png', 1.989, 'The blend settings live in the same asset, so a framing option and the way you get into and out of it are authored together.', 'Every parameter keyframable, all in one data asset.'));

// 05
kids.push(h2('05', 'Procedural sequences'));
kids.push(p('Syncaction presentation cameras. Animation independent — an in-engine data asset gives camera rig animation versatility, plus composition adjustments and blend options for framing options.', { size: 24 }));
kids.push(p('Camera assets are passed through a utility picker that evaluates the closest and best framing option, applies collision logic, and avoids flipping 180°. The root-based camera system handles syncaction animation variance gracefully: every animation doesn’t need a bespoke camera animation — a 2-shot or head-to-toe, with an FOV and boom arm animation shift from the default camera, is enough to feel cinematic.'));
kids.push(...fig('d4.png', 3.01, 'The anim notify also gives live updates while composing in-game content — which is highly important for cinematic artists, who need to see final lighting, environment layout, everything as it is in-game and player facing.', 'One animation, several framings, one picker.'));

// 06
kids.push(h2('06', 'Look-ats & target camera'));
kids.push(p('A tool made versatile for level and mission designers to apply easily during layout. So many tunables, so many applications — in procedural sequences, a trigger plane or box, an S7 script trigger, an anim notify, or a BP script hook.'));
kids.push(p('Target lerp/interp options for both FOV and rotation delta, with player input control closely tied into the tunables. Bailout blend options and input, or local camera pan/tilt while inside the camera override.'));

// 07
kids.push(h2('07', 'Vehicle & weapon cameras'));
kids.push(h3('Vehicle gameplay cameras'));
['Physics-based camera animation, yaw-based truck', 'Auto follow and predictive follow on pitch/yaw', 'Input sensitivity'].forEach(t => kids.push(bullet(t)));
kids.push(h3('Weapon cameras (3P)'));
['Aim assist', 'Keep reticle / match reticle position between aim camera transitions — removes the original reticle shifting', 'Snap targeting', 'Aim friction', 'Input sensitivity', 'Reticle visibility'].forEach(t => kids.push(bullet(t)));

// 08
kids.push(h2('08', 'S7 control surfaces'));
kids.push(p('Triggers for all camera features are available via script FX and BP. S7 script FX and camera volumes are how the systems get reached during normal layout and scripting work.'));
kids.push(...fig('d5.png', 2.74, 'Camera and restriction volumes are used to set different exploration camera states, boom arm settings and dynamic camera state settings.', 'S7 script FX reaches all three.'));
kids.push(new Paragraph({ spacing: sp(160, 0), children: [] }));
kids.push(callout('Next step', 'Happy to walk tech center through any of this in engine, and to scope what bringing the systems over looks like at whatever capacity project goals allow.', AMBER));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'Gameplay Camera Toolset',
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
  fs.writeFileSync('GP-Camera-Toolset.docx', buf);
  console.log('wrote GP-Camera-Toolset.docx', buf.length, 'bytes');
});
