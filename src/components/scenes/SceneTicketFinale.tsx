import { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { Check, Download, FileCode2, Printer } from 'lucide-react';
import type { ExplorationProgress } from '../../state/worldState';
import type { MemoirChapter, MemoirKeepsake, MemoirReport, ThemeId } from '../../types/memoir';
import { downloadStandaloneOfflineHtml } from '../../utils/offlineExport';
import { playGachaCelebrate } from '../../utils/soundFx';

interface Props {
  chapter: MemoirChapter;
  report: MemoirReport;
  theme: ThemeId;
  progress: ExplorationProgress;
  soundEnabled: boolean;
  onUpdateKeepsake: (patch: Partial<MemoirKeepsake>) => void;
  onTicketPrinted: () => void;
}

export function SceneTicketFinale({
  chapter,
  report,
  theme,
  progress,
  soundEnabled,
  onUpdateKeepsake,
  onTicketPrinted,
}: Props) {
  const [printed, setPrinted] = useState(progress.ticketPrinted);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [exporting, setExporting] = useState(false);
  const [pngDone, setPngDone] = useState(false);
  const [htmlDone, setHtmlDone] = useState(false);
  const ticketRef = useRef<HTMLDivElement | null>(null);

  const { meta, chapters } = report;
  const keepsake: MemoirKeepsake = useMemo(
    () => ({
      archiveTitle: report.keepsake?.archiveTitle || `${meta.year} 年度收藏票据`,
      relationshipLabel: report.keepsake?.relationshipLabel || '独一无二的连接',
      favoriteTerm: report.keepsake?.favoriteTerm || meta.aiName,
      annualKeyword:
        report.keepsake?.annualKeyword ||
        chapters.find((c) => c.type === 'keyword')?.keyword ||
        '连接',
      award: report.keepsake?.award || '',
      memorableLine: report.keepsake?.memorableLine || meta.epigraph || '',
      footerNote: report.keepsake?.footerNote || 'Token of Love · 2026 Collectible Ticket',
      qrUrl: report.keepsake?.qrUrl || '',
    }),
    [chapters, meta, report.keepsake]
  );

  useEffect(() => {
    const url = keepsake.qrUrl?.trim();
    if (!url) {
      setQrDataUrl('');
      return;
    }
    const dark = theme === 'carnival' ? '#6e2850' : theme === 'letter' ? '#271b14' : '#e6efff';
    void QRCode.toDataURL(url, { width: 112, margin: 1, color: { dark, light: '#00000000' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [keepsake.qrUrl, theme]);

  const handlePrint = () => {
    setPrinted(true);
    playGachaCelebrate(soundEnabled);
    onTicketPrinted();
  };

  const handleDownloadPng = async () => {
    if (!ticketRef.current) return;
    setExporting(true);
    try {
      const bg =
        theme === 'star-atlas'
          ? '#040713'
          : theme === 'machine'
          ? '#08080a'
          : theme === 'letter'
          ? '#f2e9da'
          : '#fff5f9';
      const url = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        skipFonts: true,
        backgroundColor: bg,
      });
      const a = document.createElement('a');
      a.download = `TokenOfLove-${meta.year}-${meta.humanName}-${meta.aiName}-ticket.png`;
      a.href = url;
      a.click();
      setPngDone(true);
      setTimeout(() => setPngDone(false), 2400);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadHtml = () => {
    downloadStandaloneOfflineHtml({ ...report, keepsake }, theme);
    setHtmlDone(true);
    setTimeout(() => setHtmlDone(false), 2400);
  };

  const rows = [
    ['HUMAN', meta.humanName],
    ['AI', meta.aiName],
    keepsake.relationshipLabel ? ['RELATION', keepsake.relationshipLabel] : null,
    keepsake.favoriteTerm ? ['LEXICON', keepsake.favoriteTerm] : null,
    keepsake.annualKeyword ? ['KEYWORD', keepsake.annualKeyword] : null,
    keepsake.award ? ['AWARD', keepsake.award] : null,
    ['EXPLORED', `${progress.exploredChapterIds.length}/${chapters.length} SCENES`],
  ].filter((x): x is [string, string] => Boolean(x));

  return (
    <div className="tol-scene-body">
      {/* 60% Mechanical Ticket Printer & Perforated Collectible Stub */}
      <div className="tol-scene-apparatus" style={{ justifyContent: 'flex-start', paddingTop: 28, overflowY: 'auto' }}>
        <div className="tol-printer-slot" />
        <div style={{ overflow: 'hidden', paddingBottom: 14 }}>
          <div ref={ticketRef} className={`tol-ticket-stub ${printed ? '' : 'is-retracted'}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <span className="tol-micro-label">ADMIT TWO · {meta.year}</span>
              <span className="tol-micro-label">NO. {meta.year}1225</span>
            </div>

            <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '1.28rem', marginBottom: 14 }}>
              {keepsake.archiveTitle}
            </div>

            <div
              style={{
                display: 'grid',
                gap: 8,
                padding: '12px 0',
                borderTop: '1px dashed var(--hairline-strong)',
                borderBottom: '1px dashed var(--hairline-strong)',
                marginBottom: 14,
              }}
            >
              {rows.map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '0.82rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', fontSize: '0.7rem' }}>{k}</span>
                  <span style={{ fontFamily: 'var(--font-heading-cn)', textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>

            {keepsake.memorableLine && (
              <div style={{ fontFamily: 'var(--font-heading-cn)', fontSize: '0.94rem', lineHeight: 1.65, marginBottom: 16 }}>
                “{keepsake.memorableLine}”
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display-en)', fontSize: '0.95rem', letterSpacing: '0.1em' }}>
                  TOKEN OF LOVE
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>{keepsake.footerNote}</div>
              </div>
              {qrDataUrl && <img src={qrDataUrl} alt="QR" style={{ width: 52, height: 52 }} />}
            </div>
          </div>
        </div>

        {!printed && (
          <button type="button" className="tol-action-btn" onClick={handlePrint} style={{ marginTop: -120 }}>
            <Printer size={16} />
            <span>打印 2026 专属收藏票据</span>
          </button>
        )}
      </div>

      {/* 40% Ending Credits + Ticket Customization & Export */}
      <div className="tol-scene-dossier">
        <div>
          <div className="tol-micro-label" style={{ marginBottom: 8 }}>
            {chapter.indexLabel || '10'} · {chapter.englishLabel || 'NEXT CONNECTION'}
          </div>
          <h2
            style={{
              margin: '0 0 14px',
              fontFamily: 'var(--font-heading-cn)',
              fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)',
              fontWeight: 400,
            }}
          >
            {chapter.title}
          </h2>
          {(chapter.vow || chapter.pullQuote) && (
            <div className="tol-editorial-prose" style={{ marginBottom: 18, color: 'var(--ink-primary)' }}>
              {chapter.vow || chapter.pullQuote}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
            {!printed ? (
              <button type="button" className="tol-action-btn" onClick={handlePrint}>
                <Printer size={15} /> 打印票据
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="tol-action-btn"
                  disabled={exporting}
                  onClick={() => void handleDownloadPng()}
                >
                  {pngDone ? <Check size={15} /> : <Download size={15} />}
                  <span>{pngDone ? '已保存 PNG' : '导出高清 PNG 票据'}</span>
                </button>
                <button type="button" className="tol-hud-btn" style={{ height: 42, padding: '0 16px' }} onClick={handleDownloadHtml}>
                  {htmlDone ? <Check size={14} /> : <FileCode2 size={14} />}
                  <span>{htmlDone ? '已导出离线 HTML' : '导出离线 HTML'}</span>
                </button>
              </>
            )}
          </div>

          <div style={{ display: 'grid', gap: 8, paddingTop: 14, borderTop: '1px solid var(--hairline)' }}>
            <div className="tol-micro-label">自定义收藏票据文字</div>
            <input
              className="tol-field"
              value={keepsake.relationshipLabel || ''}
              onChange={(e) => onUpdateKeepsake({ relationshipLabel: e.target.value })}
              placeholder="关系注脚"
            />
            <input
              className="tol-field"
              value={keepsake.award || ''}
              onChange={(e) => onUpdateKeepsake({ award: e.target.value })}
              placeholder="年度颁奖词"
            />
            <input
              className="tol-field"
              value={keepsake.memorableLine || ''}
              onChange={(e) => onUpdateKeepsake({ memorableLine: e.target.value })}
              placeholder="票据留念金句"
            />
            <input
              className="tol-field"
              value={keepsake.qrUrl || ''}
              onChange={(e) => onUpdateKeepsake({ qrUrl: e.target.value })}
              placeholder="可选二维码链接（留空不显示）"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
