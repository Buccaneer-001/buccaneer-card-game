// Cloudflare 用の公開ファイルを dist/ に作る(node cf/build.mjs)。元のファイルは変えない。
// 1. cards1〜4.js の画像を img/ に1枚ずつ分け、cards.js は名前と場所の表だけにする(最初に全部読み込まなくて済む)
// 2. CPU戦を始める時に、両方のデッキの画像を先に読み込む
// 3. 旧住所から来た端末のデータを受け取る move.js を入れる
import { readFileSync as rd, writeFileSync as wr, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const out = 'dist', hash = b => createHash('sha256').update(b).digest('hex').slice(0, 10), once = (h, a, b) => { if (h.split(a).length !== 2) throw new Error('index.html の形が変わっています: ' + a.slice(0, 60)); return h.replace(a, () => b); };
rmSync(out, { recursive: true, force: true }); mkdirSync(out + '/img', { recursive: true });
let html = rd('index.html', 'utf8'); const map = {}, tags = html.match(/<script src="cards\d+\.js\?v=\w+"><\/script>/g) || []; if (!tags.length) throw new Error('cards の読み込みが見つかりません');
for (const t of tags) {
  const s = rd(/cards\d+\.js/.exec(t)[0], 'utf8'), d = JSON.parse(s.slice(s.indexOf('})(') + 3, s.lastIndexOf(')')));
  for (const k in d) { if (!/^[\w-]+$/.test(k)) throw new Error('画像の名前: ' + k); const b = Buffer.from(d[k], 'base64'), n = `img/${k}.${hash(b)}.${b.subarray(0, 4).toString() === 'RIFF' ? 'webp' : 'jpg'}`; wr(`${out}/${n}`, b); map[k] = n; }
}
const js = `(function(m){window.BF=window.BF||{};BF.IMG=Object.assign(BF.IMG||{},m)})(${JSON.stringify(map)});\n`; wr(out + '/cards.js', js);
html = once(html, tags.join(''), `<script src="cards.js?v=${hash(js)}"></script>`);
const go = 'BF.bgm.top(match.seed); boot([], false); music(); }'; html = once(html, go, 'deckImg(match.decks).then(k => { warmed = k; }); ' + go);
html = once(html, '<meta name="viewport"', `<script>${rd('cf/move.js', 'utf8')}</script><meta name="viewport"`);
wr(out + '/index.html', html); cpSync('cf/_headers', out + '/_headers');
for (const f of readdirSync('.')) if (f === 'live' || f === 'proto' || /\.(m4a|png|webp|jpg|ico|webmanifest)$/.test(f)) cpSync(f, `${out}/${f}`, { recursive: true });
console.log(`画像 ${Object.keys(map).length}枚を分けて dist/ を作りました`);
