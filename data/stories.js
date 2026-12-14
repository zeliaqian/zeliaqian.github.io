// Zelia's Space — Compact Serpentine S-Curve 6-Station Journey Map Data
// Edit any station's text, tags, or add image URLs here anytime!

export const MAP_BOUNDS = { x0: -68, x1: 72, z0: -52, z1: 52 };

// Compact S-shaped serpentine main path (every bend has generous clearance from buildings & trees):
// 01 Hangzhou Gongshu (bottom-left) -> 02 Fuyang (bottom-center) -> curves up-left ->
// 03 Nanjing (mid-left) -> curves right -> 04 Hangzhou Internship (center-right) ->
// Fork (east) -> crosses sea bridge south-east -> 05B Melbourne (far bottom-right)
export const MAIN_ROUTE = [
  [-28, 22],  // 0: 01 Hangzhou Gongshu
  [-16, 22],
  [-4, 20],
  [8, 17],    // 3: 02 Fuyang High School
  [14.5, 11],
  [9, 5],
  [-8, 5],
  [-18, 2],
  [-22, -4],  // 8: 03 Nanjing University
  [-14, -9],
  [-2, -9],
  [8, -7],    // 11: 04 Hangzhou Internship (Huahe HQ)
  [16, -7],
  [22, -7],   // 13: Graduation Fork!
  [26.5, 0],  // crossing paper sea bridge in a clean straight line
  [31, 7],
  [33, 16],   // 16: 05B Melbourne (UniMelb)
];

// Grey unwalkable branch from Fork [22, -7] -> JHU 555 Penn [33, -19]
export const JHU_GREY_ROUTE = [
  [22, -7],
  [26, -11],
  [30, -15],
  [33, -19],
];

export const FORK_POINT = [22, -7];

