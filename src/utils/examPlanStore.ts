const EXAM_DATE_KEY = 'robotics-contest-studio-exam-date-v1';

export function loadExamDate(): string {
  try {
    const val = window.localStorage.getItem(EXAM_DATE_KEY);
    return val && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : '';
  } catch {
    return '';
  }
}

export function saveExamDate(dateStr: string): void {
  try {
    if (!dateStr) {
      window.localStorage.removeItem(EXAM_DATE_KEY);
    } else {
      window.localStorage.setItem(EXAM_DATE_KEY, dateStr);
    }
  } catch {
    // ignore storage errors
  }
}

export function getDaysUntilExam(examDate: string, now = new Date()): number | null {
  if (!examDate || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) return null;
  const [y, m, d] = examDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export interface DailyStudyPlan {
  daysLeft: number;
  chaptersPerDay: number;
  setsPerDay: number;
  dueSrsToday: number;
  summary: string;
}

export function computeDailyPlan(
  daysLeft: number,
  weakChaptersCount: number,
  remainingSetsCount: number,
  dueSrsToday: number,
): DailyStudyPlan {
  const effectiveDays = Math.max(1, daysLeft);
  const chaptersPerDay = Math.max(1, Math.ceil(Math.max(1, weakChaptersCount) / effectiveDays));
  const setsPerDay = Math.max(1, Math.ceil(Math.max(1, remainingSetsCount) / effectiveDays));
  const summary =
    daysLeft <= 0
      ? '赛前临门冲刺：优先回顾错题集、高频 STM32、ROS2 与机器人代码模板以及 A4 参数速查表。'
      : `每日建议：补强 ${chaptersPerDay} 个薄弱赛道并练习 ${setsPerDay} 套竞赛真题卷${dueSrsToday > 0 ? `，同时完成今日 ${dueSrsToday} 道到期错题` : ''}。`;
  return {
    daysLeft,
    chaptersPerDay,
    setsPerDay,
    dueSrsToday,
    summary,
  };
}
