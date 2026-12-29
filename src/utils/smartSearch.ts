const SYNONYM_MAP: Record<string, string[]> = {
  cadc: ['飞行器', 'cuadc', '航模', '空投', '固定翼', 'px4', '撞网'],
  cuadc: ['cadc', '飞行器', '无人机', '固定翼'],
  fsac: ['无人驾驶方程式', '方程式', '抢车号', '锥桶', 'mpc', 'ebs', '白名单 #82'],
  robocon: ['亚太大学生机器人', '女娲补天', '沙排之王', '足式', 'i-hiter', '哈工大'],
  robomaster: ['机甲大师', 'rmuc', 'rmul', 'rmua', '大疆', 'm3508', '超电', '装甲板'],
  rm: ['robomaster', '机甲大师', 'rmua', 'rmul', 'rmuc'],
  robocup: ['中国机器人大赛', '@home', 'rescue', '仿真', '足球'],
  icra: ['iros', '顶会', '具身智能', 'diffusion policy', 'isaac', 'mujoco'],
  iros: ['icra', '顶会', '具身智能', '挑战赛'],
  哈工大: ['i-hiter', 'hit', '南工骁鹰', 'hero', 'hitirc', 'robocon', 'robomaster', '交流营'],
  智能车: ['全国大学生智能汽车竞赛', '第 22 届', '竞速', '室外 ros', '大津法', 'pid'],
  工创: ['工程实践与创新能力大赛', '智能物流', '搬运', '麦轮', '单年大年'],
  电赛: ['电子设计竞赛', '四天三夜', '激光云台', '单年大年', '控制类'],
  嵌入式: ['嵌入式芯片', '地瓜', 'rdk', 'stm32', 'int8', 'fpga'],
  创意赛: ['高校智能机器人创意大赛', 'ros 专项', '足式', '魔方', '3 月 1 日'],
  craic: ['中国机器人及人工智能大赛', '自动驾驶仿真', '人形'],
  raicom: ['睿抗', 'cair', 'caip', '开发者大赛'],
  robotac: ['多机对抗', 'fpv', '白名单 #78'],
  iarc: ['国际空中机器人', '无 gps', 'vio', 'ego-planner'],
  urc: ['火星车', '摇臂悬架', 'pdr', 'sar'],
  水下: ['ciourc', '海洋水下机器人', 'auv', 'rov', '海洋航行器', '耐压'],
  海洋: ['海洋航行器', 'ciourc', 'usv', 'auv', 'rov'],
  交流营: ['团中央', '工信部', '全国大学生机器人科技创新交流营'],
  wrc: ['世界机器人大赛', '共融机器人', 'bci', '脑控', '太空机器人'],
  人形: ['世界人形机器人运动会', '宇树', '物理 ai', '双足'],
  ros2: ['ros', 'nav2', 'tf2', 'moveit2', 'slam', 'urdf', 'gazebo'],
  pid: ['串级 pid', '增量式', '位置式', '微分先行'],
  白名单: ['广东工业大学', '特级', '一级', '2025 修订版'],
};

const SHORT_SHORTHAND_KEYS = new Set(['哈工大', '广工', '白名单', '电赛', '工创', '智能车', '航模', '水下', '具身', '人形', '飞控']);

const FALSE_COMPOUND_GUARD: Record<string, RegExp> = {};

const PINYIN_INITIALS: Record<string, string[]> = {
  hgd: ['哈工大'],
  gg: ['广工', '广东工业大学'],
  bmd: ['白名单'],
  znc: ['智能车', '智能汽车'],
  ds: ['电赛', '电子设计'],
  gc: ['工创', '工程实践'],
  qrs: ['嵌入式'],
  cys: ['创意赛', '智能机器人创意大赛'],
  fxq: ['飞行器', 'CADC'],
  fcs: ['方程式', 'FSAC'],
  sx: ['水下', 'CIOURC'],
  hxc: ['火星车', 'URC'],
  jly: ['交流营'],
  rx: ['人形'],
  js: ['具身'],
  rk: ['睿抗', 'RAICOM'],
};

const FUZZY_ASCII_TERMS = [
  'robocon',
  'robomaster',
  'rmuc',
  'rmul',
  'rmua',
  'robocup',
  'icra',
  'iros',
  'cadc',
  'cuadc',
  'fsac',
  'iarc',
  'urc',
  'ciourc',
  'raicom',
  'craic',
  'robotac',
  'wrc',
  'ros2',
  'nav2',
  'moveit2',
  'stm32',
  'px4',
  'ardupilot',
  'opencv',
  'mujoco',
  'isaac',
  'canfd',
  'ekf',
  'mpc',
  'lqr',
];

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diffs = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      diffs += 1;
      if (diffs > 1) return false;
      if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return diffs + (a.length - i) + (b.length - j) <= 1;
}

