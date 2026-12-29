import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  FileArchive,
  FileText,
  Flame,
  Layers,
  Network,
  Play,
  Printer,
  Search,
  ShieldAlert,
  Sigma,
  Star,
  Target,
  Trash2,
  Zap,
} from 'lucide-react';
import type {
  Chapter,
  ContextDrawerTarget,
  MaterialsManifest,
  MockPracticeState,
  UserAnnotationState,
} from '../types';
import type { StudyCardSummary, StudyProblemSummary } from '../data/studyIndex.generated';
import { MIND_MAP_HOTSPOTS } from '../data/mindMapLinks.generated';
import type { CramCategoryId } from '../data/examCramData';
import type { MindMapHotspot } from '../data/mindMapLinks.generated';
import type { FormulasSubTab } from './FormulasTopicsHub';
import {
  RENDERED_CHAPTER_BLUEPRINTS,
  RENDERED_SORT_COMPARE_ROWS,
  RENDERED_STRUCTURE_COMPARE_ROWS,
} from '../data/blueprintHtml.generated';
import {
  CHRONOLOGICAL_TIMELINE_2027,
  COMBO_ROADMAPS,
  HIT_FOCUS_SUMMARY,
  ROBOTICS_CONTESTS_CATALOG,
  SKIP_OR_LOW_PRIORITY_LIST,
} from '../data/roboticsContestsData';
import { formatRelativeTime } from '../utils/resumeStore';
import type { ResumeState } from '../utils/resumeStore';
import { stripMarkdownPlain } from '../utils/markdownPlain';
import { InteractiveMindMapStage } from './InteractiveMindMapStage';
import { ScrollStrip, UsageTipPopover } from './UiPrimitives';

type PdfOpenTarget = Extract<ContextDrawerTarget, { kind: 'pdf' }>;
type ContestFilterId =
  | 'all'
  | 'open_now'
  | 'spring_wave'
  | 'hit_focus'
  | 'aero_marine'
  | 'whitelist'
  | 'off_whitelist';

interface MindMapItem {
  id: string;
  label: string;
  file: string;
  chapterId: string;
  caption: string;
}

const MIND_MAPS: MindMapItem[] = [
  { id: 'overview', label: '2027 全景总纲', file: 'overview-mindmap.svg', chapterId: 'all', caption: '2026.12 当前尚未报名起步至 2027 全年 18 项高含金量机器人与空天海陆无人系统竞赛全景导图' },
  { id: 'ch1', label: '1 · ROBOCON', file: 'ch1-mindmap.svg', chapterId: 'ch1', caption: '第 26 届 ROBOCON 2027：女娲补天、沙排之王、足式挑战赛与哈工大 I-Hiter 王牌体系' },
  { id: 'ch2', label: '2 · RoboMaster', file: 'ch2-mindmap.svg', chapterId: 'ch2', caption: 'RoboMaster 机甲大师：2027 RMUA 自主赛、春季校队补录与秋季 2028 赛季建队路线' },
  { id: 'ch3', label: '3 · RoboCup', file: 'ch3-mindmap.svg', chapterId: 'ch3', caption: '中国机器人大赛暨 RoboCup 中国赛：春季 5 月 RoboCup 与秋季 10 月全国专项双阶段' },
  { id: 'ch4', label: '4 · ICRA/物理AI', file: 'ch4-mindmap.svg', chapterId: 'ch4', caption: 'ICRA 2027 首尔 / IROS 2027 国际顶会挑战赛与宇树世界物理 AI 具身智能八大赛道' },
  { id: 'ch5', label: '5 · 智能汽车', file: 'ch5-mindmap.svg', chapterId: 'ch5', caption: '第 22 届全国大学生智能汽车竞赛：当前寒假预报名、13 竞速组与室外 ROS 无人车' },
  { id: 'ch6', label: '6 · 工创大年', file: 'ch6-mindmap.svg', chapterId: 'ch6', caption: '第 10 届工创大赛 2027 单年国赛大年：智能物流搬运机器人、视觉抓取与一车多赛' },
  { id: 'ch7', label: '7 · 嵌入式芯片', file: 'ch7-mindmap.svg', chapterId: 'ch7', caption: '全国大学生嵌入式芯片与系统设计竞赛：2 月底开报领板、地瓜 RDK 具身与 STM32 控制' },
  { id: 'ch8', label: '8 · 机器人创意赛', file: 'ch8-mindmap.svg', chapterId: 'ch8', caption: '第 10 届高校智能机器人创意大赛：3.1–4.1 明确网报，设 ROS 专项、足式与具身竞技' },
  { id: 'ch9', label: '9 · 全国电赛', file: 'ch9-mindmap.svg', chapterId: 'ch9', caption: '2027 全国电赛单年国赛大年：激光云台、自主小车、无人机控制题与四天三夜铁三角' },
  { id: 'ch10', label: '10 · CRAIC', file: 'ch10-mindmap.svg', chapterId: 'ch10', caption: '第 29 届中国机器人及人工智能大赛：3.1 开报、自动驾驶仿真、人形挑战与实体创新' },
  { id: 'ch11', label: '11 · 睿抗 RAICOM', file: 'ch11-mindmap.svg', chapterId: 'ch11', caption: '睿抗机器人开发者大赛：首选 CAIR 工程竞技与 CAIP 信息技术开发，避开纯文创项' },
  { id: 'ch12', label: '12 · 白名单联动', file: 'ch12-mindmap.svg', chapterId: 'ch12', caption: '广工白名单一级联动四赛：RoboTac 对抗、光电激光小车、西门子杯协作臂与 AI 算法' },
  { id: 'ch13', label: '13 · CADC 飞行器', file: 'ch13-mindmap.svg', chapterId: 'ch13', caption: '中国国际飞行器设计挑战赛 CADC / CUADC：气动复材、空投搜救、撞网回收与航协会员' },
  { id: 'ch14', label: '14 · 无人方程式', file: 'ch14-mindmap.svg', chapterId: 'ch14', caption: '中国大学生无人驾驶方程式 FSAC：白名单 #82 一级、1 月上旬抢车号、SLAM 与高速 MPC' },
  { id: 'ch15', label: '15 · IARC/火星车', file: 'ch15-mindmap.svg', chapterId: 'ch15', caption: '国际空中机器人 IARC 无 GPS 自主飞行与国际大学生火星车 URC 2028 赛季筹备' },
  { id: 'ch16', label: '16 · 海洋与水下', file: 'ch16-mindmap.svg', chapterId: 'ch16', caption: '全国海洋航行器与 CIOURC 水下机器人：USV/ROV/AUV 耐压密封与六自由度推力分配' },
  { id: 'ch17', label: '17 · 团中央交流营', file: 'ch17-mindmap.svg', chapterId: 'ch17', caption: '团中央与工信部全国大学生机器人科技创新交流营：5–7 月校推、11–12 月压轴收官' },
  { id: 'ch18', label: '18 · WRC 与排查', file: 'ch18-mindmap.svg', chapterId: 'ch18', caption: 'WRC 共融与脑控 BCI、第三届世界人形机器人运动会、工程机器人赛与低回报排查' },
];

