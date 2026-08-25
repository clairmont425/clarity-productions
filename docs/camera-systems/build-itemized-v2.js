const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, BorderStyle, HeadingLevel,
  PageOrientation, LevelFormat,
} = require('docx');

// ---- identity ----------------------------------------------------------
const INK   = '101819';
const INK2  = '3D4B4C';
const INK3  = '69797A';
const AMBER = '9A6206';
const RULE  = 'C3CDCA';
const SURF  = 'F5F7F6';

const DISPLAY = 'Arial Narrow';
const BODY    = 'Calibri';
const MONO    = 'Consolas';

const TEXT_W = 10080;
const NONE = { style: BorderStyle.NONE, size: 0, color: 'auto' };
const sp = (b, a) => ({ before: b, after: a });

// ---- helpers -----------------------------------------------------------
const eyebrow = (t) => new Paragraph({
  spacing: sp(0, 100),
  children: [new TextRun({ text: t.toUpperCase(), font: MONO, size: 15, color: AMBER, characterSpacing: 30 })],
});

// the one section style: Heading 1, black, bold, Arial Narrow, hairline rule
const secHead = (t, keepNext = false) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: sp(200, 90),
  keepNext, keepLines: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 5 } },
  children: [new TextRun({ text: t.toUpperCase(), font: DISPLAY, size: 28, bold: true, color: INK })],
});

const item = (t, level = 0, keepNext = false) => new Paragraph({
  numbering: { reference: 'items', level },
  spacing: sp(0, 38),
  keepNext, keepLines: true,
  children: [new TextRun({ text: t, font: BODY, size: 20, color: INK2 })],
});
const sub = (t) => item(t, 1);

// a section is atomic: heading + every line but the last carry keepNext
const section = (title, lines) => {
  const out = [secHead(title, true)];
  lines.forEach(([text, level], i) => out.push(item(text, level, i < lines.length - 1)));
  return out;
};

const callout = (label, text) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [TEXT_W],
  borders: {
    top: NONE, bottom: NONE, right: NONE,
    left: { style: BorderStyle.SINGLE, size: 18, color: AMBER },
    insideHorizontal: NONE, insideVertical: NONE,
  },
  rows: [new TableRow({ children: [new TableCell({
    width: { size: TEXT_W, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: SURF, color: 'auto' },
    margins: { top: 140, bottom: 140, left: 170, right: 170 },
    children: [
      new Paragraph({ spacing: sp(0, 60), children: [new TextRun({
        text: label.toUpperCase(), font: MONO, size: 14, color: AMBER, characterSpacing: 30 })] }),
      new Paragraph({ children: [new TextRun({ text, font: BODY, size: 20, color: INK2 })] }),
    ],
  })]})],
});

// ---- body --------------------------------------------------------------
const k = [];

k.push(eyebrow('Gameplay cameras  ·  FGame  ·  TL;DR for tech center / SZ'));
k.push(new Paragraph({ spacing: sp(0, 0), children: [
  new TextRun({ text: 'FGAME GAMEPLAY', font: DISPLAY, size: 72, bold: true, color: INK })] }));
k.push(new Paragraph({ spacing: sp(0, 140), children: [
  new TextRun({ text: 'CAMERA SYSTEMS', font: DISPLAY, size: 72, color: INK3 })] }));
k.push(new Paragraph({ spacing: sp(0, 150), children: [new TextRun({
  text: 'We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible. The most significant systems:',
  font: BODY, size: 22, color: INK2 })] }));
k.push(new Paragraph({
  spacing: sp(0, 180),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     SOURCE: GP CAMERA EXPECTATIONS', font: MONO, size: 15, color: INK3 })],
}));

k.push(...section('Dynamic camera states', [
  ['A prioritized stack of camera states, one active at any given time', 0],
  ['States can be injected, or live permanently on the player camera manager', 0],
  ['Each state is a BP with tunables for:', 0],
  ['Entry / exit blend transitions, set yaw / pitch', 1],
  ['Transition blend curves', 1],
  ['Boom arm translate XYZ, FOV', 1],
  ['Player move set boom arm variants \u2014 sprint, walk, run', 1],
  ['Pitch-based boom arm offset blend curves', 1],
]));

