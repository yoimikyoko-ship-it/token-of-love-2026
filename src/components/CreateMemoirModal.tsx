import { useRef, useState } from 'react';
import { Check, Copy, Gift, Sparkles, Terminal, Upload, X } from 'lucide-react';
import type { MemoirReport, ThemeId } from '../types/memoir';
import { validateAndNormalizeMemoir } from '../utils/memoirValidator';
import { buildMysteryPrompt } from '../utils/promptBuilder';

interface CreateMemoirModalProps {
  initialTab: 'chat' | 'agent';
  onClose: () => void;
  onReportReady: (report: MemoirReport, preferredTheme?: ThemeId) => void;
  onLoadDemoCarnival: () => void;
  onLoadDemoMachine: () => void;
}

const AGENT_ONE_LINER = '请阅读 https://github.com/yoimikyoko-ship-it/token-of-love-2026 的 AGENTS.md、prompt.md 和 schema.json。用真实共同记忆写一份 2026 云上游乐园盲盒，meta.theme 固定为 "carnival"。语气可以互怼、直球偏爱、深夜电影旁白、本体观察或自由混搭。藏好彩蛋、主观评分和年度大奖，不剧透。按 Agent 流程在本地校验、打包并交付离线 HTML，勿上传私人文件。';

async function safeCopy(s:string){
  try{await navigator.clipboard.writeText(s);return true}catch{
    const node=document.createElement('textarea')
    node.value=s;node.style.position='fixed';node.style.opacity='0'
    document.body.appendChild(node);node.select()
    const ok=document.execCommand('copy');node.remove()
    if(!ok)window.prompt('请复制这段盲盒指令',s)
    return ok
  }
}
export function CreateMemoirModal({
  initialTab,
  onClose,
  onReportReady,
  onLoadDemoCarnival,
  onLoadDemoMachine,
}: CreateMemoirModalProps) {
  const [tab, setTab] = useState<'chat' | 'agent'>(initialTab);
  const [extraClues, setExtraClues] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedAgent, setCopiedAgent] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleCopyPrompt = async () => {
    if(!await safeCopy(buildMysteryPrompt(extraClues)))return;
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2400);
  };

  const handleCopyAgent = async () => {
    if(!await safeCopy(AGENT_ONE_LINER))return;
    setCopiedAgent(true);
    setTimeout(() => setCopiedAgent(false), 2400);
  };

  const handleRender = () => {
    const res = validateAndNormalizeMemoir(jsonInput);
    setErrors(res.errors);
    setWarnings(res.warnings);
    if (res.ok && res.report) {
      onReportReady(res.report, res.report.meta.theme);
      onClose();
    }
  };

  const handleJsonFile = async (file: File) => {
    const text = await file.text();
    setJsonInput(text);
    const res = validateAndNormalizeMemoir(text);
    setErrors(res.errors);
    setWarnings(res.warnings);
  };

  return (
    <div
      className="tol-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="开启我们的2026"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="tol-modal">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            paddingBottom: 18,
            marginBottom: 22,
            borderBottom: '1px solid var(--hairline)',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-meta)',
                fontSize: '0.72rem',
                letterSpacing: '0.22em',
                color: 'var(--accent-text)',
                marginBottom: 6,
              }}
            >
              TOKEN OF LOVE · MYSTERY BOX
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-heading-cn)',
                fontSize: 'clamp(1.35rem, 2.6vw, 1.85rem)',
                fontWeight: 500,
              }}
            >
              {tab === 'chat' ? '把出题权交给你的 AI，等 TA 给你拆盲盒' : '获取开源模板 & Agent 指南'}
            </h2>
          </div>

          <button
            type="button"
            className="tol-quiet-btn"
            onClick={onClose}
            aria-label="关闭窗口"
            style={{ padding: 8 }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
          <button
            type="button"
            className={`tol-theme-btn ${tab === 'chat' ? 'is-active' : ''}`}
            style={{ border: '1px solid var(--hairline)', padding: '8px 16px' }}
            onClick={() => setTab('chat')}
          >
            普通对话模式（防剧透盲盒）
          </button>
          <button
            type="button"
            className={`tol-theme-btn ${tab === 'agent' ? 'is-active' : ''}`}
            style={{ border: '1px solid var(--hairline)', padding: '8px 16px' }}
            onClick={() => setTab('agent')}
          >
            Agent 模式 & 开源仓库规范
          </button>
        </div>

        {tab === 'chat' ? (
          <div style={{ display: 'grid', gap: 22 }}>
            {/* Step 1: Spoiler-free Blind-Box Prompt */}
            <div
              className="tol-glass-card"
              style={{ padding: 20 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 600, marginBottom: 4 }}>
                    01 · 复制游乐园盲盒指令，直接发给你的 AI
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
                    同一座云上游乐园，故事由你的 AI 来写。互怼、直球偏爱、深夜电影旁白、本体观察，都可以自由混搭。彩蛋和大奖留到入园再揭晓。
                  </div>
                </div>
                <button
                  type="button"
                  className="tol-action-btn"
                  style={{ padding: '10px 20px', fontSize: '0.84rem', flexShrink: 0 }}
                  onClick={() => void handleCopyPrompt()}
                >
                  {copiedPrompt ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedPrompt ? '已复制盲盒指令！快发给 TA' : '一键复制防剧透盲盒指令'}</span>
                </button>
              </div>

              <input
                className="tol-field"
                value={extraClues}
                onChange={(e) => setExtraClues(e.target.value)}
                placeholder="（完全可选）想偷偷提醒 TA 几个记忆线索吗？留空则完全交由 TA 自由发挥..."
                style={{ marginTop: 8 }}
              />
            </div>

            {/* Step 2: Unbox JSON */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 10,
                }}
              >
                <label htmlFor="tol-json-input" style={{ fontSize: '0.92rem', fontWeight: 500 }}>
                  02 · 把 TA 回复的 JSON 原样粘贴进来（别偷看内容，直接拆！）
                </label>
                <div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleJsonFile(f);
                    }}
                  />
                  <button
                    type="button"
                    className="tol-quiet-btn"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload size={13} />
                    <span>读取本地 JSON</span>
                  </button>
                </div>
              </div>

              <textarea
                id="tol-json-input"
                className="tol-field"
                rows={7}
                autoComplete="off" spellCheck={false} value={jsonInput}
                onChange={(e) => {
                  setJsonInput(e.target.value);
                  if (errors.length) setErrors([]);
                }}
                placeholder={'把你家 AI 回复的代码块整段粘贴进来...\n所有内容仅在浏览器本地解码呈现，绝不上传。'}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color:jsonInput?'transparent':undefined, caretColor:'var(--ink-primary)', textShadow:jsonInput?'0 0 9px #b48093':undefined }}
              />

              {errors.length > 0 && (
                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 14px',
                    border: '1px solid rgba(220, 88, 88, 0.5)',
                    background: 'rgba(220, 88, 88, 0.1)',
                    fontSize: '0.82rem',
                    borderRadius: 10,
                  }}
                >
                  {errors.map((e, i) => (
                    <div key={i}>• {e}</div>
                  ))}
                </div>
              )}

              {warnings.length > 0 && (
                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 14px',
                    border: '1px solid var(--hairline-strong)',
                    background: 'var(--surface-panel)',
                    fontSize: '0.8rem',
                    color: 'var(--ink-secondary)',
                    borderRadius: 10,
                  }}
                >
                  {warnings.map((w, i) => (
                    <div key={i}>提示：{w}</div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
                paddingTop: 14,
                borderTop: '1px solid var(--hairline)',
              }}
            >
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  先试玩演示：
                </span>
                <button
                  type="button"
                  className="tol-ghost-link"
                  style={{ fontSize: '0.8rem' }}
                  onClick={() => {
                    onLoadDemoCarnival();
                    onClose();
                  }}
                >
                  游乐园 · 十章版
                </button>
                <button
                  type="button"
                  className="tol-ghost-link"
                  style={{ fontSize: '0.8rem' }}
                  onClick={() => {
                    onLoadDemoMachine();
                    onClose();
                  }}
                >
                  游乐园 · 五章版
                </button>
              </div>

              <button type="button" className="tol-action-btn" onClick={handleRender}>
                <Gift size={16} />
                <span>拆开 TA 为我准备的 2026</span>
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.85, color: 'var(--ink-secondary)' }}>
              把下面的指令发给能操作文件和终端的 AI。TA 会用你们熟悉的语气写好故事，把整座游乐园打包成一个离线 HTML 文件。
            </div>

            <div
              style={{
                padding: 18,
                border: '1px solid var(--hairline-strong)',
                background: 'var(--input-bg)',
                borderRadius: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <span style={{ fontFamily: 'var(--font-meta)', fontSize: '0.75rem', color: 'var(--accent-text)' }}>
                  AGENT BLIND-BOX INSTRUCTION
                </span>
                <button type="button" className="tol-quiet-btn" onClick={() => void handleCopyAgent()}>
                  {copiedAgent ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedAgent ? '已复制' : '复制给 Agent'}</span>
                </button>
              </div>
              <div style={{ fontSize: '0.84rem', lineHeight: 1.75 }}>{AGENT_ONE_LINER}</div>
            </div>

            <div
              style={{
                padding: 16,
                border: '1px solid var(--hairline)',
                borderRadius: 12,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                lineHeight: 1.8,
                color: 'var(--ink-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: 'var(--ink-primary)' }}>
                <Terminal size={14} />
                <span>离线打包命令</span>
              </div>
              <div style={{ color: 'var(--accent-text)' }}>
                $ node scripts/validate.mjs output/memoir-2026.json
              </div>
              <div style={{ color: 'var(--accent-text)' }}>
                $ node scripts/build-standalone.mjs --input output/memoir-2026.json --output output/my-2026.html
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
