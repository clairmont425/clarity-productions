import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
const c = await b.newContext({ colorScheme:'light', viewport:{width:1320,height:1000}, deviceScaleFactor:3 });
const p = await c.newPage();
await p.goto('file://' + process.cwd() + '/camera-rig.html', { waitUntil:'networkidle' });
await p.waitForTimeout(1200);
// give the diagrams a plain white ground for print
await p.addStyleTag({ content: '.fig-frame{background:#fff !important;border:1px solid #C3CDCA !important}' });
const frames = await p.$$('.fig-frame');
for (let i=0;i<frames.length;i++) {
  await frames[i].screenshot({ path:`d${i+1}.png` });
  const box = await frames[i].boundingBox();
  console.log(`d${i+1}.png`, Math.round(box.width)+'x'+Math.round(box.height), 'ratio', (box.width/box.height).toFixed(2));
}
await b.close();
