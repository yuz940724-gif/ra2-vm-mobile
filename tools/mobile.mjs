// Smoke-test the deployed website with empty browser storage. No game or external website is fetched.
import { chromium, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { once } from 'node:events';
import { strict as assert } from 'node:assert';

const dir = resolve(import.meta.dirname,'../site');
const prefix = '/ra2-vm-mobile/';
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml',
  '.png':'image/png','.webmanifest':'application/manifest+json','.wasm':'application/wasm'};
const server = createServer(async (req,res) => {
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    if (!path.startsWith(prefix)) throw Error();
    const file = resolve(dir, path.slice(prefix.length)+(path.endsWith('/')?'index.html':''));
    if (!file.startsWith(dir+sep)) throw Error();
    const data = await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)] ?? 'application/octet-stream'});
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
let root = process.env.MOBILE_URL;
if (!root) {
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  root = 'http://127.0.0.1:'+server.address().port+prefix;
}
const browser = await chromium.launch({headless:true, channel:process.env.MOBILE_CHROME || undefined});
try {
  const ctx = await browser.newContext({isMobile:true,hasTouch:true,locale:'zh-CN',deviceScaleFactor:2,
    viewport:{width:390,height:844}});
  const page = await ctx.newPage();
  const errors=[];
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if (!r.url().startsWith(root) && /^https?:/.test(r.url())) errors.push(['cross-scope request',r.url()]);
  });
  await page.goto(root);
  await expect(page.locator('#online')).toHaveAttribute('href','https://web.youlidefuchou.com/');
  await expect(page.locator('#online')).toHaveAttribute('target','_blank');
  const sizes = [[320,568],[375,667],[390,844],[430,932],[667,375],[844,390],[932,430],[1280,800]];
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    for (const item of ['#online','#local']) {
      const rect=await page.locator(item).boundingBox();
      assert(rect && rect.x>=0 && rect.x+rect.width<=width+0.5 && rect.height>=44);
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('summary').tap();
  await expect(page.locator('details[open]')).toBeVisible();
  await page.locator('summary').tap();
  await page.evaluate(()=>caches.open('unrelated-project-smoke'));
  await page.locator('#local').tap();
  await expect(page.locator('#landscape-notice')).toBeVisible();
  const dialog=page.locator('.resource-upload-dialog');
  for (const [width,height] of [[932,430],[667,375],[844,390],[932,430],[844,390]]) {
    await page.setViewportSize({width:height,height:width});
    await expect(page.locator('#landscape-notice')).toBeVisible();
    await expect(dialog).toBeHidden();
    await page.setViewportSize({width,height});
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button',{name:'选择文件…',exact:true})).toBeInViewport({ratio:0.98});
    await expect(page.locator('.agent-connection')).toHaveCount(0);
    for (const code of ['yr','ra2']) {
      const radio=dialog.locator('input[value="'+code+'"]');
      await radio.locator('..').tap();
      await expect(radio).toBeChecked();
    }
    await expect(dialog.getByRole('button',{name:'启动游戏',exact:true})).toBeDisabled();
  }
  await expect.poll(()=>page.evaluate(()=>Array.from(document.querySelectorAll('.upload-edition-mark img')).filter(i=>i.naturalWidth>0).length)).toBe(3);
  const fileEvent=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'选择文件…',exact:true}).tap();
  await (await fileEvent).setFiles([]);
  const scope=await page.evaluate(async()=> (await navigator.serviceWorker.ready).scope);
  assert.equal(scope,root+'play/');
  await page.reload();
  await expect(dialog).toBeVisible();
  assert(await page.evaluate(()=>caches.has('unrelated-project-smoke')));
  const manifest = await page.evaluate(async()=> {
    const file=document.querySelector('link[rel=manifest]').href;
    const m=await (await fetch(file)).json();
    return {scope:new URL(m.scope,file).href,start:new URL(m.start_url,file).href};
  });
  assert.equal(manifest.scope,scope);
  assert.equal(manifest.start,page.url());
  await page.getByRole('button',{name:'关闭',exact:true}).tap();
  await expect(page.getByRole('link',{name:'返回主菜单'})).toBeVisible();
  await page.getByRole('link',{name:'返回主菜单'}).tap();
  await expect(page.locator('#local')).toBeVisible();
  assert.equal(page.url(),root);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS',root,'8 sizes, 5 rotations, touch selection, file chooser, cache isolation, return navigation. No game assets.');
} finally {
  await browser.close();
  if(server.listening) server.close();
}
