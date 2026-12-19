// Maintain the checked-in Japanese page. Serving either page requires no build.
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const english = new URL('../docs/index.html', import.meta.url);
const japanese = new URL('../docs/ja.html', import.meta.url);
const source = await readFile(english, 'utf8');
const url = source.match(/<link rel="alternate" hreflang="ja" href="([^"]+)"/)[1];
const title = source.match(/<title [^>]*data-ja="([^"]+)"/)[1];
const description = source.match(/<meta name="description" [^>]*data-ja="([^"]+)"/)[1];

// Translatable elements contain plain text only. Fail on markup or a stale fallback.
let count = 0;
const html = source
  .replace('After editing, sync the static Japanese page with', 'Generated from docs/index.html by')
  .replace('<html lang="en"', '<html lang="ja"')
  .replace(/(<[\w-]+ [^>]*?data-en="([^"]*)" data-ja="([^"]*)"[^>]*>)([^<]*)(?=<\/)/g,
    (_, tag, en, ja, text) => {
      assert.equal(text, en);
      count++;
      return tag + ja;
    })
  .replace(/<[^>]+ data-(label|alt)-ja="([^"]*)"[^>]*>/g, (tag, key, ja) => {
    const attribute = key === 'label' ? 'aria-label' : 'alt';
    return tag.replace(new RegExp(' ' + attribute + '="[^"]*"'), () => ' ' + attribute + '="' + ja + '"');
  })
  .replace('hreflang="en" aria-current="page"', 'hreflang="en"')
  .replace('hreflang="ja">日本語', 'hreflang="ja" aria-current="page">日本語')
  .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+"/g, '$1' + url + '"')
  .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+"/g, '$1' + description + '"')
  .replace(/(<meta property="og:title" content=")[^"]+"/, '$1' + title + '"')
  .replace('property="og:locale" content="en_US"', 'property="og:locale" content="ja_JP"')
  .replace('property="og:locale:alternate" content="ja_JP"', 'property="og:locale:alternate" content="en_US"')
  .replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n  <\/script>)/, (_, open, json, close) => {
    const profile = JSON.parse(json);
    Object.assign(profile, { url, name: title, inLanguage: 'ja' });
    profile.mainEntity.description = description;
    return open + JSON.stringify(profile, null, 2) + close;
  });

assert.equal(count, source.match(/ data-en=/g).length, 'Check data-en/data-ja markup');
if (process.argv.includes('--check')) {
  assert.ok(html === await readFile(japanese, 'utf8'), 'Run node scripts/sync-ja.mjs');
} else {
  await writeFile(japanese, html);
}
