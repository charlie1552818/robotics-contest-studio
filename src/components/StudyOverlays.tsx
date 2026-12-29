import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Flame,
  Keyboard,
  Layers,
  Search,
  X,
} from 'lucide-react';
import type { MockPaper } from '../types';
import type { CramCategoryId } from '../data/examCramData';
import type { StudyCardSummary, StudyProblemSummary } from '../data/studyIndex.generated';
import { expandSearchQuery, scoreSmartText } from '../utils/smartSearch';
import { stripMarkdownPlain } from '../utils/markdownPlain';

const STATIC_PAPER_SHORTCUTS: Array<{ id: number; title: string }> = [
  { id: 1, title: '★ 核心单选卷一 · 广工白名单定级、2027 报名时间轴与选赛决策（30 题）' },
  { id: 2, title: '★ 核心单选卷二 · 嵌入式底层、CAN 电机驱动、传感器与硬件 PCB（30 题）' },
  { id: 3, title: '★ 核心单选卷三 · 运动学、串级 PID、卡尔曼滤波与轨迹跟踪（30 题）' },
  { id: 4, title: '★ 核心单选卷四 · ROS2、TF2、Nav2 导航、视觉 PnP 与具身仿真（30 题）' },
  { id: 5, title: '★ 核心单选卷五 · CADC 空天、FSAC 无人车、海洋水下与哈工大王牌赛（30 题）' },
  { id: 6, title: '★ 核心单选卷六 · 团队分工、预算管控、现场应急与全年实战策略（30 题）' },
  { id: 11, title: '实战卷 05 · 全国大学生智能汽车竞赛第 22 届备赛与方案卷（5 题）' },
  { id: 14, title: '实战卷 08 · 中国高校智能机器人创意大赛第 10 届 ROS/足式卷（5 题）' },
  { id: 15, title: '实战卷 09 · 全国大学生电子设计竞赛 2027 单年大年卷（5 题）' },
  { id: 19, title: '实战卷 13 · 中国国际飞行器设计挑战赛 CADC / CUADC 专题卷（5 题）' },
  { id: 20, title: '实战卷 14 · 中国大学生无人驾驶方程式 FSAC 1 月抢号专题卷（5 题）' },
  { id: 23, title: '实战卷 17 · 团中央+工信部全国大学生机器人科技创新交流营卷（5 题）' },
];

const STATIC_CRAM_SHORTCUTS: Array<{ cat: 'all' | CramCategoryId; title: string; meta: string; keywords: string }> = [
  { cat: 'all', title: '考前速背 · 2027 机器人竞赛必背总库（76 条）', meta: '报名截点 + 公式 + 排障 + 拿奖套路', keywords: '速背 报名 哈工大 cadc fsac 智能车 电赛' },
  { cat: 'instructor', title: '2026.12 当前尚未报名起步与白名单定级情报（10 条）', meta: '逐月顺序 · 哈工大重点 · 低回报排查', keywords: '白名单 报名 截点 哈工大 cadc fsac' },
  { cat: 'corollaries', title: '赛场排障与高频工程结论（8 条）', meta: 'PID 振荡 · 麦轮跑偏 · Nav2 · 水下密封', keywords: '排障 pid 麦轮 nav2 视觉 水下 密封' },
  { cat: 'playbooks', title: '四类无基础路线与一机多赛拿奖套路（6 套）', meta: '寒假启动 · 一车打三赛 · 冲哈工大保研', keywords: '套路 寒假 保研 哈工大 cadc 校队' },
];

type PaletteItem =
  | { kind: 'reader'; id: string; title: string; meta: string }
  | { kind: 'cram'; id: 'all' | CramCategoryId; title: string; meta: string }
  | { kind: 'card'; id: string; title: string; meta: string }
  | { kind: 'problem'; id: string; title: string; meta: string }
  | { kind: 'paper'; id: number; title: string; meta: string };

