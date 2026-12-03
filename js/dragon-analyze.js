(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AstraDragonAnalyze = factory();
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';

  const domains = {
    weather_env: {
      label: '天气环境', priority: 8,
      patterns: [/天气|气温|体感温度|温差|下(?:暴雨|雨|雪)|刮风|出太阳|阴天|晴天|雨夹雪|太阳晒|有阵雨|雨停/gu, /秋裤|羽绒服|(?:零下)?[零一二两三四五六七八九十\d]+\s*(?:℃|度)(?!电)|几度|好冷|好热|冷不冷|热不热/gu],
      keywords: '天气 气温 预报 温差 冷 热 暖和 晒 雷阵雨 冰雹 雾霾 晴 阴 雨 雪 风',
      entities: '天气 气温 秋裤 羽绒服 体感温度 雷阵雨 冰雹 雾霾 阵雨 阳光 太阳 风力 天色 天空 风 雨 雪',
    },
    food_drink: {
      label: '饮食餐饮', priority: 10,
      patterns: [/奶茶|冰美式|[牛羊]肉面|火锅|外卖|餐[厅馆]|好吃|难吃|好喝|难喝|吃(?:饭|面|过|了)|喝(?:掉|过|了)|[喝吃][了过]?[一二两三\d]+[杯碗份]|(?:饿|饱)(?:了|得|死|坏)/gu, /咖啡|炸鸡|拉面|早餐|午饭|晚饭|点菜|菜单|味道|口味|买了.{0,6}(?:冰美式|拿铁|咖啡|奶茶|饼干|豆浆)/gu],
      keywords: '吃 喝 甜 咸 饿 菜 面 咖啡 奶茶 饼干 豆浆 蛋糕 盖饭',
      entities: '冰美式 拿铁 咖啡 奶茶 牛肉面 羊肉面 蛋糕 饼干 豆浆 火锅 外卖 餐厅 餐馆 炸鸡 拉面 早餐 午饭 晚饭 味道 口味 盖饭',
    },
    work_attendance: {
      label: '工作出勤', priority: 11,
      patterns: [/上班|上工|下班|打卡|请假|摸鱼|加班|迟到|考勤|排班|老板|改需求|开会|周报|汇报|晨会|会议|打工|同事/gu, /\bPPT\b|(?:提|接|改|提了|确认)需求/giu],
      keywords: '需求 公司 老板 工位 项目 同事 办公室',
      entities: 'PPT 周报 晨会 会议 考勤 排班 工位 老板 同事 加班 请假 上班 下班 需求 汇报 打卡',
    },
    study_exam: {
      label: '学习考试', priority: 10,
      patterns: [/作业|考试|复习|论文|上课|挂科|成绩|背单词|刷题|试卷|考研|期末|期中|答辩|课堂|考砸|及格/gu, /(?:留|写|交)[了过]?作业|(?:考|得)了.{0,4}分/gu],
      keywords: '老师 同学 学校 学习 读书 成绩 练习 题',
      entities: '作业 考试 论文 成绩 单词 试卷 答辩 期末 期中 课件 课程 老师 同学',
    },
    tech_code: {
      label: '代码技术', priority: 12,
      patterns: [/代码|接口|上线|部署|单测|回归|报错|构建|补丁|测试|卡了|修复|系统|手机|电脑|仓库|编译|配置|脚本/gu, /\b(?:bug|PR|commit|API|SQL|Git|CI)\b|(?:跑|过|挂)[了过]?(?:一轮)?(?:单测|测试)/giu],
      keywords: '提交 改动 故障 数据 服务 网页 屏幕 设备',
      entities: '代码 接口 单测 回归测试 测试 脚本 系统 手机 电脑 仓库 构建 补丁 配置 服务 数据 bug PR commit API SQL Git CI',
    },
    schedule_time: {
      label: '时间排期', priority: 5,
      patterns: [/工期|排期|耗时|多久|几天|几分钟|来得及|来不及|截止|几点|交付|预估|估时|\bDDL\b/giu, /多少(?:天|小时|分钟)|(?:何时|什么时候|周[一二三四五六日天]).{0,10}(?:交付|能交|做完)|(?:还要|至少|需要|大概)\s*[零一二两三四五六七八九十半\d]+\s*(?:个?小时|天|周)/gu],
      keywords: '时间 进度 日程 期限 计划 缓冲 约定 赶得上',
      entities: '工期 排期 截止时间 交付 日程 进度 期限 计划 时间 DDL',
    },
    relationship: {
      label: '关系情感', priority: 11,
      patterns: [/表白|暗恋|喜欢(?:你|她|他)|八卦|暧昧|谈恋爱|分手|约饭|回消息|抄(?:写)?歌词|搭讪|冷战|复合|约会/gu, /男朋友|女朋友|找对象|处对象|我对象|[已刚]读不回/gu],
      keywords: '对象 好感 见面 聊天 消息 情侣',
      entities: '男朋友 女朋友 对象 好感 消息 歌词 对方 他 她',
    },
    media_ai: {
      label: '内容与 AI', priority: 8,
      patterns: [/\bAI\b\s*(?:写|味|生成|鉴定|检测)|(?:鉴定|辨别|检测|判断|识别).{0,12}(?:\bAI\b|生成|机写)|人工智能|机器写|人写的|像不像.{0,8}(?:模型|AI)/giu, /文案|电影|电视剧|短剧|追剧|游戏|音乐|小说|设计|皮肤|画画|插画|剪辑|影片|视频/gu],
      keywords: '导演 歌 曲 画 书 剧 剧本 作品 演员',
      entities: 'AI 这段话 电影 电视剧 短剧 游戏 音乐 小说 设计 皮肤 插画 文案 剧本 视频 书 画',
    },
    health_rest: {
      label: '健康休息', priority: 10,
      patterns: [/睡觉|睡着|熬夜|失眠|早起|自然醒|感冒|头[痛疼]|发烧|跑步|健身|锻炼|咳嗽|午睡|睡不着|睡眠|鼻塞|眼睛疼/gu, /困(?:死|了|得|到)|好困|很困|起床|起不来|(?:去|开始)(?:跑步|健身|锻炼)/gu],
      keywords: '困 睡 疲劳 休息 症状 健康 运动 身体',
      entities: '睡眠 熬夜 失眠 头疼 头痛 感冒 发烧 咳嗽 午睡 跑步 健身 锻炼 休息 鼻塞',
    },
    shopping_money: {
      label: '消费购物', priority: 6,
      patterns: [/下单|打折|划算|退款|快递|外套|衣服|值不值|买(?:了|过|到)|卖(?:完|掉|光)|包邮|差价|折扣|购物|尺码|退货|售后/gu, /(?:太|真|有点)(?:贵|便宜)|[买卖][了过]?[一二两三\d]+[件双套]/gu],
      keywords: '买 卖 贵 便宜 价格 商品 店铺 外卖',
      entities: '快递 外套 衣服 鞋子 商品 价格 折扣 订单 购物车 尺码 退款 退货 售后',
    },
    travel_commute: {
      label: '出行通勤', priority: 9,
      patterns: [/地铁|公交|打车|堵车|晚点|出差|旅[游行]|机票|高铁|出门|回家|航班|车站|火车|通勤|换乘|末班车|动车/gu, /(?:赶|上|坐|乘)[了过]?车|[火机]车站|到站|误点/gu],
      keywords: '车票 机场 车站 行李 路况 马路 列车',
      entities: '地铁 公交 航班 高铁 动车 火车 列车 机票 车票 机场 车站 末班车 出差 路况',
    },
    home_daily: {
      label: '宠物居家', priority: 8,
      patterns: [/猫主子|喵星人|小狗|小猫|狗子|宠物|打扫|做饭|洗碗|收拾|快递柜|房间|家里|铲屎|猫砂|吸尘|扫地|家务|喂猫|喂狗|黑猫|橘猫/gu, /[粘黏]人|取快递|快递(?:到了|被放)/gu],
      keywords: '猫 狗 快递 阳台 客厅 厨房 地板 垃圾 家里',
      entities: '猫主子 小狗 小猫 狗子 橘猫 黑猫 宠物 快递柜 快递 房间 家里 猫砂 阳台 客厅 厨房 地板 家务 猫 狗',
    },
    generic: { label: '中性通用', priority: 0, patterns: [], keywords: '', entities: '' },
  };

  const polarityLabels = { positive: '正面', negative: '负面', neutral: '中性' };
  const actLabels = {
    evaluation: '评价', action_done: '已完成', action_plan: '计划',
    question: '提问', negation_refusal: '抗拒', statement: '陈述',
  };
  const confidenceLabels = { high: '高', medium: '中', low: '低' };
  const quoted = /“[^”]*”|「[^」]*」|『[^』]*』|‘[^’]*’|"[^"\r\n]*"|`[^`]*`/gu;
  const singleKeywordGuards = {
    吃: /吃惊|吃力|吃亏|吃紧|吃透|吃掉内存/gu,
    喝: /喝彩|喝令/gu,
    甜: /甜言蜜语/gu,
    面: /桌面|页面|面试|方面|上面|下面|对面|正面|负面|地面|表面|面板|门面|脸面|面向|面对|画面|面前|后面|里面|外面/gu,
    冷: /冷静|冷战|冷处理|冷知识|冷笑话|冷门|冷色|冷淡|冷启动|冷却/gu,
    热: /热门|热点|热搜|热情|热烈|热身|热心|热闹|热恋|热更新/gu,
    晒: /晒图|晒照|晒成绩|晒单/gu,
    晴: /晴子|晴雯/gu,
    阴: /阴影|阴谋|阴阳|阴差阳错/gu,
    风: /风格|风味|风向标|风评|风波|风扇|风险|作风|风景/gu,
    书: /书面|说明书|书包|书桌|证书|书架/gu,
    画: /画面|画风|画蛇添足/gu,
    剧: /剧烈|剧痛|加剧/gu,
    题: /问题|主题|话题|选题|标题|题材|提题/gu,
    困: /困难|困惑|困住|困境|围困/gu,
    睡: /睡袋|睡衣/gu,
    猫: /猫眼|猫腻|熊猫/gu,
    狗: /单身狗|走狗|狗血/gu,
    卖: /卖关子|卖萌|卖力/gu,
    贵: /贵姓|贵公司|贵方|宝贵/gu,
  };
  const timing = '(?:(?:大前天|后天|前天|昨天|昨日|今天|今日|明天|明日|今晚|昨晚|这周|本周|下周|上周|这个周末|周末|(?:星期|礼拜|周)[一二三四五六日天])(?:凌晨|早上|上午|中午|下午|傍晚|晚上|夜里)?|下班后|上班前|这会儿|刚刚|刚才|现在|一会儿|凌晨|早上|上午|中午|下午|傍晚|晚上|夜里|刚(?=买|写|发|吃|睡|下|交|喝|收|到|上|跑|看|说|做|领|拿|洗|换|问|完成|结束|听|约|接|拍|回))';
  const clock = '(?:[0-2]?\\d[:：][0-5]\\d(?:[:：][0-5]\\d)?|[零〇一二两三四五六七八九十半\\d]+[点时](?:[零〇一二两三四五六七八九十半\\d]+(?:分)?)?(?:左右)?|[零〇一二两三四五六七八九十半\\d]+(?:月[零〇一二两三四五六七八九十\\d]+[日号]|[日号]))';
  const timePattern = new RegExp('(?:' + timing + '(?:\\s*' + clock + ')?|' + clock + ')(?:前|后|起|为止)?', 'gu');
  const durationPattern = /工期|排期|耗时|多久|几天|几点|来得及|来不及|截止|估时|预估|倒计时|何时|什么时候|\bDDL\b|(?:大概|至少|还要|需要|等|用|花|再)\s*[一二两三四五六七八九十半\d]+\s*(?:分钟|个?小时|天|周)/iu;
  const polarQuestion = /冷不冷|热不热|好不好(?:喝|吃|看)?|贵不贵|顺不顺利|开不开心|值不值|要不要|舒不舒服|喜不喜欢/gu;
  const negatingPrefix = /(?:并非|不是|没有|没那么|不算|称不上|谈不上|未必|不怎么|不太|一点也不|不|(?:^|[，。！？我你])别)\s*$/u;

  const strongDistress = /心烦|好烦|好累|好难受|受不了|崩溃|想哭|不开心|压力(?:太|很|好)?大|委屈|焦虑|撑不住|挺烦|挺累|(?:^|[，,])(?:烦|累|难受)(?:了|啊|呀|死了|$)/u;
  const evaluationLexicon = /好喝|好吃|难喝|难吃|喝不惯|吃不惯|好看|难看|好玩|不好|没问题|有问题|没事|不卡|不冷|不热|不累|不烦|不困|不饿|不贵|不舒服|不开心|不顺利|不满意|不划算|不错|给力|真香|满意|值得|合适|顺利|舒服|划算|[粘黏]人|自然醒|绝了|无聊|轻松|开心|失望|难受|崩溃|糟糕|惊艳|流畅|好评|好转|好听|喜欢|烦|累|贵|便宜|困|冷|热|暖和|赞|好(?!像|好|几|在|比|一|些|多|不容易|意思|了吧|的)/u;
  const positive = /自然醒|真香|没(?:啥|什么|有)?问题|没事|不(?:会|觉得)?(?:冷|热|累|烦|困|饿|卡|贵|难吃|难喝|难看|无聊|糟糕)|不错|不赖|没白(?:买|等)|拿下|好(?:喝|吃|看|玩|听|评|转)|开心|顺利|舒服|划算|[粘黏]人|绝了|轻松|流畅|满意|惊艳|值得|喜欢|暖和|成功|及格|准点|给力|合适|便宜|靠谱|进步|点赞|真赞|(?:^|(?<=[很真挺更还都太最特比较非常实在，,]))好(?!像|好|几|在|比|一|些|多|不容易|意思|的|点|奇|处|友|人|事|学|心|感|评|转)|好(?=[。！!呀啊呢]|$)|(?:^|(?<=[真很挺]))赞(?=[。！!呀啊呢]|$)/gu;
  const negative = /不(?!过|但|仅|必|光|止|小心|一会|同|见得)(?:再|太|怎么|是很|够|那么|怎么能)?(?:好(?!像|好)|开心|顺利|舒服|喜欢|想|愿意|满意|划算|合适|及格|流畅|轻松|给力)|没(?:有)?(?:考好|及格|睡好|写完|买到|赶上|通过)|受不了|难吃|难喝|难看|吃不惯|喝不惯|难受|崩溃|心烦|无聊|头[痛疼]|感冒|发烧|坏了|报错|晚点|加班|改需求|卖(?:完|光)了|写不完|做不完|来不及|睡不着|堵车|失眠|失望|糟糕|失败|挂科|考砸|卡了|有问题|[又好很太挺真够更]?(?:烦(?!恼者|请)|累(?!积|计)|贵(?!州|方|公司|姓))|(?:太|好|真|很|特别|有点)(?:冷|热|困|咸|甜)|(?:冷|热|困)(?:死|坏)了/gu;
  const question = /[？?]|是不是|能不能|要不要|行不行|值不值|好不好|冷不冷|热不热|有没有|可不可以|是否|怎么(?:办|样|才|会|看|走|做|说|写)|为什么|何时|几(?:时|点|天|度|个)|多少|哪(?:个|种|里|天|儿)|多久|谁(?:写|来|去|说)|该不该|(?:吗|么|呢)[。！!…]*$|(?:是|选|买|吃|喝|去).{1,20}还是.{1,25}$/u;
  const refusal = /不(?:太|怎么|再)?(?:想(?!到|起)|愿意?|打算|考虑|接受|同意|准备)|拒绝|别让我|(?:^|[我你])不要(?!紧|脸)|(?:^|[我你])不去/u;
  const plan = /准备|打算|计划|约好|预计|拟定|想去|将要|会在|要在|留到|待会儿|明(?:天|日).{0,14}(?:把|将|发|给|交|上线|部署|去|来|能上|要|提|到)|后天.{0,12}(?:去|来|会|发|要)|一会儿.{0,9}(?:去|来|发|把)|(?:下午|晚上|周[一二三四五六日]).{0,12}(?:把|将|再|要|发|给)/u;
  const completed = /^(?:已经|刚刚|刚才|刚).{1,}|[买喝吃做发交写改修跑查测扫寄领收订签看听说拍借](?:完|好|掉|到了|过|了)|完成了|[送滚拿放搬跑推摔倒走](?:到|进|出|回|上|下来).{0,16}了|(?:起床|回家|到站|上线|部署|安顿|下单|到家|起飞|降落|更新|及格)(?:了|完)|已(?:经)?(?:完成|提交|部署|更新|下单|写完|收拾|送到)/u;
  const nounStarts = /^(?:这|那|该|我家|他家|她家|我手里|我桌上|我们家|家里|桌子上|桌上|地上|架子上|左边|右边|门外|门前|窗外|河边|路边)[^，。；！？\r\n]{1,20}$/u;
  const subjectEnd = /突然|终于|已经|准备|打算|大概|可能|应该|竟然|似乎|真|很|太|好(?=[冷热烦累吃喝玩看听])|有点|特别|不想|不愿|不太|不怎么|不够|不(?=[好冷热烦累贵顺值开划])|[滚掉跑走飞滑摔钻跳飘移落爬](?:到|进|出|回|上|下|在|落|走|开|了)|[贴放摆停](?:在|到|上|进|好|了)|(?:写|交|发|做|买|喝|吃|修|改|跑|看)(?:完|好|了|过|到)|是|有|没|挺|被|坏了|报错|晚点|变得|超时|卖完了|自然醒|[粘黏]人|失眠|像是|像不像|好喝|好吃|无聊|舒服|划算|难受|难吃|下雨|涨价|降价|迟到|挂科|顺利|满意/u;
  const ambiguity = /^(?:我|你|他|她|它|我们|你们|他们|她们|有|没|谁|这是|那是|这样|那样|还是|或者|不是|无论|关于|某个|不知道|感觉|原来|只是|上面|下面)$/u;
  const pronoun = /^(?:他们|她们|我们|你们|它们|我|你|他|她|它)(?=$|[^家妈爸哥姐弟妹的队校这那司友])/u;
  const entityLists = Object.fromEntries(Object.entries(domains).map(([id, info]) => [
    id, info.entities.split(' ').filter(Boolean).sort((a, b) => b.length - a.length),
  ]));

  function hideQuotes(input) {
    return input.replace(quoted, (match) => ' '.repeat(match.length));
  }

  function matchDomain(input, id, info) {
    const found = new Map();
    for (const pattern of info.patterns) {
      for (const match of input.matchAll(pattern)) {
        const term = match[0];
        found.set(term, { term, weight: 2 + Math.min(2, Math.floor(term.length / 4)), type: 'pattern' });
      }
    }
    for (const word of info.keywords.split(' ').filter(Boolean)) {
      if ([...found.keys()].some((term) => term.includes(word))) continue;
      const guard = singleKeywordGuards[word];
      if ((guard ? input.replace(guard, '') : input).includes(word)) {
        found.set(word, { term: word, weight: 1, type: 'keyword' });
      }
    }
    const matched = [...found.values()];
    return { id, score: matched.reduce((sum, hit) => sum + hit.weight, 0), matched, priority: info.priority };
  }

  function topic(input) {
    // A final classification question scopes earlier examples.
    const override = input.match(/(?:^|[，。！？,])[^，。！？,]{0,14}(?:(?:AI|人工智能|机器)\s*写(?:的)?[^，。]{0,9}(?:还是|吗|么|不)|谁写的|人写的还是\s*AI)/iu);
    if (override && /AI|人工智能|机器/iu.test(override[0])) {
      return { winner: matchDomain(override[0], 'media_ai', domains.media_ai), confidence: 'high' };
    }
    const candidates = Object.entries(domains).filter(([id]) => id !== 'generic')
      .map(([id, info]) => matchDomain(input, id, info))
      .sort((a, b) => b.score - a.score || b.priority - a.priority);
    const [first, second] = candidates;
    if (!first.score) return { winner: { id: 'generic', matched: [] }, confidence: 'low' };
    const strong = first.matched.some(({ type }) => type === 'pattern');
    const confidence = first.score >= 4 || (strong && first.score > second.score) ? 'high'
      : strong || first.score > 1 ? 'medium' : 'low';
    return { winner: first, confidence };
  }

  function sentiment(visible, speechAct) {
    const input = speechAct === 'question' ? visible.replace(polarQuestion, (phrase) => ' '.repeat(phrase.length)) : visible;
    const blocked = (index) => negatingPrefix.test(input.slice(Math.max(0, index - 8), index));
    const hits = [];
    for (const [direction, pattern] of [['negative', negative], ['positive', positive]]) {
      for (const { 0: word, index } of input.matchAll(pattern)) hits.push({ direction, word, index });
    }
    hits.sort((a, b) => a.index - b.index || b.word.length - a.word.length);
    let end = -1;
    let score = 0;
    let last = 'neutral';
    for (const { direction, word, index } of hits) {
      if (index < end) continue;
      end = index + word.length;
      last = blocked(index) ? (direction === 'positive' ? 'negative' : 'positive') : direction;
      score += last === 'positive' ? 1 : -1;
    }
    return score > 0 ? 'positive' : score < 0 ? 'negative' : last;
  }

  function speech(input, time) {
    if (question.test(input) || /贵不贵|顺不顺利|开不开心|舒不舒服|喜不喜欢/u.test(input)) return 'question';
    if (refusal.test(input)) return 'negation_refusal';
    if (plan.test(input) || (/明|后天|周末|下午|点/u.test(time) && /把.{1,35}(?:发|给|送|交|放)/u.test(input))) return 'action_plan';
    if (completed.test(input)) return 'action_done';
    if (evaluationLexicon.test(input)) return 'evaluation';
    return 'statement';
  }

  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', { granularity: 'grapheme' }) : null;
  function graphemeShort(text, limit = 22) {
    const chars = segmenter ? Array.from(segmenter.segment(text), ({ segment }) => segment) : Array.from(text);
    return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : text;
  }

  function findEntity(text, visible, domain) {
    const prefix = visible.match(pronoun)?.[0] ?? '';
    const start = visible.slice(prefix.length).trimStart();
    const base = visible.length - start.length;
    const split = start.search(subjectEnd);
    if (split > 0) {
      const subject = text.slice(base, base + split).trim();
      const reasonable = subject.length <= 22 && !ambiguity.test(subject)
        && !/^[的把对将为]/u.test(subject) && !/[，,。！？；\n]/u.test(subject);
      if (reasonable && (nounStarts.test(subject) || entityLists[domain].includes(subject)
          || !prefix && /^[\p{Script=Han}]{2,10}$/u.test(subject)
          && !/^(?:去|想|要|能|从|说|问|走|如何|怎么|抄|喜欢|想要)/u.test(subject))) {
        return { entity: subject, subject, prefix, predicate: text.slice(base + split).trim() };
      }
    }
    const candidates = entityLists[domain].map((name) => ({
      name, offset: /^[A-Za-z]+$/u.test(name) ? visible.search(new RegExp('\\b' + name + '\\b', 'iu')) : visible.indexOf(name),
    })).filter(({ offset, name }) => offset >= 0
      && (!singleKeywordGuards[name] || visible.replace(singleKeywordGuards[name], '').includes(name)))
      .sort((a, b) => Number(b.offset === base) - Number(a.offset === base)
        || Number(a.name.length === 1) - Number(b.name.length === 1) || a.offset - b.offset || b.name.length - a.name.length);
    for (const { name, offset } of candidates) {
      const object = text.slice(offset, offset + name.length);
      const modifier = visible.slice(0, offset).match(/(?:这|那)(?:家|杯|碗|份|件|条|部|个|本|款|只|班|次|段)?$/u)?.[0] ?? '';
      const entity = modifier + object;
      const tail = text.slice(offset + name.length).trim();
      if (offset === base && tail && !/^[，,。！？；]/u.test(tail)) {
        return { entity, subject: object, prefix, predicate: tail };
      }
      const move = /^(?:把|将)(.+?)(发(?:给)?|交(?:给)?|送(?:给)?|放(?:在|到)?|递(?:给)?|拿(?:给|到)?|带(?:给|到)?)(.+)$/u.exec(text.slice(base));
      const predicate = move ? move[2] + move[3] : text.slice(base).trim() || text;
      return { entity, subject: '', prefix, predicate };
    }
    return { entity: '这件事', subject: '', prefix, predicate: text.slice(base).trim() || text };
  }

  function analyze(text) {
    const input = String(text ?? '').trim();
    const surface = input.replace(/[，,。！？!?；;…\s]+$/u, '');
    const visible = hideQuotes(surface);
    const { winner, confidence } = topic(visible);
    const times = [...visible.matchAll(timePattern)];
    const timeExpr = times[0]?.[0] ?? '';
    const speechAct = speech(hideQuotes(input), timeExpr);
    const polarity = sentiment(visible, speechAct);
    const initial = visible.match(pronoun)?.[0] ?? '';
    const timeStart = times[0]?.index ?? -1;
    const timeLeading = visible[timeStart + timeExpr.length] !== '的'
      && (timeStart === 0 || timeStart === initial.length && Boolean(initial));
    const showTime = timeLeading ? timeExpr : '';
    const withoutTime = showTime ? surface.slice(0, timeStart) + surface.slice(timeStart + showTime.length) : surface;
    const slots = findEntity(withoutTime, hideQuotes(withoutTime), winner.id);
    const domainLabel = domains[winner.id].label;
    const distress = visible.match(strongDistress);
    const hasEmotionDistress = polarity === 'negative' && Boolean(distress)
      && !negatingPrefix.test(visible.slice(Math.max(0, distress.index - 8), distress.index));
    const hasTimeSignal = times.some(([value]) => value !== '刚') || durationPattern.test(visible);
    const rationale = [
      domainLabel, polarityLabels[polarity] + actLabels[speechAct],
      '置信度' + confidenceLabels[confidence], '对象：' + slots.entity,
    ];
    return {
      domain: winner.id, domainLabel, confidence, matched: winner.matched,
      polarity, speechAct, timeExpr, entity: slots.entity, predicate: slots.predicate,
      surfaceShort: graphemeShort(surface), hasEmotionDistress, hasTimeSignal, rationale,
      syntax: {
        surface, withoutTime, timeLeading, timeAfterPronoun: timeLeading && timeStart > 0,
        subject: slots.subject, prefix: slots.prefix, terminal: input.slice(surface.length),
      },
    };
  }

  return { analyze, domains, graphemeShort };
});