export interface ExpandedQuery {
  raw: string;
  terms: string[];
  expandedAliases: string[];
  isShortAlias: boolean;
  exactOnly: boolean;
  availableAliases: string[];
}

export function expandSearchQuery(
  rawQuery: string,
  options?: { exactOnly?: boolean },
): ExpandedQuery {
  const raw = rawQuery.trim().toLowerCase();
  const exactOnly = Boolean(options?.exactOnly);
  if (!raw) {
    return {
      raw: '',
      terms: [],
      expandedAliases: [],
      isShortAlias: false,
      exactOnly,
      availableAliases: [],
    };
  }

  const available = new Set<string>();
  const addAvailable = (val: string) => {
    const low = val.toLowerCase();
    if (low !== raw) available.add(val);
  };

  if (SYNONYM_MAP[raw]) SYNONYM_MAP[raw].forEach(addAvailable);
  if (PINYIN_INITIALS[raw]) PINYIN_INITIALS[raw].forEach(addAvailable);
  if (/^[a-z0-9]{4,}$/.test(raw)) {
    for (const candidate of FUZZY_ASCII_TERMS) {
      if (candidate !== raw && editDistanceAtMostOne(raw, candidate)) {
        addAvailable(candidate);
        if (SYNONYM_MAP[candidate]) SYNONYM_MAP[candidate].forEach(addAvailable);
      }
    }
  }

  const availableAliases = Array.from(available);
  const isShortAlias = !exactOnly && SHORT_SHORTHAND_KEYS.has(raw) && availableAliases.length > 0;

  if (exactOnly) {
    return {
      raw,
      terms: [raw],
      expandedAliases: [],
      isShortAlias: false,
      exactOnly: true,
      availableAliases,
    };
  }

  const terms: string[] = [];
  if (isShortAlias) {
    availableAliases.forEach((a) => terms.push(a.toLowerCase()));
    terms.push(raw);
  } else {
    terms.push(raw);
    availableAliases.forEach((a) => terms.push(a.toLowerCase()));
  }

  return {
    raw,
    terms: Array.from(new Set(terms)),
    expandedAliases: availableAliases,
    isShortAlias,
    exactOnly: false,
    availableAliases,
  };
}

function matchesStandaloneShort(lowHaystack: string, shortTerm: string): boolean {
  if (!lowHaystack.includes(shortTerm)) return false;
  const guard = FALSE_COMPOUND_GUARD[shortTerm];
  if (!guard) return true;
  const cleaned = lowHaystack.replace(new RegExp(guard.source, 'g'), ' ');
  return cleaned.includes(shortTerm);
}

export function scoreSmartText(haystack: string, expanded: ExpandedQuery): number {
  if (expanded.terms.length === 0) return 3;
  const low = haystack.toLowerCase();

  if (expanded.exactOnly) {
    return low.includes(expanded.raw) ? 3 : 0;
  }

  if (expanded.isShortAlias) {
    const primary = expanded.expandedAliases[0]?.toLowerCase();
    if (primary && low.includes(primary)) return 3;
    for (let i = 1; i < expanded.expandedAliases.length; i += 1) {
      if (low.includes(expanded.expandedAliases[i].toLowerCase())) return 2;
    }
    if (matchesStandaloneShort(low, expanded.raw)) return 2;
    return 0;
  }

  if (expanded.raw && low.includes(expanded.raw)) return 3;
  for (const a of expanded.expandedAliases) {
    if (low.includes(a.toLowerCase())) return 1;
  }
  return 0;
}

export function matchesSmartText(haystack: string, expanded: ExpandedQuery): boolean {
  return scoreSmartText(haystack, expanded) > 0;
}

export function pickHighlightTerm(haystack: string, expanded: ExpandedQuery): string | undefined {
  if (expanded.terms.length === 0) return undefined;
  const low = haystack.toLowerCase();
  if (expanded.exactOnly) return low.includes(expanded.raw) ? expanded.raw : undefined;

  if (expanded.isShortAlias) {
    for (const a of expanded.expandedAliases) {
      const al = a.toLowerCase();
      if (low.includes(al)) return a;
    }
    if (matchesStandaloneShort(low, expanded.raw)) return expanded.raw;
    return undefined;
  }

  if (expanded.raw && low.includes(expanded.raw)) return expanded.raw;
  for (const a of expanded.expandedAliases) {
    if (low.includes(a.toLowerCase())) return a;
  }
  return undefined;
}