export function CommandPaletteModal({
  open,
  cards,
  problems,
  papers,
  onClose,
  onSelectCard,
  onSelectProblem,
  onSelectPaper,
  onSelectCram,
  onSearchReader,
}: {
  open: boolean;
  cards: StudyCardSummary[];
  problems: StudyProblemSummary[];
  papers?: MockPaper[];
  onClose: () => void;
  onSelectCard: (cardId: string) => void;
  onSelectProblem: (problemId: string) => void;
  onSelectPaper: (paperId: number) => void;
  onSelectCram?: (cat: 'all' | CramCategoryId) => void;
  onSearchReader: (query: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [exactOnly, setExactOnly] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveIdx(0);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 20);
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const expanded = useMemo(() => expandSearchQuery(query, { exactOnly }), [query, exactOnly]);

  const items = useMemo<PaletteItem[]>(() => {
    const out: PaletteItem[] = [];
    const q = query.trim();
    if (q) {
      out.push({
        kind: 'reader',
        id: q,
        title: `在全文检索中搜索「${q}」`,
        meta:
          expanded.expandedAliases.length > 0
            ? `已自动扩展：${expanded.expandedAliases.slice(0, 4).join(' / ')}`
            : '跨 47 节官方赛道指南、48 份 PLC/SCL 模板与 293 页内置官方 PDF',
      });
    }

    const paperList = papers && papers.length > 0 ? papers : STATIC_PAPER_SHORTCUTS;

    if (onSelectCram) {
      STATIC_CRAM_SHORTCUTS.map((scItem) => ({
        scItem,
        sc: q ? scoreSmartText(`${scItem.title} ${scItem.meta} ${scItem.keywords}`, expanded) : 1,
      }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, q ? 3 : 1)
        .forEach(({ scItem }) => {
          out.push({
            kind: 'cram',
            id: scItem.cat,
            title: scItem.title,
            meta: scItem.meta,
          });
        });
    }

    cards
      .map((c) => ({ c, sc: scoreSmartText(c.searchText, expanded) }))
      .filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, q ? 5 : 4)
      .forEach(({ c }) => {
        out.push({
          kind: 'card',
          id: c.id,
          title: stripMarkdownPlain(c.title),
          meta: `考点精读 · ${c.syllabusTag}`,
        });
      });

    problems
      .map((p) => ({ p, sc: scoreSmartText(p.searchText, expanded) }))
      .filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, q ? 5 : 4)
      .forEach(({ p }) => {
        out.push({
          kind: 'problem',
          id: p.id,
          title: stripMarkdownPlain(p.title),
          meta: `真题精讲 · ${p.sourceBadge} · ${p.typeLabel}`,
        });
      });

    paperList
      .map((p) => ({ p, sc: scoreSmartText(`${p.id} ${p.title}`, expanded) }))
      .filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, q ? 4 : 3)
      .forEach(({ p }) => {
        out.push({ kind: 'paper', id: p.id, title: p.title, meta: `在线刷题 · 套卷 ${p.id}` });
      });

    return out;
  }, [query, expanded, cards, problems, papers]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, exactOnly]);

  const runItem = (item: PaletteItem) => {
    if (item.kind === 'reader') onSearchReader(item.id);
    else if (item.kind === 'cram') onSelectCram?.(item.id);
    else if (item.kind === 'card') onSelectCard(item.id);
    else if (item.kind === 'problem') onSelectProblem(item.id);
    else onSelectPaper(item.id);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && items[activeIdx]) {
        e.preventDefault();
        runItem(items[activeIdx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, items, activeIdx, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全局快速检索与跳转"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="palette-modal">
        <div className="palette-modal__head">
          <Search size={17} className="search-field__icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="palette-modal__input"
            placeholder="搜考点、真题、套卷或术语（如 PLC、IOT2050、OEE、卷绕、三冲量、CMVM、GD32、Modbus）…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="icon-btn icon-btn--xs"
              aria-label="清空搜索"
              onClick={() => setQuery('')}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
          <button type="button" className="btn btn--ghost btn--xs" onClick={onClose}>
            ESC
          </button>
        </div>

        {expanded.availableAliases.length > 0 && (
          <div className="palette-modal__alias">
            <span>
              {exactOnly
                ? '已开启「仅搜原词」（未展开同义词）'
                : `智能扩展同义词：${expanded.expandedAliases.slice(0, 5).join(' · ')}`}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--xs"
              onClick={() => setExactOnly((v) => !v)}
            >
              {exactOnly ? '恢复同义词扩展' : '仅搜原词'}
            </button>
          </div>
        )}

        <div className="palette-modal__list" role="listbox" aria-label="快捷跳转结果">
          {items.length === 0 ? (
            <div className="combobox__empty">未找到匹配项，按 Enter 可尝试在全文检索中查找</div>
          ) : (
            items.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={active ? 'palette-item palette-item--active' : 'palette-item'}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => runItem(item)}
                >
                  <span className="palette-item__icon" aria-hidden="true">
                    {item.kind === 'reader' ? (
                      <Search size={15} />
                    ) : item.kind === 'cram' ? (
                      <Flame size={15} />
                    ) : item.kind === 'card' ? (
                      <BookOpen size={15} />
                    ) : item.kind === 'problem' ? (
                      <ClipboardCheck size={15} />
                    ) : (
                      <Layers size={15} />
                    )}
                  </span>
                  <span className="palette-item__body">
                    <span className="palette-item__title">{item.title}</span>
                    <span className="palette-item__meta">{stripMarkdownPlain(item.meta)}</span>
                  </span>
                  <ArrowRight size={14} className="palette-item__go" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        <footer className="palette-modal__foot">
          <span>↑ ↓ 选择 · Enter 跳转 · 支持工业缩写（PLC / TIA / IOT2050 / S120 / PCS7 / CMVM / GD32）</span>
        </footer>
      </div>
    </div>
  );
}

export function ShortcutsHelpModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const rows: Array<[string, string]> = [
    ['Ctrl / ⌘ + K', '打开全局快搜与直达面板（支持同义词与拼音首字母）'],
    ['?', '打开 / 关闭本快捷键速查弹窗'],
    ['A – D 或 1 – 4', '在线刷题视图中快速选择当前题选项'],
    ['左右方向键', '在线刷题切换上一题 / 下一题；文档预览弹窗内上下翻页'],
    ['Esc', '关闭当前弹窗、抽屉或退出全屏思维导图'],
    ['滚轮 / 双击 / 拖拽', '思维导图 60%–800% 原生矢量缩放、定点放大与平移'],
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="键盘快捷键速查"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="shortcuts-modal">
        <header className="shortcuts-modal__head">
          <div className="btn-group">
            <Keyboard size={17} aria-hidden="true" />
            <strong>键盘快捷键速查</strong>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label="关闭快捷键弹窗"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>
        <div className="shortcuts-modal__body">
          {rows.map(([keys, desc]) => (
            <div key={keys} className="shortcut-row">
              <kbd className="kbd-hint shortcut-row__key">{keys}</kbd>
              <span className="shortcut-row__desc">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
