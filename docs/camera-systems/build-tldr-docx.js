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
  spacing: sp(300, 120),
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 6 } },
  children: [new TextRun({ text: t.toUpperCase(), font: DISPLAY, size: 32, bold: true, color: INK })],
});

// bullet: bold lead-in, then body text
const bullet = (lead, text, level = 0) => new Paragraph({
  numbering: { reference: 'tldr', level },
  spacing: sp(0, level === 0 ? 90 : 60),
  children: [
    ...(lead ? [new TextRun({ text: lead + ' — ', font: BODY, size: 21, bold: true, color: INK })] : []),
    new TextRun({ text, font: BODY, size: 21, color: INK2 }),
  ],
});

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
    margins: { top: 150, bottom: 150, left: 170, right: 170 },
    children: [
      new Paragraph({ spacing: sp(0, 60), children: [new TextRun({
        text: label.toUpperCase(), font: MONO, size: 14, color: AMBER, characterSpacing: 30 })] }),
      new Paragraph({ children: [new TextRun({ text, font: BODY, size: 21, color: INK2 })] }),
    ],
  })]})],
});

// ---- body --------------------------------------------------------------
const kids = [];

kids.push(eyebrow('Gameplay cameras  ·  TL;DR for tech center / SZ'));
kids.push(new Paragraph({ spacing: sp(0, 0), children: [
  new TextRun({ text: 'GAMEPLAY', font: DISPLAY, size: 84, bold: true, color: INK })] }));
kids.push(new Paragraph({ spacing: sp(0, 150), children: [
  new TextRun({ text: 'CAMERA TOOLSET', font: DISPLAY, size: 84, color: INK3 })] }));
kids.push(new Paragraph({ spacing: sp(0, 170), children: [new TextRun({
  text: 'We built a comprehensive gameplay camera presentation system for FGame, and would love to liaise with tech center and the SZ team to bring those systems over in as close to their entirety as possible. These were the most significant systems.',
  font: BODY, size: 23, color: INK2 })] }));
kids.push(new Paragraph({
  spacing: sp(0, 240),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     SOURCE: GP CAMERA EXPECTATIONS', font: MONO, size: 15, color: INK3 })],
}));

kids.push(secHead('Gameplay camera systems'));
kids.push(bullet('Dynamic camera states', 'a prioritized stack of camera states, with one state active at any given time. States can be injected, or live permanently on the player camera manager.'));
kids.push(bullet(null, 'Each state is a BP with tunables for entry/exit blend transitions and set yaw/pitch, boom arm translate XYZ and FOV, player move set boom arm variants (sprint, walk, run), and pitch-based boom arm offset blend curves.', 1));
kids.push(bullet('Camera modifiers', 'a nested variance of camera rig boom arm settings based on conditions/logic, used for weapon variants. Modifiers blend in while the camera rig is live.'));
kids.push(bullet('Post processors', 'camera animation systems layered on top of the dynamic camera states, with comprehensive tunables and input control.'));
kids.push(bullet(null, 'Auto follow (camera auto yaw/pitch to follow player pawn facing — traversal, melee, vehicle), vehicle forces (physics-based boom arm roll, pitch and distance), camera collision spring, the animatable camera rig, and aim assist (reticle match position across the weapon camera transition).', 1));

kids.push(secHead('Presentation tools'));
kids.push(bullet('Procedural sequences (syncaction presentation cameras)', 'animation independent. An in-engine data asset allows camera rig animation versatility, plus composition adjustments and blend options for framing options.'));
kids.push(bullet('Override camera rig', 'animation control over every gameplay camera parameter — yaw/pitch/roll, local yaw/pitch/roll, FOV, truck L/R/U and distance — and can control the camera pivot from player root to combatant root. Easy to quickly author multiple framing options off one camera animation.'));
kids.push(bullet('Framing options / utility picker', 'evaluates the closest and best option, applies collision logic, and avoids flipping 180°.'));
kids.push(bullet('Root-based camera system', 'handles syncaction animation variance gracefully — every animation doesn’t need a bespoke camera animation. A 2-shot or head-to-toe, with an FOV and boom arm animation shift from the default camera, is enough to feel cinematic.'));
kids.push(bullet('Anim notify in montage', 'controls presentation blend timing and input bailout, and gives live updates while composing in-game content — highly important for cinematic artists to see final lighting, environment layout, everything as it is in-game and player facing.'));
kids.push(bullet('Look-ats / target camera', 'made versatile for level and mission designers to apply easily during layout. So many tunables, so many applications — procedural sequences, trigger plane/box, S7 script trigger, anim notify, or BP script hook. Target lerp/interp on both FOV and rotation delta, with player input control closely tied into the tunables, bailout blend options and input, or local camera pan/tilt while inside the camera override.'));

kids.push(secHead('Vehicle & weapon cameras'));
kids.push(bullet('Vehicle', 'physics-based camera animation and yaw-based truck, auto follow and predictive follow on pitch/yaw, input sensitivity.'));
kids.push(bullet('Weapon (3P)', 'aim assist, keep reticle / match reticle position between aim camera transitions (removes the original reticle shifting), snap targeting, aim friction, input sensitivity, reticle visibility.'));

kids.push(secHead('S7 script & volume control'));
kids.push(bullet('S7 script FX', 'triggers for all camera features are available via script FX and BP — inject/remove dynamic camera states, trigger/remove procedural camera sequences, and view target swap.'));
kids.push(bullet('S7 camera / restriction volumes', 'used to set different exploration camera states, boom arm settings and dynamic camera state settings.'));

kids.push(new Paragraph({ spacing: sp(300, 0), children: [] }));
kids.push(callout('Next step', 'Happy to walk tech center and the SZ team through any of this in engine, and to scope what bringing the systems over looks like.'));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'Gameplay Camera Toolset — TL;DR',
  description: 'Boiled-down bullet summary of the FGame gameplay camera systems',
  numbering: { config: [{
    reference: 'tldr',
    levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 360, hanging: 220 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 220 } } } },
    ],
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
  fs.writeFileSync('GP-Camera-Toolset-TLDR.docx', buf);
  console.log('wrote GP-Camera-Toolset-TLDR.docx', buf.length, 'bytes');
});
