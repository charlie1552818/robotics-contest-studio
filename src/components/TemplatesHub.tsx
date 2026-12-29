import { useMemo, useState } from 'react';
import { Check, Code2, Copy, ExternalLink, FileText, Globe, Search } from 'lucide-react';
import { ALGO_TEMPLATES, type AlgoTemplateItem } from '../data/templatesData';
import { COMBO_ROADMAPS, ROBOTICS_CONTESTS_CATALOG } from '../data/roboticsContestsData';
import type { ContextDrawerTarget } from '../types';

type PdfOpenTarget = Extract<ContextDrawerTarget, { kind: 'pdf' }>;

interface Props {
  onOpenPdf: (target: PdfOpenTarget) => void;
}

export function TemplatesHub({ onOpenPdf }: Props) {
  const [subTab, setSubTab] = useState<'templates' | 'sheets'>('templates');
  const [selectedCat, setSelectedCat] = useState<string>('全部');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(ALGO_TEMPLATES[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of ALGO_TEMPLATES) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return [['全部', ALGO_TEMPLATES.length] as const, ...Array.from(counts.entries())];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALGO_TEMPLATES.filter((t) => {
      if (selectedCat !== '全部' && t.category !== selectedCat) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.fileName.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q)
      );
    });
  }, [selectedCat, query]);

  const activeTemplate: AlgoTemplateItem | undefined = useMemo(() => {
    return filtered.find((t) => t.id === activeId) ?? filtered[0];
  }, [filtered, activeId]);

  const handleCopy = async (item: AlgoTemplateItem) => {
    try {
      await navigator.clipboard.writeText(item.code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = item.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="workspace-page">
      <section className="surface-card" style={{ padding: '1.15rem 1.35rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
          <div>
            <h1 style={{ margin: '0 0 0.3rem', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Code2 size={18} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
              <span>机器人全栈工程代码模板与 18 项官方报名入口</span>
            </h1>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-2)' }}>
              完整收录 {ALGO_TEMPLATES.length} 份 STM32、CAN、PID、ROS2、OpenCV、CADC 气动、水下 ROV 与 MuJoCo 具身工程代码模板，以及全部 18 项机器人竞赛官网直链与四套一机多赛路线。
            </p>
          </div>
          <div className="btn-group">
            <button
              type="button"
              className={`btn btn--sm ${subTab === 'templates' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setSubTab('templates')}
            >
              <span>工程代码模板 {ALGO_TEMPLATES.length}</span>
            </button>
            <button
              type="button"
              className={`btn btn--sm ${subTab === 'sheets' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setSubTab('sheets')}
            >
              <Globe size={14} aria-hidden="true" />
              <span>全 18 项官网与路线导航</span>
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() =>
                onOpenPdf({
                  kind: 'pdf',
                  pdfUrl: 'materials/pdfs/gdut-competition-whitelist-2025.pdf',
                  title: '《广东工业大学大学生竞赛级别细则》2025 修订版',
                  subtitle: 'gdut-competition-whitelist-2025.pdf · 32 页',
                  pageNum: 5,
                  totalPages: 32,
                  docKey: 'mat-gdut-wl',
                })
              }
            >
              <FileText size={14} aria-hidden="true" />
              <span>预览广工白名单 PDF</span>
            </button>
          </div>
        </div>
      </section>

      {subTab === 'templates' ? (
        <div className="templates-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)', gap: '1rem', alignItems: 'start' }}>
          <aside className="surface-card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label className="siemens-catalog-search" style={{ maxWidth: 'none', minWidth: 0 }}>
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜模板名、文件名或代码关键词…"
              />
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {categories.map(([cat, cnt]) => (
                <button
                  key={cat}
                  type="button"
                  className={selectedCat === cat ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                  onClick={() => setSelectedCat(cat)}
                >
                  <span>{cat}</span>
                  <span className="chip__count num">{cnt}</span>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '62vh', overflowY: 'auto' }}>
              {filtered.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className="surface-card"
                  style={{
                    textAlign: 'left',
                    padding: '0.6rem 0.75rem',
                    cursor: 'pointer',
                    borderColor: activeTemplate?.id === t.id ? 'var(--color-accent)' : undefined,
                    background: activeTemplate?.id === t.id ? 'var(--color-surface-2)' : undefined,
                  }}
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-text)' }}>{t.title}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--color-text-3)', marginTop: '0.2rem' }}>
                    {t.category} · <code className="inline-code">{t.fileName}</code>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <section className="surface-card" style={{ padding: '1.1rem 1.25rem' }}>
            {activeTemplate ? (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem' }}>
                  <div>
                    <span className="badge badge--accent">{activeTemplate.category}</span>
                    <h2 style={{ margin: '0.35rem 0 0.25rem', fontSize: '1.12rem' }}>{activeTemplate.title}</h2>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-text-2)' }}>{activeTemplate.summary}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => handleCopy(activeTemplate)}
                  >
                    {copiedId === activeTemplate.id ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    <span>{copiedId === activeTemplate.id ? '已复制模板代码' : `复制 ${activeTemplate.fileName}`}</span>
                  </button>
                </div>
                <pre style={{ margin: 0, padding: '1rem', borderRadius: '8px', overflowX: 'auto', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', fontSize: '0.82rem', lineHeight: 1.58 }}>
                  <code>{activeTemplate.code}</code>
                </pre>
              </>
            ) : (
              <p style={{ color: 'var(--color-text-3)' }}>未找到匹配的代码模板，请清空搜索词重试。</p>
            )}
          </section>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <section className="surface-card" style={{ padding: '1.1rem 1.25rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>全部 18 项竞赛官方报名网站与 2027 窗口速查</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>编号与赛事</th>
                    <th>定级</th>
                    <th>2027 报名时间</th>
                    <th>官方直达链接</th>
                  </tr>
                </thead>
                <tbody>
                  {ROBOTICS_CONTESTS_CATALOG.map((c) => (
                    <tr key={c.chapterId}>
                      <td><strong>#{c.num} {c.shortName}</strong></td>
                      <td>{c.whitelistBadge}</td>
                      <td>{c.regWindow}</td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {c.officialLinks.map((lk, idx) => (
                            <a
                              key={idx}
                              href={lk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="siemens-link-pill"
                            >
                              <span>{lk.label}</span>
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="surface-card" style={{ padding: '1.1rem 1.25rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>四套 2027 一机多赛组合路线汇总</h2>
            <div className="robo-combo-grid">
              {COMBO_ROADMAPS.map((rm) => (
                <article key={rm.id} className="robo-combo-card">
                  <strong>{rm.title}</strong>
                  <span className="badge badge--success">{rm.effort}</span>
                  <p className="robo-combo-card__who">{rm.targetUser}</p>
                  <p className="robo-combo-card__strat">{rm.strategy}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
