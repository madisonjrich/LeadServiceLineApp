// Walks the demo in a phone-sized browser and saves screenshots.
// Run: npm run web:build && node e2e/shots.js   (screenshots go to e2e/out/)
// The web version is only for checking layout; the real test is Expo Go.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const root = path.join(__dirname, '..', 'dist');
const out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });

const server = http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  const type = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(8765, r));
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  // iPhone 15 screen is 393 x 852; the web build has no notch padding, so take off
  // the status bar (59) and home bar (34) and add back the 12px minimum bottom gap.
  const H = Number(process.env.H || 771);
  const ctx = await browser.newContext({ ...devices['iPhone 15'], viewport: { width: 393, height: H }, deviceScaleFactor: Number(process.env.DSF || 1), geolocation: { latitude: 43.2, longitude: -78.8 }, permissions: ['geolocation', 'camera'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  let n = 0;
  const shot = async (name) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, `${String(++n).padStart(2, '0')}-${name}.png`) });
  };
  const tap = (text) => page.getByText(text, { exact: true }).first().click();
  const back = () => page.getByRole('button', { name: 'Back' }).first().click();

  await page.goto('http://localhost:8765/');
  await page.getByText('New inspection').waitFor();
  await shot('home');
  await tap('New inspection');
  await shot('pick-address');
  await tap('Nearest');
  await tap('41 Ferncliff Ct');
  await shot('address-home');
  await tap('Curb box, public side');
  await tap('Copper');
  await tap("Doesn't stick");
  await tap('+');
  await tap('+');
  await tap('No');
  await shot('public-side-step');
  await tap('Done, back to address');
  await tap('Review and submit');
  await shot('submit-checklist');
  await tap('Concrete');
  await tap('Asphalt');
  await shot('submit-restoration');
  await page.getByText('Skip, give reason').first().click();
  await shot('submit-skip-reasons');
  await back();
  await page.getByRole('button', { name: /^Step 4/ }).click();
  await back();
  await back();
  await back();
  await tap('Address list');
  await tap('Needs restoration');
  await shot('list-needs-restoration');
  await back();
  await tap('Customers');
  await tap('16 Tamarack Way');
  await tap('20 Tamarack Way');
  await shot('customers-bulk');
  await back();
  await tap('Daily report');
  await shot('daily-report');
  await tap('Addresses');
  await shot('report-quantities');
  await back();
  await tap('Notes');
  await shot('report-notes');
  await back();
  await back();
  await tap('Camera');
  await shot('camera-pick-address');
  await back();
  await tap('Switch job');
  await tap('Contractor');
  await shot('contractor-home');
  await tap('My addresses');
  await tap('7 Quarry Bend Ave');
  await shot('contractor-address');
  await tap('Material found');
  await shot('contractor-material');
  await back();
  await back();
  await back();
  await tap('Upcoming materials');
  await shot('contractor-upcoming');

  // Text must not sit in the iPhone status-bar blur: check nothing important is above 47px.
  console.log(errors.length ? 'Page errors:\n' + errors.join('\n') : 'No page errors');
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
