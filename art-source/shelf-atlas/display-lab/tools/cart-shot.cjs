// usage (from repo root, Display Lab server on :5199): node art-source/shelf-atlas/display-lab/tools/cart-shot.cjs "<query>" out.png [waitMs] [eye]
// Rewrites play.js in-flight so fixed views sit at cart eye height (default .95 m). Repo untouched.
const { chromium } = require('playwright');
(async () => {
  const [q, out, wait, eyeArg] = process.argv.slice(2);
  const eye = eyeArg || '.95';
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const logs = []; p.on('console', m => { if (m.type()==='error') logs.push(m.text()); });
  let patched = 0;
  await p.route('**/display-lab/floor/play.js', async route => {
    const r = await route.fetch(); let s = await r.text();
    const before = s;
    s = s.replace("views[key]={from:[x,y+1.62,z],to:[x-Math.sin(yaw),y+1.62+Math.tan(pitch),z-Math.cos(yaw)]}",
      `views[key]={from:[x,y+${eye},z],to:[x-Math.sin(yaw),y+${eye}+Math.tan(pitch)+.12,z-Math.cos(yaw)]}`);
    s = s.replace("views['bay'+b.id]={from:[x,y+1.53,z],to:[b.x,y+1.98,b.z]}",
      `views['bay'+b.id]={from:[x,y+${eye},z],to:[b.x,y+1.75,b.z]}`);
    patched = before === s ? 0 : 1;
    await route.fulfill({ response: r, body: s, headers: { ...r.headers(), 'content-type': 'text/javascript' } });
  });
  await p.goto('http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/' + q, { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(Number(wait || 20000));
  await p.screenshot({ path: out });
  console.log('patched', patched, logs.slice(0,3).join(' | '));
  await b.close();
})();