export const STATIONS = [
  {
    id: 'hangzhou',
    order: 1,
    age: '15岁之前',
    ageEn: 'Age <15',
    shortName: '杭州 · 拱墅',
    enName: 'Hangzhou · Gongshu',
    period: '15岁之前 · 高中之前',
    stageIndex: 0,
    routeIndex: 0,
    walkTarget: [-28, 22],
    mailboxPos: [-23.5, 17.5],
    mailboxColor: '#c45b47',
    miniMap: { x: 18, y: 80 },
    postmark: 'HANGZHOU · 拱墅',
    subtitle: '西湖柳影与运河畔的少年时光',
    badge: '成长起点',
    landmarks: ['杭州环球中心（西湖文化广场）', '西湖 · 三潭印月 & 雷峰塔', '柳树与梧桐'],
    summary: '在杭州拱墅与西湖的温柔水气里长大。这里是故事开始的地方，也是我最早认识城市轮廓与生活烟火的坐标。',
    sections: [
      {
        heading: '关于这段时光（占位 · 待你补充）',
        items: [
          '可以写下你在拱墅区附近的成长记忆、喜欢的街巷或校园片段。',
          '之后放入生活照片后，这里会展示成明信片相册卡片。',
        ],
      },
    ],
    tags: ['杭州拱墅', '西湖文化广场', '三潭印月', '成长起点'],
  },
  {
    id: 'fuyang',
    order: 2,
    age: '15–17岁',
    ageEn: 'Age 15–17',
    shortName: '杭州 · 富阳',
    enName: 'Fuyang High School',
    period: '15–17岁 · 高中三年',
    stageIndex: 1,
    routeIndex: 3,
    walkTarget: [8, 17],
    mailboxPos: [7.8, 12.8], // right beside the Fuyang High School main gate, completely off the road & clear of arrows!
    mailboxColor: '#d49a3a',
    miniMap: { x: 54, y: 74 },
    postmark: 'FUYANG · 富春江',
    subtitle: '浙江省富阳中学、水杉大道与富春江堤的晚风',
    badge: '高中时光',
    landmarks: ['浙江省富阳中学大门', '红白跑道操场与白色钟楼', '富春江观景堤 & 秋日水杉大道'],
    summary: '在富春江畔与鹳山脚下度过的高中三年。秋天笔直的橘红水杉大道、江堤边摇曳的垂柳，还有求真楼檐下的红灯笼。',
    sections: [
      {
        heading: '关于高中记忆（占位 · 待你补充）',
        items: [
          '可以记录你在富阳中学印象最深的瞬间、挚友故事或备考时光。',
          '随时可以在 site/data/stories.js 中替换成你的真实文字与照片。',
        ],
      },
    ],
    tags: ['富阳中学', '求真楼', '富春江', '水杉大道'],
  },
  {
    id: 'nanjing',
    order: 3,
    age: '18–22岁',
    ageEn: 'Age 18–22',
    shortName: '南京 · 大学',
    enName: 'Nanjing · B.Eng. AI',
    period: '18–22岁 · 人工智能（Top 5%）',
    stageIndex: 2,
    routeIndex: 8,
    walkTarget: [-22, -4],
    mailboxPos: [-25.8, -7.5],
    mailboxColor: '#4e8a84',
    miniMap: { x: 24, y: 42 },
    postmark: 'NANJING · 羊山公园',
    subtitle: '南京理工大学紫金学院 · 梧桐与地铁梅花标',
    badge: '优秀毕业生 Top 5%',
    landmarks: ['南理工紫金学院图书馆', '南京地铁 · 中医药大学·羊山公园站', '校园小湖与湖心桥 & 梧桐大道'],
    summary: '本科就读于南京理工大学紫金学院人工智能专业（专业绩点排名前 5%，优秀毕业生），担任 4 年班级团支书与院学生会干事，收获奖学金、三好学生与多项学科竞赛奖项。',
    sections: [
      {
        heading: '本科毕业设计 · 优秀答辩 & 金种子计划',
        items: [
          '《基于深度学习的水泵异常监测系统》（2026.02–2026.05）：针对工业小样本难题设计数据增强方案，将样本从约 60 条扩充至 750 条。',
          '系统对比时间注意力、Bi-LSTM、Bi-GRU 时序模型，最终方案准确率达 97.1%，并独立搭建 Vue 3 + Flask + MySQL 可视化监控平台。',
        ],
      },
      {
        heading: '竞赛与科研成果',
        items: [
          '2024 金砖国家技能创新大赛 · AI 算法设计与应用（组长）：带队完成智能循迹避障小车设计与开发，获优秀奖。',
          '2024 江苏省大创计划 · 人体行为识别（组员）：基于 ResNet50 迁移学习，结题优秀，获软件著作权（2024SR0819365）。',
        ],
      },
    ],
    tags: ['人工智能 Top 5%', 'Python / 深度学习', '羊山公园站', 'IELTS 7.0'],
  },
  {
    id: 'internship',
    order: 4,
    age: '22岁',
    ageEn: 'Age 22',
    shortName: '杭州 · 实习',
    enName: 'Hangzhou · AI PM & Builder',
    period: '22岁 · 产品实践与独立交付',
    stageIndex: 3,
    routeIndex: 11,
    walkTarget: [8, -7],
    mailboxPos: [12.5, -10.5],
    mailboxColor: '#cf6b42',
    miniMap: { x: 56, y: 38 },
    postmark: 'HANGZHOU · 运河职场',
    subtitle: 'AI 产品助理、数据分析与 3 款独立 ToB 产品落地',
    badge: '产品与独立交付',
    landmarks: ['华和控股集团总部大楼 · 杭州峰瞰智能科技有限公司', '运河草坡与现代办公楼'],
    summary: '从校园走进真实业务现场：兼具 AI 算法理解、App 上架合规、产品运营，以及深度使用 AI Coding 独立交付 ToB 产品 0→1 的完整落地能力。',
    sections: [
      {
        heading: '实习经历',
        items: [
          '杭州峰瞰智能科技有限公司 · 产品助理（2026.10–至今）：独立完成 Apple / 华为企业开发者认证与 iOS/鸿蒙双端上架合规；乌镇世界互联网大会 4 天现场地推与专访视频策划；主导 PeakNode 产品 PPT 33 版迭代与 Kickstarter 众筹拆解。',
          '凯捷咨询（Capgemini）· 数据分析助理 / 优秀实习生 Top 10%（2025.06–2025.08）：独立推进数字名片小程序腾讯云部署与微信过审；完成 Bonjour 竞品分析；为杭叉集团 CRM 上线做质量保障，用 pandas 排查 1,000+ 条异常数据。',
        ],
      },
      {
        heading: '独立交付 ToB 产品矩阵（水泵行业系列）',
        items: [
          '① 水泵销售报价与合同管理系统（Spring Boot 3 + Vue 3 + MySQL + Redis + FastAPI OCR）：打通询价→合同→回款全流程（23 张表、21 页面），已在两家企业并行上线使用。',
          '② 泵能效诊断小程序（JavaScript + 微信云开发）：3 个月沉淀 48 条诊断记录，将人工 30 分钟报告缩短至即时生成并支持 Excel 导出。',
        ],
      },
    ],
    tags: ['AI 产品经理', 'Claude Code / Cursor', '0→1 独立交付', '凯捷优秀实习生'],
  },
  {
    id: 'jhu',
    order: 5,
    age: '22岁',
    ageEn: 'Age 22',
    isGreyBranch: true,
    shortName: '美国 · JHU',
    enName: 'Johns Hopkins University',
    period: '22岁 · 分叉路口 · 未竟的灰色支线',
    stageIndex: 3,
    routeIndex: 13,
    walkTarget: [22, -7],
    lookAtPos: [31, -17],
    mailboxPos: [28.2, -13.5],
    mailboxColor: '#8d969e',
    miniMap: { x: 80, y: 18 },
    postmark: 'WASHINGTON, D.C. · 555 PENN',
    subtitle: 'Johns Hopkins University Bloomberg Center · 商业信息系统与人工智能硕士',
    badge: '分叉与转折',
    landmarks: ['JHU Bloomberg Center（555 Pennsylvania Ave 独栋大楼）', 'JHU 盾牌校徽铭牌', '美国国会大厦灰色剪影'],
    summary: '曾收获约翰斯·霍普金斯大学（Johns Hopkins University）商业信息系统与人工智能硕士（MSISAI）录取，却因签证被拒未能成行。小人停在分叉路口无法踏上这条灰色小路，但信箱依然亮着温柔的光，记录这段真实的转折。',
    sections: [
      {
        heading: '给这段转折的一封信（占位 · 待你补充）',
        items: [
          '有些路没能走上去，但准备的过程、拿到的录取和重新出发的勇气，都已经成为地图上不可替代的一部分。',
          '你可以在这里写下当时得知拒签与重新选择方向的心路历程。',
        ],
      },
    ],
    tags: ['Johns Hopkins University', 'MSISAI 录取', '人生分叉口'],
  },
  {
    id: 'melbourne',
    order: 6,
    age: '23岁+',
    ageEn: 'Age 23+',
    shortName: '澳大利亚 · 墨尔本',
    enName: 'Melbourne · UniMelb MSIS',
    period: '23岁+ · 信息系统硕士新篇章',
    stageIndex: 4,
    routeIndex: 16,
    walkTarget: [33, 16],
    mailboxPos: [35.4, 11.4], // unobstructed, directly to the left of Flinders St Station!
    mailboxColor: '#2c4c7c',
    miniMap: { x: 80, y: 74 },
    postmark: 'MELBOURNE · UNIMELB',
    subtitle: '墨尔本大学（The University of Melbourne）· 蓝花楹与电车',
    badge: '下一站 · 硕士启程',
    landmarks: ['Flinders Street Station 铜绿穹顶', 'Royal Exhibition Building & unimelb 标志', '浪漫紫色蓝花楹 & 复古电车'],
    summary: '跨过海湾与纸桥，即将前往墨尔本大学（The University of Melbourne）攻读信息系统硕士（MSIS）。在紫色蓝花楹与叮当电车声里，开启下一段探索。',
    sections: [
      {
        heading: '写给未来的墨尔本（占位 · 待你补充）',
        items: [
          '即将开启的信息系统硕士学习、对南半球生活与 AI 产品方向的新期待。',
          '未来也可以持续在这里更新你在墨尔本的新作品与日记！',
        ],
      },
    ],
    tags: ['墨尔本大学 MSIS', '蓝花楹 Jacaranda', 'Flinders Street', '新旅程'],
  },
];
