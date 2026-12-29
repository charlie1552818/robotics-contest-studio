import type { MockQuestion } from '../types';

export interface DsKnowledgeNode {
  id: string;
  chapterId: string;
  label: string;
  patterns: RegExp[];
  coreKeywords: string[];
  sectionHints: string[];
}

export const DS_KNOWLEDGE_TAXONOMY: readonly DsKnowledgeNode[] = [
  {
    id: 'robo-whitelist-timeline',
    chapterId: 'ch1',
    label: '广工白名单定级、2027 报名顺序与选赛规划',
    patterns: [/(白名单|定级|特级|一级|三A|三B|报名|截点|单年|大年|哈工大|I-Hiter|保研)/i],
    coreKeywords: ['白名单', '2027报名', '哈工大', '选赛规划', '单年大年'],
    sectionHints: ['ch1', 'ch2', 'ch18'],
  },
  {
    id: 'robo-top-rm-rc',
    chapterId: 'ch1',
    label: 'ROBOCON 与 RoboMaster 机甲大师核心工程',
    patterns: [/(ROBOCON|RoboMaster|RMUC|RMUL|RMUA|女娲补天|沙排|超级电容|装甲板|M3508|GM6020|舵轮)/i],
    coreKeywords: ['ROBOCON', 'RoboMaster', 'RMUA', 'M3508', '舵轮', '超电'],
    sectionHints: ['ch1', 'ch2'],
  },
  {
    id: 'robo-embedded-pcb',
    chapterId: 'ch5',
    label: 'STM32 底层驱动、CAN 总线、编码器与硬件 PCB',
    patterns: [/(STM32|CAN|120|编码器|步进|H桥|PCB|PGND|锂电池|SPI|I2C|XSHUT|XT60|示波器|FreeRTOS)/i],
    coreKeywords: ['STM32', 'CAN', '编码器', 'PCB', '锂电池', 'FreeRTOS'],
    sectionHints: ['ch5', 'ch7', 'ch9'],
  },
  {
    id: 'robo-pid-kinematics',
    chapterId: 'ch5',
    label: '串级 PID、麦轮全向与阿克曼纯追踪控制',
    patterns: [/(PID|微分先行|积分饱和|麦轮|差速|阿克曼|Pure Pursuit|平衡车|直立|前馈|云台|滞后)/i],
    coreKeywords: ['PID', '麦轮', 'Pure Pursuit', '阿克曼', '平衡车'],
    sectionHints: ['ch5', 'ch6', 'ch9'],
  },
  {
    id: 'robo-ros2-nav2',
    chapterId: 'ch3',
    label: 'ROS2、TF2 坐标树、SLAM 与 Nav2 导航栈',
    patterns: [/(ROS2|ROS|TF2|Nav2|SLAM|GraphSLAM|URDF|Gazebo|QoS|rosbag|MoveIt|costmap|RoboCup)/i],
    coreKeywords: ['ROS2', 'TF2', 'Nav2', 'SLAM', 'MoveIt2', 'RoboCup'],
    sectionHints: ['ch3', 'ch8', 'ch10'],
  },
  {
    id: 'robo-vision-pnp',
    chapterId: 'ch8',
    label: '视觉标定、SolvePnP 测距、OpenCV 与端侧量化',
    patterns: [/(PnP|IPPE|手眼标定|棋盘格|曝光|HSV|大津|Otsu|逆透视|IPM|YOLO|INT8|地瓜|RDK|NMS|IoU)/i],
    coreKeywords: ['SolvePnP', '手眼标定', 'HSV', 'Otsu', 'YOLO', 'INT8'],
    sectionHints: ['ch2', 'ch6', 'ch7', 'ch8'],
  },
  {
    id: 'robo-arm-legged',
    chapterId: 'ch8',
    label: '机械臂逆运动学、雅可比与四足足式步态',
    patterns: [/(机械臂|DH|逆运动学|雅可比|奇异点|四足|足式|摆线|Trot|预抓取|创意赛)/i],
    coreKeywords: ['机械臂', 'DH', '逆解', '四足', '摆线', '创意赛'],
    sectionHints: ['ch1', 'ch8'],
  },
  {
    id: 'robo-cadc-aero',
    chapterId: 'ch13',
    label: 'CADC / CUADC 飞行器气动、PX4 飞控与 IARC',
    patterns: [/(CADC|CUADC|固定翼|失速|静稳定|空投|太阳能|MPPT|撞网|PX4|SITL|IARC|VIO|EGO-Planner|航协)/i],
    coreKeywords: ['CADC', '固定翼', '失速速度', 'PX4', 'IARC', 'VIO'],
    sectionHints: ['ch13', 'ch15'],
  },
  {
    id: 'robo-fsac-urc',
    chapterId: 'ch14',
    label: 'FSAC 无人驾驶方程式、MPC 与 URC 火星车',
    patterns: [/(FSAC|方程式|锥桶|EBS|RES|附着|MPC|Frenet|点云|双目|URC|火星车|摇臂|PDR|SAR)/i],
    coreKeywords: ['FSAC', 'MPC', 'EBS', '点云', 'URC', '火星车'],
    sectionHints: ['ch14', 'ch15'],
  },
  {
    id: 'robo-marine-auv',
    chapterId: 'ch16',
    label: '海洋航行器与 CIOURC 水下机器人 AUV / ROV',
    patterns: [/(海洋|水下|CIOURC|AUV|ROV|USV|O型圈|耐压|浮心|推力分配|伪逆|MS5837|脐带缆|白平衡)/i],
    coreKeywords: ['CIOURC', 'AUV', 'ROV', '耐压密封', '伪逆推力'],
    sectionHints: ['ch16'],
  },
  {
    id: 'robo-embodied-bci',
    chapterId: 'ch4',
    label: 'ICRA / IROS 具身智能、强化学习、WRC 与人形运动会',
    patterns: [/(ICRA|IROS|Isaac|MuJoCo|PPO|Diffusion Policy|VLA|域随机化|Sim2Real|宇树|物理 AI|WRC|BCI|CSP|人形)/i],
    coreKeywords: ['ICRA', 'Diffusion Policy', 'PPO', 'WRC', 'BCI', '人形机器人'],
    sectionHints: ['ch4', 'ch18'],
  },
  {
    id: 'robo-team-delivery',
    chapterId: 'ch17',
    label: '团队分工、安全规范、团中央交流营与多赛复利',
    patterns: [/(交流营|团中央|工信部|RAICOM|CRAIC|光电|西门子杯|RoboTac|Git|分工|答辩|一车多赛|复利|安全|急停)/i],
    coreKeywords: ['团中央交流营', '一机多赛', '团队分工', '安全急停', '答辩'],
    sectionHints: ['ch6', 'ch10', 'ch11', 'ch12', 'ch17'],
  },
];

