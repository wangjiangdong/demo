/* 大阿卡纳 22 张牌必要信息库：用于结合接口返回的牌名与正逆位给出精确解释 */
window.TAROT_DECK = [
  {
    num: 0, cn: "愚者", en: "The Fool", aliases: ["愚者", "傻瓜", "The Fool"],
    element: "风", astro: "天王星", symbol: "✦",
    keywords: ["全新开始", "自由", "勇气", "天真", "冒险"],
    upright: "愿意放下包袱迈出第一步，以开放心态迎接未知。此刻不必过度规划，信任直觉与生命力，新的旅程正在展开。",
    reversed: "过分冲动、逃避责任或害怕踏出舒适区；也可能因准备不足而鲁莽行事，需要先看清脚下再出发。",
    loveUp: "感情迎来轻松自在的新阶段，适合坦诚表达、自然相处，不急着定义关系。",
    loveRe: "容易一时兴起或犹豫不决，别把新鲜感误认成承诺，先确认彼此期待。",
    careerUp: "适合尝试新方向、转岗或开启副业，边做边学反而更有机会。",
    careerRe: "避免裸辞式冲动决定，把风险评估与基础准备补齐再行动。",
    adviceUp: "带上好奇，轻装上阵。", adviceRe: "慢一点，先确认方向再跳。"
  },
  {
    num: 1, cn: "魔术师", en: "The Magician", aliases: ["魔术师", "魔法师", "The Magician"],
    element: "风", astro: "水星", symbol: "∞",
    keywords: ["创造", "行动力", "资源齐备", "专注", "显化"],
    upright: "你已拥有达成目标所需的全部工具与能力，关键在于把想法落实为行动；清晰表达与专注会放大成果。",
    reversed: "能力被分散、拖延或自我怀疑；也可能存在夸大其词、手段不纯，需要回到真实实力与目标本身。",
    loveUp: "主动创造相处机会，用真诚与沟通把关系推向更明确的阶段。",
    loveRe: "别只靠话术经营关系，缺少实际行动会让信任慢慢流失。",
    careerUp: "适合提案、展示、启动项目，主动争取资源会获得回应。",
    careerRe: "同时开太多坑反而难产出，先收拢到一件最重要的事。",
    adviceUp: "现在就动手，你需要的都在手里。", adviceRe: "收起分心，把一件事做扎实。"
  },
  {
    num: 2, cn: "女祭司", en: "The High Priestess", aliases: ["女祭司", "女教皇", "祭司", "The High Priestess"],
    element: "水", astro: "月亮", symbol: "☾",
    keywords: ["直觉", "静观", "潜意识", "秘密", "内在智慧"],
    upright: "答案尚在表层之下，适合安静观察、倾听内心而非急着表态；保持边界，给信息更多浮现的时间。",
    reversed: "忽视直觉、被外界噪音牵着走，或刻意回避已经隐约知道的事实；也需要留意信息不透明。",
    loveUp: "关系里存在未说出口的感受，温柔倾听比追问更能靠近彼此。",
    loveRe: "别靠猜测消耗自己，也别藏起真实想法，适度坦诚更安心。",
    careerUp: "先做功课、默默积累，关键判断交给冷静的洞察力。",
    careerRe: "避免被传闻或片面信息带偏，核实后再下结论。",
    adviceUp: "静下来，你心里其实已经有答案。", adviceRe: "把模糊的顾虑说清楚。"
  },
  {
    num: 3, cn: "女皇", en: "The Empress", aliases: ["女皇", "皇后", "The Empress"],
    element: "土", astro: "金星", symbol: "♀",
    keywords: ["丰盛", "滋养", "美感", "母性", "收获"],
    upright: "创造与滋养的能量正旺，适合培育关系、作品或生活本身；允许自己享受温柔与被爱，成果会自然生长。",
    reversed: "付出过度而忽略自己、创造力卡住，或陷入依赖与占有；需要重新把照顾自己放回第一位。",
    loveUp: "关系进入温暖稳定的滋养期，适合制造仪式感与共同生活的小确幸。",
    loveRe: "别用过度付出换安全感，也别把爱变成控制。",
    careerUp: "创意、内容、审美相关事务顺遂，耐心打磨会有回报。",
    careerRe: "工作量或情绪透支，先休息再恢复产出。",
    adviceUp: "温柔地滋养自己，丰盛会随之而来。", adviceRe: "先照顾好自己，再照顾别人。"
  },
  {
    num: 4, cn: "皇帝", en: "The Emperor", aliases: ["皇帝", "The Emperor"],
    element: "火", astro: "白羊座", symbol: "♈",
    keywords: ["秩序", "责任", "边界", "掌控", "稳定"],
    upright: "需要建立清晰规则与长期结构，用理性和担当稳住局面；坚定边界会带来安全感与效率。",
    reversed: "过度控制、固执或缺乏自律；也可能被权威压迫，需要在坚持原则与保持弹性之间找平衡。",
    loveUp: "关系更看重承诺与可靠，明确的责任感会让对方安心。",
    loveRe: "别把关心变成支配，给彼此留出呼吸与选择的空间。",
    careerUp: "适合定制度、担主责、推进需要拍板的事项。",
    careerRe: "避免一言堂，听听团队意见会让结果更稳。",
    adviceUp: "立好边界，稳稳地承担。", adviceRe: "松一点手，秩序不等于控制。"
  },
  {
    num: 5, cn: "教皇", en: "The Hierophant", aliases: ["教皇", "教宗", "The Hierophant"],
    element: "土", astro: "金牛座", symbol: "♉",
    keywords: ["传统", "指引", "共识", "学习", "规范"],
    upright: "适合遵循成熟方法、向前辈或专业体系请教；在关系与团队里，共同价值观是稳定基石。",
    reversed: "被旧规矩束缚、不愿更新观念，或盲目迎合群体；可以温和地走出不符合自己的框架。",
    loveUp: "以认真态度看待关系，谈一谈彼此认同的相处方式与未来。",
    loveRe: "不必照搬别人的恋爱模板，适合你们的方式才最重要。",
    careerUp: "进修、考证、按流程推进都容易得到支持。",
    careerRe: "老办法效果变差时，允许自己尝试更灵活的方案。",
    adviceUp: "借力成熟经验，会少走弯路。", adviceRe: "忠于自己的判断，而非惯例。"
  },
  {
    num: 6, cn: "恋人", en: "The Lovers", aliases: ["恋人", "情人", "爱人", "The Lovers"],
    element: "风", astro: "双子座", symbol: "♊",
    keywords: ["结合", "选择", "价值观", "真诚", "共鸣"],
    upright: "心意相通、彼此吸引，也面临需要坦诚做出的选择；以真实价值观为准，关系会更有力量。",
    reversed: "摇摆不定、沟通错位或价值观分歧；先厘清自己真正要什么，再谈承诺。",
    loveUp: "感情升温、默契增强，适合确认心意与共同计划。",
    loveRe: "别在犹豫里消耗对方，诚实比勉强更有温度。",
    careerUp: "合作与结对顺利，关键在目标一致。",
    careerRe: "两份机会难以兼顾时，先做取舍再投入。",
    adviceUp: "选那个让你不必伪装的答案。", adviceRe: "先和自己对齐，再和别人对齐。"
  },
  {
    num: 7, cn: "战车", en: "The Chariot", aliases: ["战车", "The Chariot"],
    element: "水", astro: "巨蟹座", symbol: "♋",
    keywords: ["前进", "意志", "掌控方向", "突破", "速度"],
    upright: "目标明确、行动力强劲，把相互拉扯的力量收拢到同一方向就能快速推进；保持专注即可突破。",
    reversed: "方向失控、急躁冒进或动力分散；先停下来校准目的地，再重新加速。",
    loveUp: "主动推进关系、一起完成某个计划，会明显拉近距离。",
    loveRe: "别用进度条逼对方，先确认两人是否同向。",
    careerUp: "适合冲刺节点、争取项目与竞争场合。",
    careerRe: "莽撞容易翻车，先把节奏与资源安排好。",
    adviceUp: "握紧方向，坚定向前。", adviceRe: "先校准方向，再谈速度。"
  },
  {
    num: 8, cn: "力量", en: "Strength", aliases: ["力量", "Strength"],
    element: "火", astro: "狮子座", symbol: "♌",
    keywords: ["温柔的勇气", "耐心", "内在力量", "包容", "驯服"],
    upright: "真正的强大不是压倒对方，而是以温柔与耐心稳住局面、接纳自己的脆弱；柔韧比硬碰硬更有效。",
    reversed: "自我怀疑、情绪失控或硬撑到疲惫；允许自己示弱，重新累积底气。",
    loveUp: "用包容与稳定情绪接住彼此，关系会越来越有安全感。",
    loveRe: "别压抑委屈，也别靠忍耐硬撑，温柔地表达边界。",
    careerUp: "面对压力与复杂人际，耐心沟通比强势推进更奏效。",
    careerRe: "精力见底时先恢复，别靠意志力透支。",
    adviceUp: "温柔本身就是一种力量。", adviceRe: "先安抚自己，再去安抚局面。"
  },
  {
    num: 9, cn: "隐者", en: "The Hermit", aliases: ["隐者", "隐士", "The Hermit"],
    element: "土", astro: "处女座", symbol: "♍",
    keywords: ["独处", "内省", "沉淀", "寻觅答案", "提灯"],
    upright: "适合暂时抽离喧嚣、向内梳理；一个人安静厘清问题后，会带回更清晰、更踏实的判断。",
    reversed: "过度封闭、逃避人群或固执己见；适度向外求助，不必独自扛下所有。",
    loveUp: "需要一点个人空间沉淀感受，独处不等于疏远。",
    loveRe: "别把沉默变成冷处理，给对方一个可靠近的入口。",
    careerUp: "适合深耕、复盘、独立研究，安静积累会出成果。",
    careerRe: "闭门造车容易偏离需求，适时听听外部反馈。",
    adviceUp: "点一盏灯，先照亮自己的路。", adviceRe: "适度打开门，让光也照进来。"
  },
  {
    num: 10, cn: "命运之轮", en: "Wheel of Fortune", aliases: ["命运之轮", "命运", "Wheel of Fortune"],
    element: "火", astro: "木星", symbol: "♃",
    keywords: ["转机", "周期", "顺势而为", "机遇", "变化"],
    upright: "局面正在转动，意外的机会与转折开始出现；顺势把握节奏，比死守旧状态更明智。",
    reversed: "抗拒变化、反复卡在同一循环，或觉得被外部牵着走；先稳住自己，再等待下一次转动。",
    loveUp: "关系出现新的契机或阶段转换，顺其自然更容易遇见惊喜。",
    loveRe: "别把反复的摩擦都归给命运，主动沟通才能跳出循环。",
    careerUp: "行业或岗位出现转机，保持灵活、及时抓住窗口。",
    careerRe: "波动期先守稳基本盘，少做高危押注。",
    adviceUp: "顺着轮子的节奏，接住转机。", adviceRe: "稳住中心，变化自会过去。"
  },
  {
    num: 11, cn: "正义", en: "Justice", aliases: ["正义", "公正", "Justice"],
    element: "风", astro: "天秤座", symbol: "♎",
    keywords: ["公平", "因果", "理性", "承诺", "权衡"],
    upright: "以事实与理性权衡，付出与收获趋于对等；合同、约定与边界在此刻尤其需要被认真对待。",
    reversed: "偏颇、逃避责任或结果暂不透明；先自查动机与事实，再要求公平。",
    loveUp: "关系需要对等与坦诚，明确彼此的付出与期待会更稳。",
    loveRe: "别陷入算账式的争执，先说清感受与事实。",
    careerUp: "适合谈判、签约、复核与做客观决策。",
    careerRe: "避免情绪化评判，把依据补齐再下结论。",
    adviceUp: "如实权衡，对等的才长久。", adviceRe: "先回到事实，不急着定对错。"
  },
  {
    num: 12, cn: "倒吊人", en: "The Hanged Man", aliases: ["倒吊人", "倒吊男", "倒挂的人", "The Hanged Man"],
    element: "水", astro: "海王星", symbol: "♆",
    keywords: ["换个角度", "暂停", "取舍", "顿悟", "顺势放手"],
    upright: "主动暂停与换位思考，暂时放下执念反而看见新解法；这不是停滞，而是酝酿顿悟。",
    reversed: "无谓拖延、卡在牺牲感里不肯放手，或白白耗着；该收手时别继续耗。",
    loveUp: "换个视角看对方，关系里的小僵局可能豁然开朗。",
    loveRe: "别用单方面忍让换和平，该谈的还是要谈。",
    careerUp: "暂缓强推，重新审视流程与定位会有新发现。",
    careerRe: "长期停摆不是沉淀，需要设定一个重新行动的期限。",
    adviceUp: "倒过来看，答案也许就在对面。", adviceRe: "别再耗着，做一次明确的取舍。"
  },
  {
    num: 13, cn: "死神", en: "Death", aliases: ["死神", "Death"],
    element: "水", astro: "天蝎座", symbol: "♏",
    keywords: ["结束", "蜕变", "放下", "重启", "转化"],
    upright: "一个阶段真正落幕，旧模式腾出空间给新生；这不是损失，而是必要的蜕变与清理。",
    reversed: "舍不得结束、反复挽留已经变质的事物，导致迟迟无法向前；温柔地道别才能开始。",
    loveUp: "旧相处方式需要更新，或一段关系自然走到转换点。",
    loveRe: "别把习惯当舍不得，放手才腾得出新的可能。",
    careerUp: "适合结束无效项目、转型或彻底更新打法。",
    careerRe: "拖延告别只会消耗精力，先做减法。",
    adviceUp: "让该结束的结束，新的才会来。", adviceRe: "别怕翻篇，停留越久代价越大。"
  },
  {
    num: 14, cn: "节制", en: "Temperance", aliases: ["节制", "节欲", "Temperance"],
    element: "火", astro: "射手座", symbol: "♐",
    keywords: ["调和", "平衡", "耐心", "融合", "恰到好处"],
    upright: "把不同节奏、情绪与需求慢慢调和到恰到好处；不急不躁的融合会带来平顺与长久。",
    reversed: "失衡、过量或节奏忽快忽慢；需要在极端之间重新找回中间点，避免消耗。",
    loveUp: "彼此磨合渐入佳境，慢下来、给对方适配的步调最舒服。",
    loveRe: "别走极端，把节奏与期待拉回彼此都能持续的范围。",
    careerUp: "适合协调资源、跨团队配合与稳步推进。",
    careerRe: "顾此失彼时，先排好优先级再谈效率。",
    adviceUp: "慢慢调，恰好的节奏最稳。", adviceRe: "把失衡的部分拉回中间。"
  },
  {
    num: 15, cn: "恶魔", en: "The Devil", aliases: ["恶魔", "魔鬼", "The Devil"],
    element: "土", astro: "摩羯座", symbol: "♑",
    keywords: ["执念", "欲望", "束缚", "觉察", "松绑"],
    upright: "看清让自己上瘾或受困的链条：它可能是一段关系、习惯或执念；觉察到束缚，就已经有了松绑的钥匙。",
    reversed: "开始挣脱旧模式、恢复清醒；也可能仍在自我设限里反复拉扯，需要一次诚实的自我剖析。",
    loveUp: "强烈吸引里夹杂占有与控制，分清是心动还是依赖。",
    loveRe: "正在从不健康的相处里醒过来，别被愧疚再拴住。",
    careerUp: "留意过度绑定利益或高压环境，守住底线与自主权。",
    careerRe: "看清沉没成本，别被惯性继续绑架。",
    adviceUp: "锁链也许没锁死，先看清它。", adviceRe: "承认束缚，才能解开它。"
  },
  {
    num: 16, cn: "高塔", en: "The Tower", aliases: ["高塔", "塔", "The Tower"],
    element: "火", astro: "火星", symbol: "♂",
    keywords: ["突变", "破除", "真相", "重建", "震荡"],
    upright: "建立在不稳定基础上的结构被迅速掀开，带来冲击也带来真相；虽痛，却让后续重建有了真实地基。",
    reversed: "延期却未消除的危机，或内心抗拒必要的崩解；主动拆掉隐患比被动塌落更可控。",
    loveUp: "隐藏问题被摊开，关系需要一次彻底重建而非粉饰。",
    loveRe: "别把明显的裂缝继续糊住，早谈比晚爆更温和。",
    careerUp: "突发变动或方案推倒重来，先稳住核心再重建。",
    careerRe: "风险已在眼前，主动调整胜过侥幸等待。",
    adviceUp: "让不真实的倒下，真的才能立起来。", adviceRe: "主动拆掉隐患，别等它自己塌。"
  },
  {
    num: 17, cn: "星星", en: "The Star", aliases: ["星星", "星辰", "The Star"],
    element: "风", astro: "水瓶座", symbol: "♒",
    keywords: ["希望", "疗愈", "灵感", "平静", "信任"],
    upright: "风雨之后迎来清朗与疗愈，灵感与信心缓缓回升；保持温柔而坚定的相信，愿望正在被照亮。",
    reversed: "短暂失去方向感、信心低落或过度理想化；不必强迫自己立刻振作，先接住小小的光。",
    loveUp: "关系有修复与回暖的气息，真诚与柔软会让心重新靠近。",
    loveRe: "别用幻想替现实补洞，先给彼此真实的安抚。",
    careerUp: "适合恢复创作、梳理长期愿景，灵感逐步回流。",
    careerRe: "目标太大时先拆小，别被完美想象压住。",
    adviceUp: "慢慢来，光一直都在。", adviceRe: "先照顾好信心，再谈远方。"
  },
  {
    num: 18, cn: "月亮", en: "The Moon", aliases: ["月亮", "The Moon"],
    element: "水", astro: "双鱼座", symbol: "♓",
    keywords: ["潜意识", "朦胧", "不安", "梦境", "直觉"],
    upright: "眼前尚不完全清晰，情绪与想象容易被放大；先别急着定论，给事实与感受多一点时间沉淀。",
    reversed: "迷雾渐散、误解澄清，或终于愿意面对一直回避的焦虑；清晰度正在回来。",
    loveUp: "容易多想或试探，温柔确认胜过暗自揣测。",
    loveRe: "把不安说出口，很多猜测其实经不起核对。",
    careerUp: "信息尚不完整，先验证再决策，谨防误判。",
    careerRe: "迷雾正在散开，别在情况未明时仓促表态。",
    adviceUp: "别急着下结论，等雾散一点。", adviceRe: "把担心摊到光下核对。"
  },
  {
    num: 19, cn: "太阳", en: "The Sun", aliases: ["太阳", "The Sun"],
    element: "火", astro: "太阳", symbol: "☀",
    keywords: ["明朗", "喜悦", "成功", "坦荡", "活力"],
    upright: "能量与好消息都明朗起来，适合大方表达、分享成果；关系与事务都迎来被照亮的温暖阶段。",
    reversed: "喜悦被暂时遮住、过度乐观或迟迟不肯承认小问题；调整期待后，光仍会回来。",
    loveUp: "相处轻松明亮，适合公开心意、一起制造快乐回忆。",
    loveRe: "别为了维持完美而藏起小情绪，真实才更暖。",
    careerUp: "表现容易被看见，适合展示成果与争取机会。",
    careerRe: "收一收过度自信，把细节补齐更稳。",
    adviceUp: "大方地发光，也大方地开心。", adviceRe: "回到真实，光很快回来。"
  },
  {
    num: 20, cn: "审判", en: "Judgement", aliases: ["审判", "Judgement", "Judgment"],
    element: "火", astro: "冥王星", symbol: "♇",
    keywords: ["觉醒", "召唤", "复盘", "重生", "回应"],
    upright: "一次重要的回望与觉醒：看清过往经历的意义，回应内心真正的召唤，做出更高维度的决定。",
    reversed: "自我苛责、迟迟不肯复盘或害怕被评价；放下审判自己的尺子，才能轻装回应新阶段。",
    loveUp: "关系走向更成熟的定性，适合认真谈一谈过去与未来。",
    loveRe: "别用旧账反复定罪，给彼此一次重新回应的机会。",
    careerUp: "适合总结复盘、重新定位，迎来关键转折。",
    careerRe: "别被自我怀疑卡住，先允许自己重新开始。",
    adviceUp: "回应那个一直召唤你的声音。", adviceRe: "先放过自己，再谈结论。"
  },
  {
    num: 21, cn: "世界", en: "The World", aliases: ["世界", "The World"],
    element: "土", astro: "土星", symbol: "♄",
    keywords: ["圆满", "完成", "整合", "阶段收官", "辽阔"],
    upright: "一个完整周期圆满收官，所有经历被整合为底气；值得庆祝，也正站在通往更大世界的门口。",
    reversed: "差最后一步却迟迟未收尾，或觉得目标达成后仍空落；补上结尾，才能真正开启下一章。",
    loveUp: "关系进入稳定圆满的阶段，适合确认长期承诺或共同规划。",
    loveRe: "别在临门一脚时犹豫，把未说出口的话补完。",
    careerUp: "项目收官、成果落地，适合复盘并规划下一程。",
    careerRe: "收好尾、做好交接，才能安心迈向新目标。",
    adviceUp: "为这一段画上句号，再出发。", adviceRe: "把最后的结补上，圆满才完整。"
  }
];

window.findTarotCard = function (nameCn, nameEn) {
  var normalize = function (s) {
    return String(s || "").toLowerCase().replace(/[\s()（）·\-_]/g, "");
  };
  var cn = normalize(nameCn), en = normalize(nameEn);
  for (var i = 0; i < window.TAROT_DECK.length; i++) {
    var c = window.TAROT_DECK[i];
    var names = [c.cn, c.en].concat(c.aliases).map(normalize);
    if (names.indexOf(cn) !== -1 || (en && names.indexOf(en) !== -1)) return c;
  }
  for (var j = 0; j < window.TAROT_DECK.length; j++) {
    var card = window.TAROT_DECK[j];
    var all = [card.cn, card.en].concat(card.aliases).map(normalize);
    for (var k = 0; k < all.length; k++) {
      if (all[k] && ((cn && cn.indexOf(all[k]) !== -1) || (en && en.indexOf(all[k]) !== -1))) return card;
    }
  }
  return null;
};
