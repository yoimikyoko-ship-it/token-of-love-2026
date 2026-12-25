import type { MemoirReport, ThemeId } from '../types/memoir';

// Pack a clean boot document. Never copy runtime DOM, storage, or previously opened reports.
export async function downloadStandaloneOfflineHtml(report: MemoirReport, theme: ThemeId) {
  const doc = (window as any).__parkAssets
    ? document
    : await (async () => {
        const r = await fetch(import.meta.env.DEV ? './__park_bundle' : './Token-of-Love.html');
        if (!r.ok) throw Error('Missing offline build');
        return new DOMParser().parseFromString(await r.text(), 'text/html');
      })();
  const data = encodeURIComponent(JSON.stringify({ ...report, meta: { ...report.meta, theme } }));
  const get = (id: string) => {
    const el = doc.getElementById(id);
    if (!el) throw Error('Missing bundled resource');
    return el.outerHTML;
  };
  const html =
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="memoir" content="' +
    data +
    '"><link rel="icon" href="data:,"><title>Token of Love</title>' +
    get('park-css') +
    '</head><body><div id="root"></div>' +
    get('park-assets') +
    get('park-script') +
    '</body></html>';
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'TokenOfLove-' + report.meta.year + '-' + theme + '.html';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 12000);
}
