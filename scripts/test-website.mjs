import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAGE_META, SITE_PAGES, SITE_URL, pageFromPath, isIsolatedPage } from '../src/config.ts';
import { readJsonObject, readBody } from '../api/_lib/http.ts';
import { checkRateLimit, resetRateLimits } from '../api/_lib/rate-limit.ts';
import review from '../api/reviews.ts';
import checkout from '../api/billing/checkout.ts';

test('every declared page resolves, including trailing slash; unknown paths are 404', () => {
  for (const page of Object.values(PAGE_META)) {
    assert.equal(pageFromPath(page.path), page.id);
    assert.equal(pageFromPath(page.path + '/'), page.id);
  }
  assert.equal(pageFromPath('/not-a-route'), '404');
});
test('private and missing pages are not included in public sitemap input', () => {
  for (const page of ['account','billing','sign-in','sign-up','forgot-password','reset-password','verify-email','404']) {
    assert.equal(PAGE_META[page].noindex, true);
    assert.ok(isIsolatedPage(page));
    assert.ok(!SITE_PAGES.some((item) => item.id === page));
  }
  assert.ok(isIsolatedPage('pricing'));
});
test('built shell metadata matches each canonical route and robots directive', () => {
  for (const page of Object.values(PAGE_META)) {
    const file = page.id === 'home' ? 'dist/index.html' : page.id === '404' ? 'dist/404.html' : `dist/${page.id}/index.html`;
    const html = readFileSync(file,'utf8');
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.ok(html.includes(`rel="canonical" href="${SITE_URL}${page.path}"`));
    assert.ok(html.includes(`name="robots" content="${page.noindex ? 'noindex, nofollow, noarchive' : 'index, follow'}"`));
    assert.ok(!html.includes('googletagmanager.com/gtag/js'));
  }
});
test('sitemap contains exactly canonical indexable pages', () => {
  const sitemap = readFileSync('dist/sitemap.xml','utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.deepEqual(new Set(locs), new Set(SITE_PAGES.map(p=>SITE_URL+p.path)));
});
test('request body limits are enforced without trusting content length', async () => {
  const req = new Request('https://example.test', {method:'POST',body:'a'.repeat(100)});
  await assert.rejects(() => readBody(req, 50), e => e.status === 413);
  const declared = new Request('https://example.test',{method:'POST',body:'{}',headers:{'content-length':'90000'}});
  await assert.rejects(() => readJsonObject(declared), e => e.status === 413);
});
test('invalid JSON shapes are rejected', async () => {
  await assert.rejects(() => readJsonObject(new Request('https://example.test',{method:'POST',body:'[]'})), e => e.status === 400);
  assert.deepEqual(await readJsonObject(new Request('https://example.test',{method:'POST',body:'{"text":"سلام"}'})),{text:'سلام'});
});
test('review name validation preserves normal text and rejects excessive request body', async () => {
  const res = await review(new Request('https://example.test/api/reviews',{method:'POST',body:'x'.repeat(5001)}));
  assert.equal(res.status,413);
  const short = await review(new Request('https://example.test/api/reviews',{method:'POST',body:JSON.stringify({name:'A',review:'A short but valid review',rating:5})}));
  assert.equal(short.status,400);
  assert.equal((await short.json()).error.code,'INVALID_NAME');
});
test('checkout cannot be used without a verified caller', async () => {
  const res = await checkout(new Request('https://example.test/api/billing/checkout',{method:'POST',body:'{}'}));
  assert.equal(res.status,401);
});
test('rate limiter denies repeated calls and resets for tests', () => {
  resetRateLimits();
  checkRateLimit('test',1,60000);
  assert.throws(()=>checkRateLimit('test',1,60000), e=>e.status===429);
  resetRateLimits();
});

test('responsive screenshot variants are present in the production output', () => {
  for (const name of ['01-editor-workspace','02-vip-themes','03-page-setup','04-pro-tools','05-plan-entitlements','06-document-templates']) {
    for (const width of [480, 960, 1440]) {
      const file = readFileSync(`dist/images/software/optimized/${name}-${width}.webp`);
      assert.equal(file.subarray(8, 12).toString(), 'WEBP');
      assert.ok(file.length < readFileSync(`dist/images/software/${name}.png`).length);
    }
  }
});

test('public account forms keep Google/email sign-in without GitHub OAuth', () => {
  const authPages = readFileSync('src/pages/AuthPages.tsx', 'utf8');
  const provider = readFileSync('src/lib/auth/AuthProvider.tsx', 'utf8');
  assert.doesNotMatch(authPages, /GitHub|signInWithGithub/i);
  assert.doesNotMatch(provider, /signInWithGithub|provider:\s*['"]github['"]/i);
  assert.match(provider, /provider:\s*['"]google['"]/);
  assert.match(provider, /signInWithPassword/);
  assert.match(authPages, /autoComplete="current-password"/);
  assert.match(authPages, /aria-label=\{visible \? 'Hide password' : 'Show password'\}/);
  assert.match(authPages, /navigate\('forgot-password'\)/);
});
