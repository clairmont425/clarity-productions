const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, BorderStyle, HeadingLevel,
  PageOrientation, LevelFormat,
} = require('docx');

// ---- identity (matches GP-Camera-Toolset.docx) --------------------------
const INK   = '101819';
const INK2  = '3D4B4C';
const INK3  = '69797A';
const AMBER = '9A6206';
const RULE  = 'C3CDCA';
const SURF  = 'F5F7F6';

const DISPLAY = 'Arial Narrow';
const BODY    = 'Calibri';
const MONO    = 'Consolas';

const TEXT_W = 10080;                       // 7.0in in DXA
const NONE = { style: BorderStyle.NONE, size: 0, color: 'auto' };
const sp = (b, a) => ({ before: b, after: a });

// ---- helpers -----------------------------------------------------------
const eyebrow = (t) => new Paragraph({
  spacing: sp(0, 100),
  children: [new TextRun({ text: t.toUpperCase(), font: MONO, size: 15, color: AMBER, characterSpacing: 30 })],
});

const secHead = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: sp(200, 90),
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 5 } },
  children: [new TextRun({ text: t.toUpperCase(), font: DISPLAY, size: 28, bold: true, color: INK })],
});

// item: optional bold term, then the rest
const item = (term, rest, level = 0) => new Paragraph({
  numbering: { reference: 'items', level },
  spacing: sp(0, 38),
  children: [
    ...(term ? [new TextRun({ text: term, font: BODY, size: 20, bold: true, color: INK })] : []),
    ...(term && rest ? [new TextRun({ text: ' — ', font: BODY, size: 20, color: INK3 })] : []),
    ...(rest ? [new TextRun({ text: rest, font: BODY, size: 20, color: INK2 })] : []),
  ],
});

const sub = (t) => item(null, t, 1);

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
  new TextRun({ text: 'GAMEPLAY CAMERA', font: DISPLAY, size: 72, bold: true, color: INK })] }));
k.push(new Paragraph({ spacing: sp(0, 140), children: [
  new TextRun({ text: 'TOOLSET', font: DISPLAY, size: 72, color: INK3 })] }));
k.push(new Paragraph({ spacing: sp(0, 150), children: [new TextRun({
  text: 'We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible. The most significant systems:',
  font: BODY, size: 22, color: INK2 })] }));
k.push(new Paragraph({
  spacing: sp(0, 180),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     SOURCE: GP CAMERA EXPECTATIONS', font: MONO, size: 15, color: INK3 })],
}));

k.push(secHead('Gameplay camera systems'));
k.push(item('Dynamic camera states', 'a prioritized stack of camera states, one active at any given time'));
k.push(item(null, 'States can be injected, or live permanently on the player camera manager'));
k.push(item(null, 'Each state is a BP with tunables for:'));
k.push(sub('Entry / exit blend transitions, set yaw / pitch'));
k.push(sub('Transition blend curves'));
k.push(sub('Boom arm translate XYZ, FOV'));
k.push(sub('Player move set boom arm variants — sprint, walk, run'));
k.push(sub('Pitch-based boom arm offset blend curves'));
k.push(item('Camera modifiers', 'a nested variance of camera rig boom arm settings based on conditions / logic, used for weapon variants'));
k.push(item(null, 'Modifiers blend in while the camera rig is live'));
k.push(item('Post processors', 'layer camera animation systems, with comprehensive tunables and input control, on top of the dynamic camera states:'));
k.push(sub('Auto follow — camera auto yaw / pitch to follow player pawn facing; used in traversal, melee, vehicle'));
k.push(sub('Vehicle forces — vehicle-physics-based camera animation: boom arm roll, pitch, distance'));
k.push(sub('Camera collision spring'));
k.push(sub('Animatable gameplay camera rig — all parameters keyframable, with all camera parameters and blend settings in a data asset'));
k.push(sub('Aim assist — reticle match position across the weapon camera transition'));

k.push(secHead('Presentation tools'));
k.push(item('Procedural sequences (syncaction presentation cameras)', 'animation independent'));
k.push(item(null, 'In-engine data asset — camera rig animation versatility, composition adjustments, blend options for framing options'));
k.push(item('Override camera rig', 'animation control over every gameplay camera parameter:'));
k.push(sub('Yaw, pitch, roll'));
k.push(sub('Local yaw, pitch, roll'));
k.push(sub('FOV'));
k.push(sub('Truck L / R / U'));
k.push(sub('Distance'));
k.push(sub('Camera pivot from player root to combatant root'));
k.push(item(null, 'Multiple framing options quickly authored off one camera animation'));
k.push(item(null, 'High volume of animation variance handled easily with a good root-based camera animation system'));
k.push(item('Framing options / utility picker', 'evaluates closest / best option and collision logic, avoids flipping 180°'));
k.push(item('Root-based camera system', 'handles syncaction animation variance gracefully — every animation doesn’t need a bespoke camera animation'));
k.push(item(null, '2-shot / head-to-toe, with an FOV and boom arm animation shift from the default camera, is enough to feel cinematic'));
k.push(item('Anim notify in montage', 'controls presentation blend timing and input bailout'));
k.push(item(null, 'Live updates while composing in-game content — cinematic artists see final lighting, environment layout, everything as it is in-game and player facing'));

k.push(secHead('Look-ats / target camera'));
k.push(item(null, 'Made versatile for level and mission designers to apply easily during layout'));
k.push(item(null, 'Applied from procedural sequences, trigger plane / box, S7 script trigger, anim notify, or BP script hook'));
k.push(item(null, 'Target lerp / interp options for both FOV and rotation delta'));
k.push(item(null, 'Player input control closely tied into the tunables'));
k.push(item(null, 'Bailout blend options and input'));
k.push(item(null, 'Local camera pan / tilt while inside the camera override'));

k.push(secHead('Vehicle gameplay camera systems'));
k.push(item(null, 'Physics-based camera animation / yaw-based truck'));
k.push(item(null, 'Auto follow / predictive follow pitch / yaw'));
k.push(item(null, 'Input sensitivity'));

k.push(secHead('Weapon cameras (3P)'));
k.push(item(null, 'Aim assist'));
k.push(item(null, 'Keep reticle / match reticle position between aim camera transitions (OG reticle shifting)'));
k.push(item(null, 'Snap targeting'));
k.push(item(null, 'Aim friction'));
k.push(item(null, 'Input sensitivity'));
k.push(item(null, 'Reticle visibility'));

k.push(secHead('S7 script FX'));
k.push(item(null, 'Triggers for all camera features available via script FX / BP'));
k.push(item(null, 'Inject / remove dynamic camera states'));
k.push(item(null, 'Trigger / remove procedural camera sequences'));
k.push(item(null, 'View target swap'));

k.push(secHead('S7 camera / restriction volumes'));
k.push(item(null, 'Set different exploration camera states'));
k.push(item(null, 'Set boom arm settings'));
k.push(item(null, 'Set dynamic camera state settings'));

k.push(new Paragraph({ spacing: sp(120, 0), children: [] }));
k.push(callout('Next step', 'Happy to walk tech center and the SZ team through any of this in engine, and to scope what bringing the systems over looks like.'));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'Gameplay Camera Toolset — itemized TL;DR',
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
  fs.writeFileSync('GP-Camera-Toolset-Itemized.docx', buf);
  console.log('wrote GP-Camera-Toolset-Itemized.docx', buf.length, 'bytes');
});
