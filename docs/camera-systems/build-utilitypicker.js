const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, BorderStyle, HeadingLevel,
  PageOrientation, LevelFormat,
} = require('docx');

// ---- identity (matches the other camera docs) --------------------------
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

const secHead = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: sp(100, 60),
  keepNext: true, keepLines: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 5 } },
  children: [new TextRun({ text: t.toUpperCase(), font: DISPLAY, size: 28, bold: true, color: INK })],
});

const para = (t, opts = {}) => new Paragraph({
  spacing: sp(0, opts.after ?? 78),
  keepLines: true,
  children: [new TextRun({ text: t, font: BODY, size: opts.size ?? 21, color: opts.color ?? INK2 })],
});

// bold lead-in, then the explanation
const point = (lead, rest, keepNext = false) => new Paragraph({
  numbering: { reference: 'pts', level: 0 },
  spacing: sp(0, 46),
  keepNext, keepLines: true,
  children: [
    new TextRun({ text: lead, font: BODY, size: 21, bold: true, color: INK }),
    new TextRun({ text: '  ', font: BODY, size: 21 }),
    new TextRun({ text: rest, font: BODY, size: 21, color: INK2 }),
  ],
});

const cell = (children, width, shade) => new TableCell({
  width: { size: width, type: WidthType.DXA },
  shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: 'auto' } : undefined,
  margins: { top: 110, bottom: 110, left: 160, right: 160 },
  children,
});

// two-column "when to use which"
const splitTable = (rows) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [3400, 6680],
  borders: {
    top:    { style: BorderStyle.SINGLE, size: 6, color: RULE },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE },
    left: NONE, right: NONE,
    insideHorizontal: { style: BorderStyle.SINGLE, size: 6, color: RULE },
    insideVertical: NONE,
  },
  rows: rows.map(([k, v]) => new TableRow({ cantSplit: true, children: [
    cell([new Paragraph({ children: [new TextRun({ text: k, font: BODY, size: 20, bold: true, color: INK })] })], 3400),
    cell([new Paragraph({ children: [new TextRun({ text: v, font: BODY, size: 20, color: INK2 })] })], 6680),
  ]})),
});

const callout = (label, lead, defs = []) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [TEXT_W],
  borders: {
    top: NONE, bottom: NONE, right: NONE,
    left: { style: BorderStyle.SINGLE, size: 18, color: AMBER },
    insideHorizontal: NONE, insideVertical: NONE,
  },
  rows: [new TableRow({ cantSplit: true, children: [cell([
    new Paragraph({ spacing: sp(0, 60), children: [new TextRun({
      text: label.toUpperCase(), font: MONO, size: 14, color: AMBER, characterSpacing: 30 })] }),
    new Paragraph({ spacing: sp(0, defs.length ? 70 : 0),
      children: [new TextRun({ text: lead, font: BODY, size: 20, color: INK2 })] }),
    ...defs.map(([term, rest], i) => new Paragraph({
      spacing: sp(0, i < defs.length - 1 ? 50 : 0),
      indent: { left: 200 },
      children: [
        new TextRun({ text: term, font: BODY, size: 20, bold: true, color: INK }),
        new TextRun({ text: '  ' + rest, font: BODY, size: 20, color: INK2 }),
      ],
    })),
  ], TEXT_W, SURF)]})],
});

// ---- body --------------------------------------------------------------
const k = [];

k.push(eyebrow('Gameplay cameras  ·  FGame  ·  Recommendation'));
k.push(new Paragraph({ spacing: sp(0, 0), children: [
  new TextRun({ text: 'UTILITY PICKER', font: DISPLAY, size: 56, bold: true, color: INK })] }));
k.push(new Paragraph({ spacing: sp(0, 120), children: [
  new TextRun({ text: 'SUPPORT PATH', font: DISPLAY, size: 56, color: INK3 })] }));
k.push(new Paragraph({
  spacing: sp(0, 160),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     FOR TECH CENTER / SZ', font: MONO, size: 15, color: INK3 })],
}));

k.push(callout('Recommendation',
  'We need support in the utility picker for both camera animation types — the same support path we used on FGame:',
  [
    ['CAS files —', 'camera animations authored in Maya and exported to engine.'],
    ['Procedural sequences —', 'in-engine animated cameras, authored directly on the gameplay camera rig.'],
  ]));

k.push(secHead('What procedural sequences are'));
k.push(para('A data asset lets designers animate 4–6 cameras in the gameplay camera rig, framing the syncaction from all four angles — back left, back right, front left, front right.'));
k.push(para('Once that set exists, it covers roughly 80% of incoming syncaction animations. That one set is how FGame shipped a very large animation library with cinematic presentation from every angle, without hand-animating a camera for each one.', { after: 40 }));

k.push(secHead('Why in-engine is the better default'));
k.push(point('Near-instant iteration.',
  'Tweak a composition or keyframe, replay the animation in engine, and see the result immediately in the final rendered environment.', true));
k.push(point('You compose against the real thing.',
  'Final environment, final lighting, exactly what the player sees. In Maya you are animating curves in a smooth-shaded whitebox that does not represent final use.', true));
k.push(point('No animator dependency.',
  'Mission and combat designers can set up player-relative cameras themselves — the camera pivot hierarchy and camera settings are already in place, and the default rig’s four framing options cover 80% of syncaction animations.', true));
k.push(point('Functional out of the box.',
  'Blend transitions and player input blends are already set. Drop the default procedural sequence into the anim montage and you have a working cinematic rig that selects framing options by proximity and angle delta to the current player camera.', true));
k.push(point('Cross-functional.',
  'Designers can animate and compose the live camera rig with a full set of keyframable parameters — yaw / pitch / roll, local yaw / pitch / roll, truck L/R/U, FOV, boom arm distance, look-at and target lock-on, and camera pivot options. Useful for any ambient feature, minigame, or player syncaction, not just combat.'));

k.push(secHead('When to use each path'));
k.push(para('Maya CAS support is imperative for elaborate, long sequences where animators need finer curve control than the rig exposes — a mission’s final finisher, for example, where you are not transitioning quickly to and from the gameplay camera under player-input conditional logic.', { after: 50 }));
k.push(splitTable([
  ['Procedural sequences', 'Mid-combat finishers and presentation beats that need a simple camera animation curve — covered by the rig’s four pre-made cameras.'],
  ['Maya CAS', 'Long, bespoke sequences needing hand-animated curve control.'],
]));

// ---- document ----------------------------------------------------------
const doc = new Document({
  creator: 'Clairmont',
  title: 'Utility picker — support path recommendation',
  description: 'Recommendation to support both in-engine procedural sequences and Maya CAS through the utility picker rig',
  numbering: { config: [{
    reference: 'pts',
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
  fs.writeFileSync('GPCamera_UtilityPicker_Recommendation.docx', buf);
  console.log('wrote GPCamera_UtilityPicker_Recommendation.docx', buf.length, 'bytes');
});