interface KnowledgeFrameworkProps {
  chapters: Chapter[];
  cardIndex: StudyCardSummary[];
  problemIndex: StudyProblemSummary[];
  userState: UserAnnotationState;
  mockPractice: MockPracticeState;
  resumeState: ResumeState;
  dueSrsCount: number;
  manifest: MaterialsManifest | null;
  initialMindMapId?: string;
  mindMapReturnNonce?: number;
  onClearResume: () => void;
  onExportNotesMd: () => void;
  onSwitchView: (
    view: 'framework' | 'knowledge' | 'formulas' | 'cram' | 'problems' | 'mockbank' | 'reader',
  ) => void;
  onOpenFormulasView: (sub: FormulasSubTab, topicId?: string) => void;
  onOpenCramView: (cat?: 'all' | CramCategoryId) => void;
  cramMemorizedCount: number;
  cramTotalCount: number;
  onLaunchTreeGraph65: () => void;
  onJumpToCard: (cardId: string) => void;
  onJumpToProblem: (problemId: string) => void;
  onJumpToChapterCards: (chapterId: string) => void;
  onJumpToChapterProblems: (chapterId: string) => void;
  onJumpToChapterQuiz: (chapterId: string) => void;
  onJumpToPaper: (paperId: number, questionIdx?: number) => void;
  onJumpToSrsReview: () => void;
  onJumpToReaderDoc: (docFile: string, isPpt: boolean) => void;
  onJumpToMaterials: () => void;
  onJumpToTeacherPicked: () => void;
  onSelectMindMapNode: (hotspot: MindMapHotspot) => void;
  onOpenPptRef: (docFile: string, slideNum: number) => void;
  onOpenPdf: (target: PdfOpenTarget) => void;
}

