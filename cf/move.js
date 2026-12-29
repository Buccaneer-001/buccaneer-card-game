// 新しい住所の index.html で、アプリの本体より前に動かす。旧住所から来た時だけ、まだデータのない端末にデータを入れる
(() => {
  const OLD = 'https://buccaneer-001.github.io', KEYS = ['decks', 'opt', 'nick', 'pt', 'ptmode', 'puz', 'recs', 'reps'], m = /^#mv=([\w-]+)(?:&(.*))?$/.exec(location.hash); if (!m) return;
  history.replaceState(null, '', location.pathname + location.search + (m[2] ? '#' + m[2] : ''));
  let from = ''; try { from = new URL(document.referrer).origin; } catch (e) { } if (from !== OLD) return; // よその人が作ったリンクでは入れない
  if (KEYS.some(k => localStorage.getItem('bf.' + k) !== null)) return; // もう新しい住所で遊んでいる端末は上書きしない
  window.BF_MOVE = (async () => {
    const a = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), o = JSON.parse(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    for (const k of KEYS) if (typeof o[k] === 'string') { JSON.parse(o[k]); localStorage.setItem('bf.' + k, o[k]); }
    location.reload(); // 入れたデータで開き直す
  })().catch(e => console.warn(e));
})();