const NODE_BY_ID: Record<string, DsKnowledgeNode> = Object.fromEntries(
  DS_KNOWLEDGE_TAXONOMY.map((n) => [n.id, n]),
);

export interface DsClassificationProfile {
  categories: string[];
  categoryLabels: string[];
  corpusIds: Set<string>;
  sections: Set<string>;
  pptRefs: Array<{ docFile: string; slideNum: number }>;
  keywords: Set<string>;
}

export interface RelatedDsMatch {
  question: MockQuestion;
  score: number;
  reasons: string[];
}

function isObjectiveQuestion(q: MockQuestion): boolean {
  return q.type === '选择题' && Boolean(q.answerKeys?.length);
}

function extractTokens(text: string): Set<string> {
  const out = new Set<string>();
  for (const tok of text.toLowerCase().split(/[\s,，、/；;|()（）[\]]+/)) {
    if (tok.length >= 2) out.add(tok);
  }
  return out;
}

export function classifyDsQuestion(q: MockQuestion): DsClassificationProfile {
  const hay = `${q.stemMarkdown} ${(q.options ?? []).map((o) => o.text).join(' ')} ${q.searchKeyword ?? ''} ${q.sourceLabel ?? ''}`;
  const categories: string[] = [];
  for (const node of DS_KNOWLEDGE_TAXONOMY) {
    if (node.patterns.some((re) => re.test(hay))) {
      categories.push(node.id);
    }
  }
  if (categories.length === 0) {
    const fallback =
      DS_KNOWLEDGE_TAXONOMY.find((n) => n.sectionHints.includes(q.chapterId)) ??
      DS_KNOWLEDGE_TAXONOMY[0];
    if (fallback) categories.push(fallback.id);
  }
  const keywords = extractTokens(`${q.searchKeyword ?? ''} ${q.sourceLabel ?? ''}`);
  return {
    categories,
    categoryLabels: categories.map((id) => NODE_BY_ID[id]?.label ?? id),
    corpusIds: new Set(q.anchors.map((a) => a.corpusId)),
    sections: new Set([q.chapterId]),
    pptRefs: [],
    keywords,
  };
}

export function findAllRelatedDsQuestions(
  missed: MockQuestion,
  allQuestions: MockQuestion[],
  excludeDedupeKeys: Set<string>,
  profileCache?: Map<string, DsClassificationProfile>,
): { triggerProfile: DsClassificationProfile; matches: RelatedDsMatch[] } {
  const getProfile = (q: MockQuestion) => {
    const cached = profileCache?.get(q.dedupeKey);
    if (cached) return cached;
    const p = classifyDsQuestion(q);
    profileCache?.set(q.dedupeKey, p);
    return p;
  };
  const triggerProfile = getProfile(missed);
  const triggerCatSet = new Set(triggerProfile.categories);
  const missedIsObj = isObjectiveQuestion(missed);
  const seen = new Set<string>(excludeDedupeKeys);
  seen.add(missed.dedupeKey);
  const matches: RelatedDsMatch[] = [];
  for (const cand of allQuestions) {
    if (seen.has(cand.dedupeKey)) continue;
    if (missedIsObj && !isObjectiveQuestion(cand)) continue;
    const cp = getProfile(cand);
    let score = 0;
    const reasons: string[] = [];
    const sharedCats = cp.categories.filter((c) => triggerCatSet.has(c));
    if (sharedCats.length > 0) {
      score += 44 * sharedCats.length;
      reasons.push(`同考点：${sharedCats.map((id) => NODE_BY_ID[id]?.label ?? id).join(' / ')}`);
    }
    if (cand.chapterId === missed.chapterId) score += 14;
    if (sharedCats.length > 0) {
      seen.add(cand.dedupeKey);
      matches.push({ question: cand, score, reasons });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  return { triggerProfile, matches: missedIsObj ? matches.slice(0, 12) : matches.slice(0, 16) };
}
