const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, BorderStyle, PageOrientation,
} = require('docx');

const INK = '101819', INK2 = '3D4B4C', INK3 = '69797A';
const AMBER = '9A6206', RULE = 'C3CDCA', SURF = 'F5F7F6';
const DISPLAY = 'Arial Narrow', BODY = 'Calibri', MONO = 'Consolas';

const TEXT_W = 10080;
const IMG_W  = 672;                                  // 7.0in @ 96dpi
const NONE = { style: BorderStyle.NONE, size: 0, color: 'auto' };
const sp = (b, a) => ({ before: b, after: a });

const png = fs.readFileSync('framing.png');
// keep the figure's own aspect ratio
const dims = (() => {                                // PNG header: width/height at bytes 16..24
  return { w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
})();
const IMG_H = Math.round(IMG_W * dims.h / dims.w);

const k = [];

k.push(new Paragraph({ spacing: sp(0, 100), children: [new TextRun({
  text: 'GAMEPLAY CAMERAS  ·  FGAME  ·  PROCEDURAL SEQUENCES',
  font: MONO, size: 15, color: AMBER, characterSpacing: 30 })] }));
k.push(new Paragraph({ spacing: sp(0, 0), children: [new TextRun({
  text: 'FRAMING OPTIONS', font: DISPLAY, size: 56, bold: true, color: INK })] }));
k.push(new Paragraph({ spacing: sp(0, 130), children: [new TextRun({
  text: 'AROUND THE SYNCACTION', font: DISPLAY, size: 56, color: INK3 })] }));
k.push(new Paragraph({
  spacing: sp(0, 200),
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 8 } },
  children: [new TextRun({ text: 'BUILT WITH ENG     ·     FGAME     ·     FOR TECH CENTER / SZ',
                           font: MONO, size: 15, color: INK3 })],
}));

k.push(new Paragraph({ spacing: sp(0, 110), children: [new TextRun({
  text: 'Procedural sequences are a system that supports in-engine animated cameras and handles the transitions in and out of gameplay using player input logic.',
  font: BODY, size: 22, color: INK2 })] }));
k.push(new Paragraph({ spacing: sp(0, 180), children: [new TextRun({
  text: 'A data asset lets designers animate 4–6 cameras in the gameplay camera rig, framing the syncaction from all four angles — back left, back right, front left, front right.',
  font: BODY, size: 22, color: INK2 })] }));

k.push(new Paragraph({
  spacing: sp(0, 90), alignment: AlignmentType.CENTER,
  children: [new ImageRun({ type: 'png', data: png,
                            transformation: { width: IMG_W, height: IMG_H } })],
}));

k.push(new Table({
  width: { size: TEXT_W, type: WidthType.DXA },
  columnWidths: [TEXT_W],
  borders: { top: NONE, bottom: NONE, right: NONE,
             left: { style: BorderStyle.SINGLE, size: 18, color: AMBER },
             insideHorizontal: NONE, insideVertical: NONE },
  rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    width: { size: TEXT_W, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: SURF, color: 'auto' },
    margins: { top: 130, bottom: 130, left: 170, right: 170 },
    children: [
      new Paragraph({ spacing: sp(0, 60), children: [new TextRun({
        text: 'WHY FOUR IS ENOUGH', font: MONO, size: 14, color: AMBER, characterSpacing: 30 })] }),
      new Paragraph({ children: [new TextRun({
        text: 'The four cameras are authored once against the rig, not per animation. At runtime the utility picker chooses between them by proximity and angle delta to the current player camera, applies collision logic, and avoids flipping 180°. That one set covers roughly 80% of incoming syncaction animations.',
        font: BODY, size: 20, color: INK2 })] }),
    ],
  })]})],
}));

const doc = new Document({
  creator: 'Clairmont',
  title: 'Framing options around the syncaction',
  description: 'Top-down camera placement and the 2-shot each of the four framing cameras composes',
  sections: [{
    properties: { page: {
      size: { width: 12240, height: 15840, orientation: PageOrientation.PORTRAIT },
      margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
    }},
    children: k,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('GPCamera_FramingOptions.docx', buf);
  console.log('wrote GPCamera_FramingOptions.docx', buf.length, 'bytes',
              '| image', IMG_W + 'x' + IMG_H, 'px from', dims.w + 'x' + dims.h);
});