k.push(...section('Camera modifiers', [
  ['A nested variance of camera rig boom arm settings based on conditions / logic, used for weapon variants', 0],
]));

k.push(...section('Post processors', [
  ['Layer camera animation systems on camera states, comprehensive tunables and input control', 0],
  ['Auto follow \u2014 camera auto yaw / pitch to follow player pawn facing; used in traversal, melee, vehicle', 1],
  ['Vehicle forces \u2014 vehicle-physics-based camera animation: boom arm roll, pitch, distance', 1],
  ['Camera collision spring', 1],
  ['Animatable gameplay camera rig \u2014 all parameters keyframable, with all camera parameters and blend settings in a data asset', 1],
  ['Aim assist \u2014 reticle match position across the weapon camera transition', 1],
]));

k.push(...section('Procedural sequences (syncaction presentation cameras)', [
  ['Animation independent', 0],
  ['In-engine data asset \u2014 camera rig animation versatility, composition adjustments, blend options for framing options', 0],
]));

k.push(...section('Override camera rig', [
  ['In engine animation curve control over every gameplay camera rig parameter:', 0],
  ['Yaw, pitch, roll', 1],
  ['Local yaw, pitch, roll', 1],
  ['FOV', 1],
  ['Truck L / R / U', 1],
  ['Distance', 1],
  ['Camera pivot from player root to combatant root', 1],
  ['High volume of animation variance handled easily with a good root-based camera animation system', 0],
]));

k.push(...section('Framing options / utility picker', [
  ['Evaluates closest / best option and collision logic, avoids flipping 180\u00b0', 0],
  ['Root-based camera animation \u2014 handles syncaction animation variance gracefully; every animation doesn\u2019t need a bespoke camera animation', 0],
  ['2-shot / head-to-toe, with an FOV and boom arm animation shift from the default camera, is enough to feel cinematic', 0],
  ['Anim notify in montage \u2014 controls presentation blend timing and input bailout', 0],
  ['Live updates while composing in-game content \u2014 cinematic artists see final lighting, environment layout, everything as it is in-game and player facing', 0],
]));

k.push(...section('Look-ats / target camera', [
  ['Made versatile for level and mission designers to apply easily during layout', 0],
  ['Applied from procedural sequences, trigger plane / box, S7 script trigger, anim notify, or BP script hook', 0],
  ['Target lerp / interp options for both FOV and rotation delta', 0],
  ['Player input control closely tied into the tunables', 0],
  ['Bailout blend options and input', 0],
  ['Local camera pan / tilt while inside the camera override', 0],
]));

k.push(...section('Vehicle gameplay camera systems', [
  ['Physics-based camera animation / yaw-based truck', 0],
  ['Auto follow / predictive follow pitch / yaw', 0],
  ['Input sensitivity', 0],
]));

k.push(...section('Weapon cameras (3P)', [
  ['Aim assist', 0],
  ['Keep reticle / match reticle position between aim camera transitions (OG reticle shifting)', 0],
  ['Snap targeting', 0],
  ['Aim friction', 0],
  ['Input sensitivity', 0],
  ['Reticle visibility', 0],
]));

k.push(...section('S7 camera / restriction volumes', [
  ['Set different exploration camera states', 0],
  ['Set boom arm settings', 0],
  ['Set dynamic camera state settings', 0],
]));

k.push(...section('S7 script FX', [
  ['Triggers for all camera features available via script FX / BP', 0],
  ['Inject / remove dynamic camera states', 0],
  ['Trigger / remove procedural camera sequences', 0],
  ['View target swap', 0],
]));

k.push(new Paragraph({ spacing: sp(120, 0), children: [] }));
k.push(callout('Next step', 'Happy to walk tech center and the SZ team through any of this in engine, and to scope what bringing the systems over looks like.'));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'FGame Gameplay Camera Systems — itemized',
  description: 'Itemized list of the FGame gameplay camera systems',
  numbering: { config: [{
    reference: 'items',
    levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 340, hanging: 210 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 700, hanging: 210 } } } },
    ],
  }]},
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840, orientation: PageOrientation.PORTRAIT },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
      },
    },
    children: k,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('GPCameraToolsetItemized_V2.docx', buf);
  console.log('wrote GPCameraToolsetItemized_V2.docx', buf.length, 'bytes');
});
