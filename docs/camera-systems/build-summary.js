const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, BorderStyle, PageOrientation, LevelFormat,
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

// one system = a bulleted name line + a single explanatory line beneath it
const system = (name, blurb) => ([
  new Paragraph({
    numbering: { reference: 'systems', level: 0 },
    spacing: sp(0, 16),
    keepNext: true, keepLines: true,
    children: [new TextRun({ text: name, font: BODY, size: 21, bold: true, color: INK })],
  }),
  new Paragraph({
    spacing: sp(0, 90),
    indent: { left: 340 },
    keepLines: true,
    children: [new TextRun({ text: blurb, font: BODY, size: 20, color: INK2 })],
  }),
]);

const callout = (label, text) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [TEXT_W],
  borders: {
    top: NONE, bottom: NONE, right: NONE,
    left: { style: BorderStyle.SINGLE, size: 18, color: AMBER },
    insideHorizontal: NONE, insideVertical: NONE,
  },
  rows: [new TableRow({ cantSplit: true, children: [new TableCell({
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

k.push(eyebrow('Gameplay cameras  ·  FGame  ·  Systems at a glance'));
k.push(new Paragraph({ spacing: sp(0, 0), children: [
  new TextRun({ text: 'FGAME GAMEPLAY', font: DISPLAY, size: 66, bold: true, color: INK })] }));
k.push(new Paragraph({ spacing: sp(0, 130), children: [
  new TextRun({ text: 'CAMERA SYSTEMS', font: DISPLAY, size: 66, color: INK3 })] }));
k.push(new Paragraph({ spacing: sp(0, 140), children: [new TextRun({
  text: 'We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible. The most significant systems:',
  font: BODY, size: 21, color: INK2 })] }));
k.push(new Paragraph({
  spacing: sp(0, 170),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     SOURCE: GP CAMERA EXPECTATIONS', font: MONO, size: 15, color: INK3 })],
}));

k.push(...system('Dynamic camera states',
  'A prioritized stack of scriptable camera states, one active at any given time, injected at runtime or living permanently on the player camera manager.'));

k.push(...system('Camera modifiers',
  'A nested variance of camera rig boom arm settings applied by condition or logic, used for weapon variants.'));

k.push(...system('Post processors',
  'Camera animation systems layered on the active state with their own tunables and input control — auto follow, vehicle forces, collision spring, the animatable camera rig, and aim assist.'));

k.push(...system('Procedural sequences (syncaction presentation cameras)',
  'Animation-independent presentation cameras driven by an in-engine data asset, giving composition adjustments and blend options per framing option.'));

k.push(...system('Override camera rig',
  'In-engine animation curve control over every gameplay camera rig parameter, including moving the camera pivot from player root to combatant root.'));

k.push(...system('Framing options / utility picker',
  'Evaluates the closest and best framing option with collision logic, so one root-based camera animation covers a high volume of variance without flipping 180°.'));

k.push(...system('Look-ats / target camera',
  'A designer-facing targeting tool applied during layout, with lerp / interp on both FOV and rotation delta and player input control wired into the tunables.'));

k.push(...system('Vehicle gameplay camera systems',
  'Physics-driven camera animation with yaw-based truck, auto and predictive follow on pitch / yaw, and its own input sensitivity.'));

k.push(...system('Weapon cameras (3P)',
  'Aim camera behaviour — aim assist, aim friction, snap targeting, and reticle position matched across the aim camera transition.'));

k.push(...system('S7 camera / restriction volumes',
  'Volumes that set exploration camera states, boom arm settings and dynamic camera state settings on entry.'));

k.push(...system('S7 script FX',
  'Script and BP triggers for every camera feature — injecting and removing states, triggering and removing sequences, and swapping the view target.'));

k.push(new Paragraph({ spacing: sp(40, 0), children: [] }));
k.push(callout('Next step', 'Happy to walk tech center and the SZ team through any of this in engine, and to scope what bringing the systems over looks like.'));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'FGame Gameplay Camera Systems — at a glance',
  description: 'One-line summary of each gameplay camera system',
  numbering: { config: [{
    reference: 'systems',
    levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 340, hanging: 210 } } } },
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
  fs.writeFileSync('GPCameraSystems_AtAGlance.docx', buf);
  console.log('wrote GPCameraSystems_AtAGlance.docx', buf.length, 'bytes');
});