export function KnowledgeFramework({
  chapters,
  cardIndex,
  problemIndex,
  userState,
  mockPractice,
  resumeState,
  dueSrsCount,
  manifest,
  initialMindMapId,
  mindMapReturnNonce,
  onClearResume,
  onExportNotesMd,
  onSwitchView,
  onOpenFormulasView,
  onOpenCramView,
  cramMemorizedCount,
  cramTotalCount,
  onLaunchTreeGraph65,
  onJumpToCard,
  onJumpToProblem,
  onJumpToChapterCards,
  onJumpToChapterProblems,
  onJumpToChapterQuiz,
  onJumpToPaper,
  onJumpToSrsReview,
  onJumpToReaderDoc,
  onJumpToMaterials,
  onJumpToTeacherPicked,
  onSelectMindMapNode,
  onOpenPdf,
}: KnowledgeFrameworkProps) {
  const [activeMapId, setActiveMapId] = useState<string>(() => initialMindMapId || 'overview');
  const [showCollectionDetails, setShowCollectionDetails] = useState(false);
  const [contestFilter, setContestFilter] = useState<ContestFilterId>('all');
  const [sortByChrono, setSortByChrono] = useState<boolean>(true);
  const [contestSearch, setContestSearch] = useState('');
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    if (!mindMapReturnNonce) return;
    if (initialMindMapId) setActiveMapId(initialMindMapId);
    window.setTimeout(() => {
      document.getElementById('mindmap-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [initialMindMapId, mindMapReturnNonce]);

  const activeMap = MIND_MAPS.find((m) => m.id === activeMapId) ?? MIND_MAPS[0];
  const activeHotspots = useMemo(() => {
    const key = activeMap.file.replace('-mindmap.svg', '');
    return MIND_MAP_HOTSPOTS[key] ?? [];
  }, [activeMap.file]);
  const totalBookHighlights = useMemo(
    () => cardIndex.reduce((acc, c) => acc + c.anchorCount, 0),
    [cardIndex],
  );

  const filterCounts = useMemo(() => ({
    all: ROBOTICS_CONTESTS_CATALOG.length,
    open_now: ROBOTICS_CONTESTS_CATALOG.filter((c) => c.regStatus202612 === 'open_now').length,
    spring_wave: ROBOTICS_CONTESTS_CATALOG.filter((c) => c.regStatus202612 === 'spring_wave').length,
    hit_focus: ROBOTICS_CONTESTS_CATALOG.filter((c) => c.isHitFocus).length,
    aero_marine: ROBOTICS_CONTESTS_CATALOG.filter((c) => c.group === 'aero_marine').length,
    whitelist: ROBOTICS_CONTESTS_CATALOG.filter((c) => c.isInWhitelist).length,
    off_whitelist: ROBOTICS_CONTESTS_CATALOG.filter((c) => !c.isInWhitelist).length,
  }), []);

  const filteredContests = useMemo(() => {
    const q = contestSearch.trim().toLowerCase();
    const list = ROBOTICS_CONTESTS_CATALOG.filter((c) => {
      if (contestFilter === 'open_now' && c.regStatus202612 !== 'open_now') return false;
      if (contestFilter === 'spring_wave' && c.regStatus202612 !== 'spring_wave') return false;
      if (contestFilter === 'hit_focus' && !c.isHitFocus) return false;
      if (contestFilter === 'aero_marine' && c.group !== 'aero_marine') return false;
      if (contestFilter === 'whitelist' && !c.isInWhitelist) return false;
      if (contestFilter === 'off_whitelist' && c.isInWhitelist) return false;
      if (!q) return true;
      const hay = [
        c.name,
        c.shortName,
        c.englishTag,
        c.whitelistBadge,
        c.hitNote,
        c.regWindow,
        c.intro,
        c.reuseCombo,
        ...c.tracks.map((t) => `${t.name} ${t.focus}`),
        ...c.prepItems,
        Object.values(c.skillRequirements).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    if (sortByChrono) {
      return [...list].sort((a, b) => a.regStartSort - b.regStartSort || a.num - b.num);
    }
    return list;
  }, [contestFilter, contestSearch, sortByChrono]);

  const chapterStats = useMemo(() => {
    const map: Record<string, { cards: number; problems: number }> = {};
    chapters.forEach((ch) => {
      map[ch.id] = {
        cards: cardIndex.filter((c) => c.chapterId === ch.id).length,
        problems: problemIndex.filter((p) => p.chapterId === ch.id).length,
      };
    });
    return map;
  }, [chapters, cardIndex, problemIndex]);

  const chapterMasteryRows = useMemo(() => {
    const subs = mockPractice.paperSubmissions;
    const latestQuizAcc = subs.length > 0 ? subs[0].accuracyPct : null;
    const rows = chapters.map((ch) => {
      const chCards = cardIndex.filter((c) => c.chapterId === ch.id);
      let anchorsTotal = 0;
      let anchorsDone = 0;
      for (const c of chCards) {
        anchorsTotal += c.anchorCount;
        for (let idx = 0; idx < c.anchorCount; idx += 1) {
          if (userState.checkedIds[`${c.id}-a-${idx}`]) anchorsDone += 1;
        }
      }
      const cardPct = anchorsTotal > 0 ? Math.round((anchorsDone / anchorsTotal) * 100) : 0;
      const chProbs = problemIndex.filter((p) => p.chapterId === ch.id);
      const probsDone = chProbs.filter((p) => Boolean(userState.solvedProblems[p.id])).length;
      const probPct = chProbs.length > 0 ? Math.round((probsDone / chProbs.length) * 100) : null;
      const chTitleShort = ch.title.slice(0, 3);
      const chSubs = subs.filter(
        (s) => s.paperTitle?.includes(chTitleShort) || s.paperTitle?.toLowerCase().includes(ch.id),
      );
      const quizPct =
        chSubs.length > 0
          ? Math.round(chSubs.reduce((sum, s) => sum + s.accuracyPct, 0) / chSubs.length)
          : null;
      const parts = [cardPct];
      if (probPct !== null) parts.push(probPct);
      if (quizPct !== null) parts.push(quizPct);
      const overallPct = Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
      const started = anchorsDone > 0 || probsDone > 0 || quizPct !== null;

      let weakestKind: 'cards' | 'problems' | 'quiz' = 'cards';
      let weakestLabel = '精读赛道要点';
      if (probPct !== null && probPct <= cardPct) {
        weakestKind = 'problems';
        weakestLabel = '看工程精讲';
      } else if (quizPct !== null && quizPct < 80) {
        weakestKind = 'quiz';
        weakestLabel = '刷专项题库';
      } else if (cardPct === 100 && (probPct === null || probPct === 100)) {
        weakestKind = 'quiz';
        weakestLabel = '刷实战题卷';
      }

      return {
        ch,
        anchorsDone,
        anchorsTotal,
        cardPct,
        probsDone,
        probsTotal: chProbs.length,
        probPct,
        quizPct: quizPct ?? latestQuizAcc,
        hasDirectQuiz: quizPct !== null,
        started,
        overallPct,
        weakestKind,
        weakestLabel,
      };
    });
    const anyStarted = rows.some((r) => r.started);
    if (anyStarted) {
      return [...rows].sort((a, b) => a.overallPct - b.overallPct || a.ch.num - b.ch.num);
    }
    return rows;
  }, [chapters, cardIndex, problemIndex, userState, mockPractice.paperSubmissions]);

  const hasAnyMasteryData = useMemo(
    () => chapterMasteryRows.some((r) => r.started),
    [chapterMasteryRows],
  );

  const hasResume = Boolean(
    resumeState.knowledgeCardId || resumeState.problemId || resumeState.paperId || dueSrsCount > 0,
  );
  const resumeRelTime = formatRelativeTime(resumeState.updatedAt);

  const handleOpenTrackMap = (chapterId: string) => {
    setActiveMapId(chapterId);
    window.setTimeout(() => {
      document.getElementById('mindmap-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleScrollToContest = (chapterId: string) => {
    setContestFilter('all');
    setContestSearch('');
    window.setTimeout(() => {
      document.getElementById(`contest-card-${chapterId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div className="framework-page">
      {/* Print-only A4 Header */}
      <header className="print-only-header">
        <h1>2027 机器人竞赛全景规划与全赛道速查纸 A4 打印版</h1>
        <p>覆盖广工 2025 修订版白名单、白名单外高含金量、哈工大重点与 CADC 空天海陆特种无人系统竞赛 · 机器人竞赛工作台</p>
      </header>

      {/* Hero Panel */}
      <section className="hero-panel no-print" aria-label="2027 机器人竞赛全景总览">
        <div className="hero-panel__top hero-panel__note">
          <span className="hero-panel__tape" aria-hidden="true" />
          <div className="hero-panel__copy">
            <div className="hero-panel__eyebrow">
              <span className="badge badge--accent">2026.12.29 当前尚未报名起步 · 广工白名单 + 哈工大重点 + CADC 空天海陆</span>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => window.print()}
                  title="将 18 项竞赛蓝图、2027 赛程与硬参数对照表排成 A4 打印版"
                >
                  <Printer size={14} aria-hidden="true" />
                  <span>打印 A4 规划表</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={onExportNotesMd}
                  title="汇总导出所有竞赛个人笔记、打卡与错题本 Markdown 文件"
                >
                  <FileText size={14} aria-hidden="true" />
                  <span>导出我的笔记</span>
                </button>
                <UsageTipPopover
                  label="功能导览"
                  summary="专为截至 2026 年 12 月 29 日尚未报名任何比赛的学生编制：内置 2026.12 至 2027.12 逐月报名顺序时间轴、哈工大重点赛事专题、4 套一机多赛组合路线、全 18 项高含金量竞赛档案、广工白名单 32 页原件 PDF 预览、19 张矢量导图、40 份机器人代码模板与 270 题刷题库。按 Ctrl/⌘ K 全局快搜，按 ? 查看快捷键。"
                />
              </div>
            </div>
            <h1 className="hero-panel__title">
              2027 机器人竞赛规划与<span className="hero-panel__hl">全赛道工作台</span>
            </h1>
            <p className="hero-panel__lead">
              基于《广东工业大学大学生竞赛级别细则》2025 修订版筛查全部 190 项赛事，并补充纳入白名单外高含金量国际顶会、双部委权威赛、哈工大重点王牌赛事以及中国国际飞行器设计挑战赛 CADC 同级别的空天海陆硬核无人系统竞赛。从今天 2026 年 12 月 29 日当前尚未报名状态出发，按时间先后排清 2027 全年可报名窗口、全部赛道、备赛清单、精力预算与五维能力要求。
            </p>
            <button
              type="button"
              className="btn btn--ghost btn--xs hero-expander-btn"
              aria-expanded={showCollectionDetails}
              onClick={() => setShowCollectionDetails((v) => !v)}
            >
              <span>{showCollectionDetails ? '收起 18 项高含金量赛事总览' : '查看 18 项赛事分组与定级说明'}</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                style={{
                  transform: showCollectionDetails ? 'rotate(180deg)' : 'none',
                  transition: 'transform 160ms var(--ease-out)',
                }}
              />
            </button>
            {showCollectionDetails && (
              <p className="hero-panel__details">
                第一组顶级标杆与哈工大王牌共 4 项：ROBOCON 2027 第 26 届女娲补天与足式挑战赛（白名单 #6 特级/一级）、RoboMaster 机甲大师 2027 RMUA 与秋季 2028 赛季（#6 特级/一级）、中国机器人大赛暨 RoboCup 中国赛（#7 特级/一级）、ICRA 2027 首尔 / IROS 2027 顶会挑战赛与宇树世界物理 AI 大赛（白名单外顶级）。第二组广工白名单一级主力实战赛共 8 项：第 22 届全国智能汽车竞赛（#13）、第 10 届工创大赛单年国赛大年（#15）、全国嵌入式芯片大赛（#43）、第 10 届高校智能机器人创意大赛（#49，3.1–4.1 明确网报）、2027 全国电赛单年国赛大年（#8）、CRAIC 第 29 届（#51）、睿抗 RAICOM（#40）、RoboTac 与光电/西门子杯/全球 AI 算法白名单联动（#78/#31/#24/#75）。第三组 CADC 空天海陆特种无人系统共 4 项：CADC/CUADC 飞行器设计挑战赛、FSAC 无人驾驶方程式（#82 一级，1 月上旬抢车号）、国际空中机器人 IARC 与火星车 URC、全国海洋航行器与 CIOURC 水下机器人。第四组部委权威与前沿专项共 2 项：共青团中央与工信部全国大学生机器人科技创新交流营（哈工大历史承办）、世界机器人大赛 WRC 共融/脑控/太空与第三届世界人形机器人运动会及中国工程机器人大赛，并附广工低回报白名单项排查表。
              </p>
            )}
          </div>
        </div>

        <div className="kpi-grid" aria-label="规划与资料统计">
          <a
            href="#timeline-2027"
            className="kpi-tile kpi-tile--interactive"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('timeline-2027')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            title="直达 2026.12 至 2027.12 逐月报名顺序时间轴"
          >
            <span className="kpi-tile__icon kpi-tile__icon--accent" aria-hidden="true">
              <Calendar size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">8 阶段</span>
              <span className="kpi-tile__label">2026.12–2027 逐月报名轴</span>
            </div>
          </a>
          <a
            href="#all-contests-catalog"
            className="kpi-tile kpi-tile--interactive"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('all-contests-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            title="直达全部 18 项高含金量机器人与特种无人系统竞赛目录"
          >
            <span className="kpi-tile__icon kpi-tile__icon--success" aria-hidden="true">
              <Cpu size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">18 项</span>
              <span className="kpi-tile__label">白名单 + 哈工大 + CADC</span>
            </div>
          </a>
          <div className="kpi-tile">
            <span className="kpi-tile__icon kpi-tile__icon--info" aria-hidden="true">
              <Code2 size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">40 / 270</span>
              <span className="kpi-tile__label">工程模板 · 刷题总题量</span>
            </div>
          </div>
          <button
            type="button"
            className="kpi-tile kpi-tile--interactive"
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
            title="站内直接翻页查看广工 2025 修订版白名单官方 PDF 原件"
          >
            <span className="kpi-tile__icon kpi-tile__icon--warn" aria-hidden="true">
              <FileArchive size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">{manifest?.notesPagesIndexed ?? 32} 页</span>
              <span className="kpi-tile__label">广工白名单原件直读 ↗</span>
            </div>
          </button>
        </div>
      </section>

      {/* Continue Learning Strip */}
      {hasResume && (
        <section className="resume-strip no-print" aria-label="继续上次学习">
          <div className="resume-strip__head">
            <Clock size={15} aria-hidden="true" />
            <strong>继续学习</strong>
            {resumeRelTime && <span className="resume-strip__time">{resumeRelTime}</span>}
          </div>
          <div className="resume-strip__actions">
            {dueSrsCount > 0 && (
              <button type="button" className="btn btn--primary btn--sm" onClick={onJumpToSrsReview}>
                <Play size={13} aria-hidden="true" />
                <span>今日错题待复习 · {dueSrsCount} 题</span>
              </button>
            )}
            {resumeState.paperId && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToPaper(resumeState.paperId!, resumeState.questionIdx)}
              >
                <Layers size={13} aria-hidden="true" />
                <span>
                  续刷：{resumeState.paperTitle?.slice(0, 14) ?? `套卷 ${resumeState.paperId}`} 第{' '}
                  {(resumeState.questionIdx ?? 0) + 1} 题
                  {resumeState.paperUpdatedAt ? ` · ${formatRelativeTime(resumeState.paperUpdatedAt)}` : ''}
                </span>
              </button>
            )}
            {resumeState.problemId && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToProblem(resumeState.problemId!)}
              >
                <ClipboardCheck size={13} aria-hidden="true" />
                <span>续看精讲：{stripMarkdownPlain(resumeState.problemTitle ?? '').slice(0, 14)}</span>
              </button>
            )}
            {resumeState.knowledgeCardId && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToCard(resumeState.knowledgeCardId!)}
              >
                <BookOpen size={13} aria-hidden="true" />
                <span>续读考点：{stripMarkdownPlain(resumeState.knowledgeCardTitle ?? '').slice(0, 14)}</span>
              </button>
            )}
            {(resumeState.paperId || resumeState.problemId || resumeState.knowledgeCardId) && (
              <button type="button" className="btn btn--ghost btn--xs" onClick={onClearResume} title="清除最近学习记录">
                <Trash2 size={13} aria-hidden="true" />
                <span>清除</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* SECTION A: Chronological Timeline 2026.12 至 2027.12 */}
      <section id="timeline-2027" className="fw-section no-print" aria-label="2026 年 12 月至 2027 年 12 月逐月报名时间轴">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">从今天 2026.12.29 到 2027 年底：当前尚未报名起步逐月报名顺序</h2>
            <p className="fw-section__sub">
              假定当前尚未报名任何赛事，严格按时间先后列出每个月最急着启动与开放报名的机器人及空天海陆无人系统竞赛，点击下方赛项标签即可直达对应详细档案。
            </p>
          </div>
          <span className="badge badge--accent num">今日基准 2026-12-29 · 8 阶段推进</span>
        </div>

        <div className="robo-timeline-grid">
          {CHRONOLOGICAL_TIMELINE_2027.map((phase) => (
            <article key={phase.phaseId} className="robo-timeline-card">
              <header className="robo-timeline-card__head">
                <span className="badge badge--accent num">{phase.period}</span>
                <span
                  className={
                    phase.urgency === '紧急起步' || phase.urgency === '核心高峰'
                      ? 'badge badge--warning'
                      : 'badge badge--success'
                  }
                >
                  {phase.urgency}
                </span>
              </header>
              <h3 className="robo-timeline-card__title">{phase.title}</h3>
              <ul className="robo-timeline-card__list">
                {phase.actions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
              <div className="robo-timeline-card__chips">
                {phase.targetChapters.map((cid) => {
                  const target = ROBOTICS_CONTESTS_CATALOG.find((x) => x.chapterId === cid);
                  if (!target) return null;
                  return (
                    <button
                      key={cid}
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => handleScrollToContest(cid)}
                    >
                      <span>{target.shortName}</span>
                      <ArrowRight size={11} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION B: HIT Focus Spotlight & 4 Multi-Contest Combo Roadmaps */}
      <section className="fw-section no-print" aria-label="哈工大重点关注赛事与四套一机多赛路线">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">哈工大重点赛事体系与四套无基础实战组合路线</h2>
            <p className="fw-section__sub">
              集中梳理哈尔滨工业大学一校三区王牌机器人战队及高认可度赛项，并给出四套针对不同周工时、预算与保研目标的一机多赛复利方案。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => {
              setContestFilter('hit_focus');
              document.getElementById('all-contests-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <Award size={14} aria-hidden="true" />
            <span>仅看 {filterCounts.hit_focus} 项哈工大重点赛</span>
          </button>
        </div>

        {/* HIT Focus Box */}
        <div className="robo-hit-panel">
          <div className="robo-hit-panel__top">
            <div>
              <span className="badge badge--accent">哈尔滨工业大学 · 重点关注专题</span>
              <h3 className="robo-hit-panel__title">{HIT_FOCUS_SUMMARY.title}</h3>
              <p className="robo-hit-panel__lead">{HIT_FOCUS_SUMMARY.lead}</p>
            </div>
          </div>

          <div className="robo-hit-teams">
            {HIT_FOCUS_SUMMARY.teams.map((tm) => (
              <div key={tm.name} className="robo-hit-team-card">
                <strong>{tm.name}</strong>
                <span className="robo-hit-team-card__scope">{tm.scope}</span>
                <p>{tm.focus}</p>
              </div>
            ))}
          </div>

          <div className="robo-hit-list-wrap">
            <div className="robo-hit-list-wrap__label">哈工大体系最高认可的 8 组机器人与空天硬核赛</div>
            <ul className="robo-hit-list">
              {HIT_FOCUS_SUMMARY.priorityContests.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4 Combo Roadmaps */}
        <div className="robo-combo-grid">
          {COMBO_ROADMAPS.map((rm) => (
            <article key={rm.id} className="robo-combo-card">
              <div className="robo-combo-card__head">
                <Compass size={15} aria-hidden="true" />
                <strong>{rm.title}</strong>
              </div>
              <span className="badge badge--success">{rm.effort}</span>
              <p className="robo-combo-card__who">{rm.targetUser}</p>
              <div className="robo-combo-card__tags">
                {rm.contests.map((cname) => (
                  <span key={cname} className="robo-combo-tag">
                    {cname}
                  </span>
                ))}
              </div>
              <p className="robo-combo-card__strat">
                <strong>执行与复用：</strong>
                {rm.strategy}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION C: Complete 18-Contest Interactive Directory */}
      <section
        id="all-contests-catalog"
        className="fw-section no-print"
        aria-label="全 18 项高含金量机器人与特种无人系统竞赛详细目录"
      >
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">全 18 项机器人与空天海陆无人系统竞赛详细档案</h2>
            <p className="fw-section__sub">
              完整列出每项赛事的广工白名单定级或白名单外含金量、哈工大关联、2027 报名与赛程时间、全部赛道明细、精力与经费投入、机械/硬件/嵌入式/算法/ROS 五维能力要求、备赛准备清单与多赛复用方案。
            </p>
          </div>
          <div className="btn-group">
            <button
              type="button"
              className={`btn btn--xs ${sortByChrono ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setSortByChrono(true)}
            >
              <span>按 2027 报名先后排</span>
            </button>
            <button
              type="button"
              className={`btn btn--xs ${!sortByChrono ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setSortByChrono(false)}
            >
              <span>按赛事梯队分组排</span>
            </button>
          </div>
        </div>

        {/* Filter Chips & Search */}
        <div className="siemens-catalog-toolbar">
          <div className="btn-group" role="tablist" aria-label="筛选机器人竞赛">
            {(
              [
                ['all', '全部赛事', filterCounts.all],
                ['open_now', '当前紧迫窗口', filterCounts.open_now],
                ['spring_wave', '2027 春季主潮', filterCounts.spring_wave],
                ['hit_focus', '哈工大重点', filterCounts.hit_focus],
                ['aero_marine', 'CADC 空天海陆', filterCounts.aero_marine],
                ['whitelist', '广工白名单', filterCounts.whitelist],
                ['off_whitelist', '白名单外高值', filterCounts.off_whitelist],
              ] as Array<[ContestFilterId, string, number]>
            ).map(([fid, lbl, cnt]) => (
              <button
                key={fid}
                type="button"
                role="tab"
                className={contestFilter === fid ? 'chip chip--active' : 'chip'}
                aria-selected={contestFilter === fid}
                onClick={() => setContestFilter(fid)}
              >
                <span>{lbl}</span>
                <span className="chip__count num">{cnt}</span>
              </button>
            ))}
          </div>

          <label className="siemens-catalog-search">
            <Search size={14} aria-hidden="true" />
            <input
              type="search"
              value={contestSearch}
              onChange={(e) => setContestSearch(e.target.value)}
              placeholder="搜赛事、赛道或技术词，如 CADC、FSAC、ROBOCON、ROS2、智能车、电赛、水下、具身…"
            />
          </label>
        </div>

        <div className="siemens-track-grid">
          {filteredContests.map((c) => (
            <article
              id={`contest-card-${c.chapterId}`}
              key={c.chapterId}
              className={`siemens-track-card ${c.isHitFocus ? 'siemens-track-card--plc' : ''}`}
            >
              <header className="siemens-track-card__head">
                <div className="siemens-track-card__badges">
                  <span className="badge badge--accent num">#{c.num}</span>
                  <span className={c.isInWhitelist ? 'badge badge--success' : 'badge badge--warning'}>
                    {c.whitelistBadge}
                  </span>
                  {c.isHitFocus && <span className="badge badge--accent">哈工大重点</span>}
                </div>
                <span className="robo-diff-stars" title={`综合工程难度 ${c.difficulty}/5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      aria-hidden="true"
                      fill={i < c.difficulty ? 'currentColor' : 'none'}
                    />
                  ))}
                </span>
              </header>

              <h3 className="siemens-track-card__title">{c.name}</h3>
              <div className="robo-status-banner">
                <Calendar size={13} aria-hidden="true" />
                <strong>{c.regStatusLabel}</strong>
              </div>

              <p className="siemens-track-card__intro">{c.intro}</p>
              <p className="robo-hit-note">
                <strong>哈工大与认可度说明：</strong>
                {c.hitNote}
              </p>

              {/* Schedule & Effort Metadata Grid */}
              <dl className="siemens-track-meta">
                <div>
                  <dt>报名窗口</dt>
                  <dd>{c.regWindow}</dd>
                </div>
                <div>
                  <dt>省赛 / 分区 / 决赛</dt>
                  <dd>{c.provincialWindow}；决赛：{c.finalsWindow}</dd>
                </div>
                <div>
                  <dt>队伍规模与备赛周期</dt>
                  <dd>{c.teamSize} · 周期 {c.durationMonths}</dd>
                </div>
                <div>
                  <dt>周均精力与参考预算</dt>
                  <dd>{c.weeklyHours} · 预算 {c.budgetRange}</dd>
                </div>
              </dl>

              {/* All Official Tracks */}
              <div className="siemens-track-subblock">
                <div className="siemens-track-subblock__label">
                  全部核心赛道明细 · 共 {c.tracks.length} 组
                </div>
                <div className="robo-subtracks-list">
                  {c.tracks.map((tr, i) => (
                    <div key={i} className="robo-subtrack-row">
                      <div className="robo-subtrack-row__top">
                        <strong>{tr.name}</strong>
                        <span className="robo-subtrack-row__tag">{tr.beginnerFriendly}</span>
                      </div>
                      <span className="robo-subtrack-row__focus">{tr.focus}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5-Dimension Skill Matrix */}
              <details className="siemens-files-details">
                <summary className="siemens-files-details__summary">
                  <Cpu size={13} aria-hidden="true" />
                  <span>展开五维能力要求、备赛准备清单与一机多赛复用策略</span>
                </summary>

                <div className="siemens-files-group">
                  <div className="siemens-files-group__title">五维能力要求</div>
                  <ul className="robo-skill-list">
                    <li><strong>机械结构：</strong>{c.skillRequirements.mech}</li>
                    <li><strong>硬件电路：</strong>{c.skillRequirements.elec}</li>
                    <li><strong>嵌入式电控：</strong>{c.skillRequirements.embedded}</li>
                    <li><strong>算法视觉：</strong>{c.skillRequirements.algo}</li>
                    <li><strong>ROS 与仿真：</strong>{c.skillRequirements.rosSim}</li>
                  </ul>
                </div>

                <div className="siemens-files-group">
                  <div className="siemens-files-group__title">备赛准备清单</div>
                  <ol className="robo-prep-list">
                    {c.prepItems.map((it, idx) => (
                      <li key={idx}>{it}</li>
                    ))}
                  </ol>
                </div>

                <div className="siemens-files-group">
                  <div className="siemens-files-group__title">一机多赛复利建议</div>
                  <p className="robo-reuse-text">{c.reuseCombo}</p>
                </div>
              </details>

              {/* Official Links */}
              <div className="siemens-track-links">
                {c.officialLinks.map((lk, i) => (
                  <a
                    key={i}
                    href={lk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="siemens-link-pill siemens-link-pill--sw"
                  >
                    <span>{lk.label}</span>
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                ))}
              </div>

              <footer className="siemens-track-card__foot">
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={() => onJumpToChapterCards(c.chapterId)}
                >
                  <BookOpen size={13} aria-hidden="true" />
                  <span>考点精读</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={() => onJumpToChapterProblems(c.chapterId)}
                >
                  <ClipboardCheck size={13} aria-hidden="true" />
                  <span>方案精讲</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--xs btn--ghost-accent"
                  onClick={() => onJumpToPaper(c.paperId)}
                >
                  <Layers size={13} aria-hidden="true" />
                  <span>专项刷题</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={() => handleOpenTrackMap(c.chapterId)}
                >
                  <Network size={13} aria-hidden="true" />
                  <span>架构导图</span>
                </button>
              </footer>
            </article>
          ))}
        </div>

        {filteredContests.length === 0 && (
          <div className="empty-state">
            <p>未找到匹配该关键词的竞赛，请清除筛选词后查看全部 18 项高价值赛事。</p>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                setContestFilter('all');
                setContestSearch('');
              }}
            >
              <span>重置筛选</span>
            </button>
          </div>
        )}
      </section>

      {/* SECTION D: Low-Priority & Closed Window Warning Table */}
      <section className="fw-section no-print" aria-label="低性价比项与已截止项排查表">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">广工白名单低性价比排查与 2027 已截止项提醒</h2>
            <p className="fw-section__sub">
              把有限精力集中在特级、一级与白名单外顶流赛事上，以下 5 类项目应主动规避或合理改期。
            </p>
          </div>
          <span className="badge badge--warning">
            <ShieldAlert size={13} aria-hidden="true" /> 精力保护清单
          </span>
        </div>

        <div className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>赛事或分组名称</th>
                  <th>定级或当前状态</th>
                  <th>建议规避或改道原因</th>
                </tr>
              </thead>
              <tbody>
                {SKIP_OR_LOW_PRIORITY_LIST.map((item) => (
                  <tr key={item.name}>
                    <td><strong>{item.name}</strong></td>
                    <td><span className="badge badge--warning">{item.level}</span></td>
                    <td>{item.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4 Balanced Module Entry Cards */}
      <section className="module-grid no-print" aria-label="四大工作区模块入口">
        <a
          href="?view=knowledge"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('knowledge');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <BookOpen size={18} aria-hidden="true" />
            </span>
            <span className="badge num">{cardIndex.length} 卡 · {totalBookHighlights} 处高亮</span>
          </div>
          <h3 className="module-card__title">考点精读 · 备赛原文</h3>
          <p className="module-card__desc">18 项竞赛日程规则、五维能力拆解、准备清单与个人批注打卡</p>
          <span className="module-card__go">
            进入考点精读 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>

        <a
          href="?view=problems"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('problems');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <ClipboardCheck size={18} aria-hidden="true" />
            </span>
            <span className="badge num">{problemIndex.length} 道旗舰精讲</span>
          </div>
          <h3 className="module-card__title">真题精讲</h3>
          <p className="module-card__desc">舵轮底盘、视觉自瞄、ROS2 抓取、CADC 空投、FSAC SLAM 与水下 AUV 方案推导</p>
          <span className="module-card__go">
            看方案精讲 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>

        <a
          href="?view=mockbank"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('mockbank');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <Layers size={18} aria-hidden="true" />
            </span>
            <span className="badge num">24 卷 · 270 题</span>
          </div>
          <h3 className="module-card__title">在线刷题</h3>
          <p className="module-card__desc">180 道自动判分单选、18 套专项工程卷、单题截图复制与错题复习</p>
          <span className="module-card__go">
            开始刷题 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>

        <a
          href="?view=reader"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('reader');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <Search size={18} aria-hidden="true" />
            </span>
            <span className="badge num">57 篇指南 · 32 页白名单 PDF</span>
          </div>
          <h3 className="module-card__title">检索与资料中心</h3>
          <p className="module-card__desc">跨全站备赛指南、40 份机器人代码模板与广工白名单完整 PDF 秒搜</p>
          <span className="module-card__go">
            打开检索与资料 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>
      </section>

      {/* Cram Vault & Formulas Banners */}
      <section className="cram-home-banner no-print" aria-label="考前高回报速背总库入口">
        <div className="cram-home-banner__copy">
          <div className="badge-row">
            <span className="eyebrow">备赛速记 · 高回报条目</span>
            <span className="badge badge--accent num">
              已背会 {cramMemorizedCount} / {cramTotalCount} 条
            </span>
          </div>
          <h2 className="cram-home-banner__title">
            考前速背总库：2027 报名截点 · 36 条机器人公式 · 参数规格 · 现场排障 · 避雷总表 · 代码骨架 · 四类拿奖套路
          </h2>
          <p className="cram-home-banner__desc">
            汇总全 18 项竞赛从选赛、硬件调试到现场答辩的 {cramTotalCount} 条核心记忆项，支持盲背遮挡自测、标星打卡、A4 打印与 Markdown 导出。
          </p>
        </div>
        <div className="cram-home-banner__actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => onOpenCramView('all')}>
            <Flame size={14} aria-hidden="true" />
            <span>进入考前速背总库</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpenCramView('instructor')}>
            <span>2027 报名与定级</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpenCramView('corollaries')}>
            <span>现场排障结论</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpenCramView('playbooks')}>
            <span>一机多赛套路</span>
          </button>
        </div>
      </section>

      <section className="ft-home-banner no-print" aria-label="核心公式专题与机器人工程模板库入口">
        <div className="ft-home-banner__copy">
          <span className="eyebrow">软硬全栈 · STM32 / ROS2 / 视觉 / CADC 气动 / 水下推力</span>
          <h2 className="ft-home-banner__title">
            36 条机器人工程公式 · 12 大交互代码挖空 · 40 份机器人核心工程代码模板
          </h2>
          <p className="ft-home-banner__desc">
            涵盖大疆 CAN 电机多圈解包、串级 PID、四麦轮与四舵轮逆解、Pure Pursuit、ROS2 Nav2、SolvePnP 测距、CADC 翼载弹道、水下 ROV 伪逆推力与 MuJoCo 具身仿真模板一键复制。
          </p>
        </div>
        <div className="ft-home-banner__actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => onOpenFormulasView('topics')}>
            <Sigma size={14} aria-hidden="true" />
            <span>进入 12 大专题</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpenFormulasView('formulas')}>
            <span>查看 36 条公式</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpenFormulasView('templates')}>
            <Code2 size={14} aria-hidden="true" />
            <span>40 份代码模板与官网库</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onLaunchTreeGraph65}>
            <Target size={14} aria-hidden="true" />
            <span>100 分综合自测组卷</span>
          </button>
        </div>
      </section>

      {/* Quick Start Shortcuts */}
      <section className="quick-start-panel no-print" aria-label="快速开始">
        <div className="quick-start-panel__head">
          <h2 className="section-label">快速开始</h2>
          <span className="section-hint">一键进入核心单选自测、CADC 与空天海陆专项卷或翻阅广工白名单 PDF</span>
        </div>

        <div className="shortcut-grid">
          <button type="button" className="shortcut-card" onClick={() => onJumpToPaper(1)}>
            <div className="shortcut-card__top">
              <span className="badge badge--success">自动判分</span>
              <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
            </div>
            <strong className="shortcut-card__title">核心单选卷一 · 白名单、2027 报名与选赛</strong>
            <span className="shortcut-card__meta num">30 题单选 · 即时判分 · 支持截图复制</span>
          </button>

          <button type="button" className="shortcut-card" onClick={() => onJumpToPaper(2)}>
            <div className="shortcut-card__top">
              <span className="badge badge--success">自动判分</span>
              <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
            </div>
            <strong className="shortcut-card__title">核心单选卷二 · 嵌入式 CAN、电机与 PCB</strong>
            <span className="shortcut-card__meta num">30 题单选 · 覆盖 STM32、电源与安全</span>
          </button>

          <button type="button" className="shortcut-card" onClick={() => onJumpToPaper(5)}>
            <div className="shortcut-card__top">
              <span className="badge badge--accent">特种无人与哈工大</span>
              <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
            </div>
            <strong className="shortcut-card__title">核心单选卷五 · CADC、FSAC、海洋与哈工大</strong>
            <span className="shortcut-card__meta num">30 题单选 · 气动、无人车与水下机器人</span>
          </button>

          <button type="button" className="shortcut-card" onClick={() => onJumpToPaper(19)}>
            <div className="shortcut-card__top">
              <span className="badge badge--info">CADC 实战卷</span>
              <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
            </div>
            <strong className="shortcut-card__title">实战卷 13 · CADC / CUADC 飞行器专题</strong>
            <span className="shortcut-card__meta num">5 道工程方案题 · 覆盖规则、气动与试飞</span>
          </button>
        </div>

        <div className="quick-resources-row" aria-label="快捷入口">
          <button type="button" className="btn btn--primary btn--sm" onClick={onJumpToTeacherPicked}>
            <Zap size={14} aria-hidden="true" />
            <span>★ 核心必刷精选 · 180 道自动判分与全 18 项方案卷</span>
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onJumpToMaterials}>
            <FileArchive size={14} aria-hidden="true" />
            <span>资料中心 · 白名单原件与指南检索</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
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
            <span>预览广工 2025 白名单完整 PDF</span>
          </button>
        </div>
      </section>

      {/* Section 1: 19 Vector Architectural Mind Maps */}
      <section id="mindmap-section" className="fw-section no-print" aria-label="全 18 项竞赛矢量架构思维导图">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">全 18 项机器人竞赛矢量架构思维导图</h2>
            <p className="fw-section__sub">
              19 张纯矢量直角架构导图，全图 399 个节点框均可点击直达对应考点精读与备赛原文；支持 800% 滚轮无损缩放与拖拽平移。
            </p>
          </div>
          <span className="badge badge--accent num">19 张纯矢量 · {activeHotspots.length} 框可点</span>
        </div>

        <ScrollStrip role="tablist" ariaLabel="切换机器人竞赛矢量导图" className="fw-strip">
          {MIND_MAPS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              className={activeMapId === m.id ? 'chip chip--active' : 'chip'}
              aria-selected={activeMapId === m.id}
              onClick={() => setActiveMapId(m.id)}
            >
              {m.label}
            </button>
          ))}
        </ScrollStrip>

        <InteractiveMindMapStage
          src={`${baseUrl}mindmaps/${activeMap.file}`}
          alt={activeMap.caption}
          downloadName={activeMap.file}
          title={activeMap.label}
          subtitle={activeMap.caption}
          hotspots={activeHotspots}
          onSelectHotspot={onSelectMindMapNode}
        />

        <div className="mindmap-caption">
          <span>{activeMap.caption}</span>
          {activeMap.chapterId !== 'all' && (
            <div className="btn-group">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onJumpToChapterCards(activeMap.chapterId)}
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>该赛精读</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onJumpToChapterProblems(activeMap.chapterId)}
              >
                <ClipboardCheck size={14} aria-hidden="true" />
                <span>该赛精讲</span>
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => onJumpToChapterQuiz(activeMap.chapterId)}
              >
                <Layers size={14} aria-hidden="true" />
                <span>该赛刷题</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 18-Contest Mastery Heatmap */}
      <section className="fw-section no-print" aria-label="18 项竞赛准备进度热力图">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">全 18 项机器人竞赛备赛进度热力图</h2>
            <p className="fw-section__sub">
              {hasAnyMasteryData
                ? '已按准备完成度从低到高排序，优先补齐目标赛道薄弱环节。'
                : '当前尚未记录备赛进度，推荐从核心单选卷一测清 2027 报名节点，或直接打开最感兴趣赛道的考点卡起步。'}
            </p>
          </div>
          {!hasAnyMasteryData && (
            <div className="btn-group">
              <button type="button" className="btn btn--primary btn--sm" onClick={() => onJumpToChapterCards('ch5')}>
                <span>从第 22 届智能车起步</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => onJumpToPaper(1)}>
                <span>刷 2027 规划单选卷一</span>
              </button>
            </div>
          )}
        </div>

        <div className="mastery-map">
          {chapterMasteryRows.map((row, idx) => {
            const tone = !row.started
              ? 'mastery-row__pct--idle'
              : row.overallPct >= 80
                ? 'mastery-row__pct--ok'
                : row.overallPct >= 40
                  ? 'mastery-row__pct--mid'
                  : 'mastery-row__pct--low';
            const isPriorityWeak = hasAnyMasteryData && idx === 0 && row.overallPct < 80;
            return (
              <div key={row.ch.id} className="mastery-row">
                <div className="mastery-row__name">
                  <div className="mastery-row__title-line">
                    <strong>
                      赛事 {row.ch.num} · {row.ch.title}
                    </strong>
                    {isPriorityWeak && <span className="badge badge--warning">优先补强</span>}
                  </div>
                  <span className="mastery-row__stats num">
                    要点 {row.anchorsDone}/{row.anchorsTotal}
                    {row.probsTotal > 0 ? ` · 精讲 ${row.probsDone}/${row.probsTotal}` : ''}
                    {row.hasDirectQuiz && row.quizPct !== null ? ` · 刷题 ${row.quizPct}%` : ''}
                  </span>
                </div>
                <div className="mastery-row__bar-wrap">
                  <div className="mini-progress mini-progress--md">
                    <span
                      className={`mini-progress__fill ${tone}`}
                      style={{ width: row.started ? `${Math.max(4, row.overallPct)}%` : '0%' }}
                    />
                  </div>
                  <span className={`mastery-row__pct num ${tone}`}>
                    {row.started ? `${row.overallPct}%` : '未开始'}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--xs"
                  onClick={() => {
                    if (!row.started) onJumpToChapterCards(row.ch.id);
                    else if (row.weakestKind === 'cards') onJumpToChapterCards(row.ch.id);
                    else if (row.weakestKind === 'problems') onJumpToChapterProblems(row.ch.id);
                    else onJumpToChapterQuiz(row.ch.id);
                  }}
                >
                  <span>{row.started ? row.weakestLabel : '开始准备'}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Printable A4 Blueprint Cards */}
      <section className="fw-section print-section" aria-label="18 项机器人竞赛备赛蓝图">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">全 18 项竞赛备赛蓝图与核心工程公式</h2>
            <p className="fw-section__sub">
              每张卡片汇总报名赛程、精力预算、核心赛道、关键公式与多赛复用策略，支持 A4 打印随身对照。
            </p>
          </div>
        </div>

        <div className="blueprint-grid">
          {RENDERED_CHAPTER_BLUEPRINTS.map((bp) => {
            const ch = chapters.find((c) => c.id === bp.chapterId);
            const st = chapterStats[bp.chapterId] ?? { cards: 0, problems: 0 };
            return (
              <article key={bp.chapterId} className="blueprint-card">
                <header className="blueprint-card__head">
                  <div className="blueprint-card__title-group">
                    <span className="blueprint-card__eyebrow">{bp.layerTag}</span>
                    <h3 className="blueprint-card__title">
                      赛事 {ch?.num} · {ch?.title}
                    </h3>
                  </div>
                  <span className="badge num">
                    {st.cards} 卡 · {st.problems} 精讲
                  </span>
                </header>

                <ul className="blueprint-list">
                  {bp.sectionsHtml.map((html, idx) => (
                    <li key={idx} dangerouslySetInnerHTML={{ __html: html }} />
                  ))}
                </ul>

                <div className="blueprint-formulas">
                  <div className="blueprint-formulas__label">高频机器人公式与控制准则</div>
                  {bp.formulasHtml.map((html, idx) => (
                    <div
                      key={idx}
                      className="blueprint-formula-line"
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  ))}
                </div>

                <div className="callout callout--warning">
                  <AlertTriangle size={15} className="callout__icon" aria-hidden="true" />
                  <div className="callout__body">
                    <strong>多赛复用与策略：</strong>
                    <span dangerouslySetInnerHTML={{ __html: bp.examTrapsHtml }} />
                  </div>
                </div>

                <footer className="blueprint-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs"
                    onClick={() => onJumpToChapterCards(bp.chapterId)}
                  >
                    <BookOpen size={13} aria-hidden="true" />
                    <span>考点精读</span>
                  </button>
                  {st.problems > 0 && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => onJumpToChapterProblems(bp.chapterId)}
                    >
                      <ClipboardCheck size={13} aria-hidden="true" />
                      <span>方案精讲</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs btn--ghost-accent"
                    onClick={() => onJumpToChapterQuiz(bp.chapterId)}
                  >
                    <Layers size={13} aria-hidden="true" />
                    <span>专项刷题</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs"
                    onClick={() => onJumpToReaderDoc(bp.textbookDoc, false)}
                  >
                    <Search size={13} aria-hidden="true" />
                    <span>查指南</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Printable A4 Reference Tables */}
      <section className="fw-section print-section" aria-label="18 项竞赛总对比与硬件参数速查表">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">2027 全 18 项竞赛定级日程总表与机器人硬参数速查</h2>
            <p className="fw-section__sub">一表横向对比白名单等级、2026.12 当前状态、精力预算与常用机器人核心硬参数。</p>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm no-print"
            onClick={() => window.print()}
          >
            <Printer size={14} aria-hidden="true" />
            <span>打印 A4 规划表</span>
          </button>
        </div>

        <div className="table-card">
          <div className="table-card__head">
            <h3>2027 高含金量机器人与特种无人系统竞赛总对比表</h3>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>竞赛名称</th>
                  <th>白名单定级</th>
                  <th>当前与 2027 报名状态</th>
                  <th>队伍规模与周均投入</th>
                  <th>参考预算</th>
                  <th>代表核心赛道</th>
                </tr>
              </thead>
              <tbody>
                {RENDERED_STRUCTURE_COMPARE_ROWS.map((r) => (
                  <tr key={r.struct}>
                    <td><strong>{r.struct}</strong></td>
                    <td dangerouslySetInnerHTML={{ __html: r.relationHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.storageHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.accessHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.mutateHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.examUseHtml }} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="table-card" style={{ marginTop: 'var(--space-5)' }}>
          <div className="table-card__head">
            <h3>机器人硬件、飞控、水下与具身仿真核心参数速查</h3>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>子系统与方向</th>
                  <th>主流平台或入口</th>
                  <th>核心指标一</th>
                  <th>核心指标二</th>
                  <th>环境或安全底线</th>
                  <th>优先级</th>
                  <th>现场防错要点</th>
                </tr>
              </thead>
              <tbody>
                {RENDERED_SORT_COMPARE_ROWS.map((r) => (
                  <tr key={r.name}>
                    <td><strong>{r.name}</strong></td>
                    <td dangerouslySetInnerHTML={{ __html: r.avgHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.bestHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.worstHtml }} />
                    <td dangerouslySetInnerHTML={{ __html: r.spaceHtml }} />
                    <td>
                      <span className="badge badge--success">
                        {r.stable === '是' ? '核心必背' : '拓展参考'}
                      </span>
                    </td>
                    <td dangerouslySetInnerHTML={{ __html: r.noteHtml }} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
