(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dragon-lexicon'), require('./dragon-memes'));
  } else {
    root.AstraDragonAnalyze = factory(root.AstraDragonLexicon, root.AstraDragonMemes);
  }
})(typeof window === 'object' ? window : globalThis, function (lexicon, memeEngine) {
  'use strict';

  const { quotedSpans, literalSpans } = lexicon;
  const { findMemes, domainsByTerm } = memeEngine;

  const domains = {
    weather_env: {
      label: '天气环境', priority: 8,
      patterns: [/天气|气温|体感温度|温差|下(?:暴雨|雨|雪)|刮风|出太阳|阴天|晴天|雨夹雪|太阳晒|有阵雨|雨停/gu, /秋裤|羽绒服|(?:零下)?[零一二两三四五六七八九十\d]+\s*(?:℃|度)(?!电)|几度|好冷|好热|冷不冷|热不热/gu],
      keywords: '天气 气温 预报 温差 冷 热 暖和 晒 雷阵雨 冰雹 雾霾 晴 阴 雨 雪 风',
      entities: '天气 气温 秋裤 羽绒服 体感温度 雷阵雨 冰雹 雾霾 阵雨 阳光 太阳 风力 天色 天空 风 雨 雪 台风 暴雨 湿度 气压 倒春寒 寒潮 防晒',
    },
    food_drink: {
      label: '饮食餐饮', priority: 10,
      patterns: [/奶茶|冰美式|[牛羊]肉面|火锅|外卖|餐[厅馆]|好吃|难吃|好喝|难喝|吃(?:饭|面|过|了)|喝(?:掉|过|了)|[喝吃][了过]?[一二两三\d]+[杯碗份]|(?:饿|饱)(?:了|得|死|坏)/gu, /咖啡|炸鸡|拉面|早餐|午饭|晚饭|点菜|菜单|味道|口味|买了.{0,6}(?:冰美式|拿铁|咖啡|奶茶|饼干|豆浆)/gu],
      keywords: '吃 喝 甜 咸 饿 菜 面 咖啡 奶茶 饼干 豆浆 蛋糕 盖饭',
      entities: '冰美式 拿铁 咖啡 奶茶 牛肉面 羊肉面 蛋糕 饼干 豆浆 火锅 外卖 餐厅 餐馆 炸鸡 拉面 早餐 午饭 晚饭 味道 口味 盖饭 馄饨 饺子 炸串 冰淇淋 螺蛳粉 夜宵 肠粉 堂食',
    },
    work_attendance: {
      label: '工作出勤', priority: 11,
      patterns: [/上班|这班上得|上工|下班|(?:考勤|上下班|公司)打卡|请假|摸鱼|加班|迟到|考勤|排班|老板|改需求|开会|周报|汇报|晨会|会议|打工|同事/gu, /\bPPT\b|(?:提|接|改|提了|确认)需求/giu],
      keywords: '需求 公司 老板 工位 项目 同事 办公室',
      entities: 'PPT 周报 晨会 会议 考勤 排班 工位 老板 同事 加班 请假 上班 下班 需求 汇报 打卡 班味 工资 薪资 绩效 工牌 转正 裁员',
    },
    study_exam: {
      label: '学习考试', priority: 10,
      patterns: [/作业|考试|复习|论文|上课|挂科|成绩|背单词|刷题|试卷|考研|期末|期中|答辩|课堂|考砸|及格/gu, /(?:留|写|交)[了过]?作业|(?:考|得)了.{0,4}分/gu],
      keywords: '老师 同学 学校 学习 读书 成绩 练习 题',
      entities: '作业 考试 论文 成绩 单词 试卷 答辩 期末 期中 课件 课程 老师 同学 模考 毕业设计 补考 导师 学分 班主任 成绩单',
    },
    tech_code: {
      label: '代码技术', priority: 12,
      patterns: [/代码|接口|上线|部署|单测|回归|报错|构建|补丁|测试|卡了|修复|系统|手机|电脑|仓库|编译|配置|脚本/gu, /\b(?:bug|PR|commit|API|SQL|Git|CI)\b|(?:跑|过|挂)[了过]?(?:一轮)?(?:单测|测试)/giu],
      keywords: '提交 改动 故障 数据 服务 网页 屏幕 设备',
      entities: '代码 接口 单测 回归测试 测试 脚本 系统 手机 电脑 仓库 构建 补丁 配置 服务 数据 bug PR commit API SQL Git CI 数据库 客户端 单元测试 环境变量 控制台 缓存 容器 编译器',
    },
    schedule_time: {
      label: '时间排期', priority: 5,
      patterns: [/工期|排期|耗时|多久|几天|几分钟|来得及|来不及|截止|几点|交付|预估|估时|\bDDL\b/giu, /多少(?:天|小时|分钟)|(?:何时|什么时候|周[一二三四五六日天]).{0,10}(?:交付|能交|做完)|(?:还要|至少|需要|大概)\s*[零一二两三四五六七八九十半\d]+\s*(?:个?小时|天|周)/gu],
      keywords: '时间 进度 日程 期限 计划 缓冲 约定 赶得上',
      entities: '工期 排期 截止时间 交付 日程 进度 期限 计划 时间 DDL 里程碑 时间表 交付日 可用窗口 优先级 预约时间',
    },
    relationship: {
      label: '关系情感', priority: 11,
      patterns: [/表白|暗恋|喜欢(?:你|她|他)|八卦|暧昧|谈恋爱|分手|约饭|回消息|抄(?:写)?歌词|搭讪|冷战|复合|约会/gu, /男朋友|女朋友|找对象|处对象|我对象|[已刚]读不回/gu],
      keywords: '对象 好感 见面 聊天 消息 情侣',
      entities: '男朋友 女朋友 对象 好感 消息 歌词 对方 他 她 初恋 知己 相亲 婚礼 纪念日 前任 结婚 闺蜜',
    },
    media_ai: {
      label: '内容与 AI', priority: 8,
      patterns: [/\bAI\b\s*(?:写|味|生成|鉴定|检测)|(?:鉴定|辨别|检测|判断|识别).{0,12}(?:\bAI\b|生成|机写)|人工智能|机器写|人写的|像不像.{0,8}(?:模型|AI)/giu, /文案|电影|电视剧|短剧|追剧|游戏|音乐|小说|设计|皮肤|画画|插画|剪辑|影片|视频/gu],
      keywords: '导演 歌 曲 画 书 剧 剧本 作品 演员',
      entities: 'AI 这段话 电影 电视剧 短剧 游戏 音乐 小说 设计 皮肤 插画 文案 剧本 视频 书 画 短视频 微电影 字幕 分镜 镜头素材 样片 插画师 海报',
    },
    health_rest: {
      label: '健康休息', priority: 10,
      patterns: [/睡觉|睡着|熬夜|失眠|早起|自然醒|感冒|头[痛疼]|发烧|跑步|健身|锻炼|咳嗽|午睡|睡不着|睡眠|鼻塞|眼睛疼/gu, /困(?:死|了|得|到)|好困|很困|起床|起不来|(?:去|开始)(?:跑步|健身|锻炼)/gu],
      keywords: '困 睡 疲劳 休息 症状 健康 运动 身体',
      entities: '睡眠 熬夜 失眠 头疼 头痛 感冒 发烧 咳嗽 午睡 跑步 健身 锻炼 休息 鼻塞 闹钟 体温 心率 瑜伽 门诊 眼疲劳 呼吸 步数',
    },
    shopping_money: {
      label: '消费购物', priority: 6,
      patterns: [/下单|打折|划算|退款|快递|外套|衣服|值不值|买(?:了|过|到)|卖(?:完|掉|光)|包邮|差价|折扣|购物|尺码|退货|售后/gu, /(?:太|真|有点)(?:贵|便宜)|[买卖][了过]?[一二两三\d]+[件双套]/gu],
      keywords: '买 卖 贵 便宜 价格 商品 店铺 外卖',
      entities: '快递 外套 衣服 鞋子 商品 价格 折扣 订单 购物车 尺码 退款 退货 售后 会员价 优惠券 物流 购物节 包裹 运费险 现货 尾款',
    },
    travel_commute: {
      label: '出行通勤', priority: 9,
      patterns: [/地铁|公交|打车|堵车|晚点|出差|旅[游行]|机票|高铁|出门|回家|航班|车站|火车|通勤|换乘|末班车|动车/gu, /(?:赶|上|坐|乘)[了过]?车|[火机]车站|到站|误点/gu],
      keywords: '车票 机场 车站 行李 路况 马路 列车',
      entities: '地铁 公交 航班 高铁 动车 火车 列车 机票 车票 机场 车站 末班车 出差 路况 登机牌 民宿 酒店 网约车 地铁线 车厢 路线',
    },
    home_daily: {
      label: '宠物居家', priority: 8,
      patterns: [/猫主子|喵星人|小狗|小猫|狗子|宠物|打扫|做饭|洗碗|收拾|快递柜|房间|家里|铲屎|猫砂|吸尘|扫地|家务|喂猫|喂狗|黑猫|橘猫/gu, /[粘黏]人|取快递|快递(?:到了|被放)/gu],
      keywords: '猫 狗 快递 阳台 客厅 厨房 地板 垃圾 家里',
      entities: '猫主子 小狗 小猫 狗子 橘猫 黑猫 宠物 快递柜 快递 房间 家里 猫砂 阳台 客厅 厨房 地板 家务 猫 狗 猫粮 猫爬架 猫窝 逗猫棒 散步牵引绳 垃圾袋 电表 冰箱',
    },
    internet_meme: {
      label: '全网热梗', priority: 4,
      patterns: [/互联网热梗|全网(?:刷屏|玩梗|爆火)|玩梗|谐音梗|这个梗|网络流行语|热梗出处/gu],
      keywords: '表情包 梗图 玩梗 抽象段子 互联网热评 迷因',
      entities: '表情包 梗图 热梗 段子 热评 网友 流行语',
    },
    bilibili_acg: {
      label: 'B站视频与二创', priority: 12,
      patterns: [/哔哩哔哩|bilibili|B\s*站|小破站|弹幕|番剧|鬼畜|投币|三连|字幕组|二次创作/giu, /追番|补番|看新番|动画二创|站内硬币|阿婆主|UP\s*主/giu],
      keywords: '投稿 自制 追更 二创 番剧 视频作者 视频投稿',
      entities: 'B站 哔哩哔哩 弹幕 番剧 UP主 阿婆主 三连 硬币 鬼畜 二创 投稿 收藏夹 字幕组 进度条',
    },
    livestream_drama: {
      label: '直播与查房', priority: 13,
      patterns: [/直播间|直播录屏|直播切片|直播推流|直播回放|弹幕起哄|开播提醒|开播通知|开播谣言|蹲开播|看直播|^(?:直播|切片)$/gu, /主播|(?<!(?:电视|电视剧|新剧|短剧|综艺|动画|新番|广播)[^，。！？\s]{0,12})[开停]播(?!出)|直播[^，。！？\s]{0,8}切片|(?:刷到|剪了|看个|看了|发了)(?:一段|一个)?切片/gu],
      keywords: '开播提醒 关注列表 直播预告 主播主页 查房切片 断流 下播 连麦 蹲直播 直播源 切片号 粉丝牌',
      entities: '康康 ZmjjKK 康神 主播 直播间 直播切片 直播录屏 直播回放',
    },
    truth_probe: {
      label: '核验与吃瓜博弈', priority: 9,
      patterns: [/原帖|爆料|当事人.{0,6}(?:回应|发声|澄清)|交叉核验|核验(?:真伪|来源|底牌|证据)|证据链|求锤|^瓜$|(?:来|有)(?:个|新|大)?瓜(?=[\s，。！？、；,.!?]|$)|蹲(?:个|后续)?瓜|(?:这|那)(?:个)?瓜(?:保真|有后续|的来源)/gu],
      keywords: '消息来源 原始证据 旁证 底牌 澄清帖 爆料帖 非官方爆料 真假待定 断章取义 多方说法 发言边界',
      entities: '原帖 底牌 爆料 当事人 证据链 聊天截图 旁证 消息源 事件线索 原始记录',
    },
    ai_circle: {
      label: 'AI 圈与大模型', priority: 13,
      patterns: [/大语言模型|(?:大|语言|开源|闭源|推理|扩散|多模态|生成)模型|模型(?:说|回|今天|权重|回复|输出|量化|上下文)|(?:这|该|本地)模型|上下文(?:窗口|满|爆|长度)|显存|微调|提示词|令牌配额/gu, /\b(?:LLM|LoRA|RAG|GGUF|GPT|Agent)\b|(?:请求|接口).{0,8}(?:限流|429)/giu],
      keywords: '聊天模型 权重 训练语料 开源权重 提示工程 采样 推理 算力',
      entities: '大语言模型 大模型 聊天模型 开源模型 生成模型 模型 上下文窗口 上下文 显存 权重 提示词 智能体 算力 LLM AI',
    },
    gaming_esports: {
      label: '游戏抽卡与电竞', priority: 10,
      patterns: [/排位|开黑|电竞|对局|上分|连跪|团灭|(?:这|上|下)把(?=稳|寄|赢|输|打|晋级)|抽卡|卡池|保底|单抽|十连|天梯|晋级赛|开荒副本/gu, /(?:打|玩|这[个款])游戏|抽(?:到|中|出了|到了).{0,6}(?:限定|角色|武器)/gu],
      keywords: '游戏 角色技能 赛季 排名 队友 任务掉落 抽奖概率',
      entities: '游戏 卡池 排位 对局 大保底 保底 段位 抽卡 电竞 战队 角色 队友 十连',
    },
    finance_invest: {
      label: '股市理财与投资', priority: 10,
      patterns: [/大盘|(?:大|(?<![A-Z])\b)A(?=股|又|跌|涨|绿|红|开|收|[，。！？\s]|$)|股市|股票|基金|理财|[涨跌]停|股价|净值|套牢|割肉|抄底|交易日|回撤|仓位/giu, /\b(?:ETF|REITs)\b|开盘|收盘|定投|收益率|止盈|止损/giu],
      keywords: '投资 涨跌 亏损 收益 股东 分红 资金 交易所',
      entities: '大A 股市 股票 基金 大盘 A股 交易日 股价 净值 仓位 收益 ETF 投资 账户',
    },
    mindset_chill: {
      label: '心态反内耗与松弛', priority: 6,
      patterns: [/反内耗|自我和解|自我接纳|放过自己|心态放平|缓口气|减少精神消耗|暂时卸下压力/gu],
      keywords: '情绪松弛 自我关怀 心理负荷 自我安抚 自我苛责 反复自责 心态调整 精神消耗 心理减压',
      entities: '情绪 心态 压力 精力 日常节奏 心理负担',
    },
    life_vibe: {
      label: '运势打卡与社交日常', priority: 5,
      patterns: [/特种兵(?:式)?旅游|网红打卡|地标打卡|景点打卡|(?:去|来|逛|到)[^，。！？\s]{0,8}打卡|^打卡$|(?:星座|塔罗|星盘)运势|查星盘|玄学|社交尴尬|(?:测|做).{0,6}人格测试/gu, /\b(?:city\s?walk|MBTI)\b|转发锦鲤|接好运/giu],
      keywords: '运势 打卡 社交 旅行搭子 生活方式 口碑 到访 日常体验',
      entities: '星盘 星座 塔罗 运势 特种兵旅游 社交 打卡路线 MBTI Citywalk',
    },
    generic: { label: '中性通用', priority: 0, patterns: [], keywords: '', entities: '' },
  };

  // Terms include spoken descriptions and named objects used as fallback evidence.
  const everydayTerms = {
    weather_env: `暴雨 大雨 小雨 毛毛雨 蒙蒙雨 强降雨 降水 降雨量 乌云 打雷 雷声 闪电 台风 飓风 寒潮 高温 酷暑 盛夏 回南天 桑拿天 梅雨 雨季 干季 倒春寒 冻雨 霜冻 晨雾
      浓雾 沙尘 沙尘暴 龙卷风 扬尘 空气质量 能见度 天气预警 湿度 相对湿度 气压 风速 北风 南风 顺风 逆风 阵风 寒风 暖风 彩虹 日晒 防晒 避暑 裸露地面 降温 升温
      回暖 防寒 棉袄 雨伞 遮阳伞 晴转阴 多云转晴 日落 朝霞 晚霞`,
    food_drink: `馄饨 水饺 饺子 锅贴 煎饼 豆腐脑 汤圆 粽子 煲仔饭 螺蛳粉 砂锅粉 牛排 烤肉 麻辣烫 冒菜 关东煮 烧烤 肉串 烤鱼 酸菜鱼 馒头 包子 油条 肠粉 冰粉 冰淇淋 甜品
      面包 曲奇 提拉米苏 果茶 冰沙 气泡水 可乐 柠檬水 啤酒 酸奶 燕麦奶 浓缩咖啡 手冲咖啡 摩卡 卡布奇诺 拿铁咖啡 奶昔 锅底 蘸料 加辣 微辣 少糖 无糖 去冰 常温
      拼桌 叫号 续杯 打包 带走 堂食 主食 饭点 夜宵 宵夜 零食 加餐 吃撑 空腹 抢菜 肚子饿 饭量 油腻 甜度`,
    work_attendance: `入职 转正 离职 辞职 实习 实习生 试用期 人事 HR 年终奖 绩效 工资 薪水 薪资 薪酬 公积金 社保 工牌 工时 班表 倒班 夜班 早班 中班 值班 补班 补卡 全勤
      年假 事假 病假 调休 轮休 休假 请事假 无薪假 工位 办公楼 办公室 部门 领导 上司 主管 总监 经理 下属 交接 入离职 公休 述职 日报 周例会 部门会 绩效面谈
      会议纪要 需求评审 会议室 午休 离线办公 通知邮件 团建 值日 实习证明 岗位 裁员 调岗 面试 招聘`,
    study_exam: `月考 模考 抽考 小测 随堂测验 会考 中考 高考 保研 推免 研一 学位 学分 补考 重修 监考 考场 准考证 答题卡 题库 题纲 提纲 文献 引用文献 开题 毕设 毕业设计
      导师 助教 培训班 教室 学期 必修 选修 自习 自习室 早读 晚自习 听写 默写 小组作业 课堂笔记 课程表 成绩单 学霸 学渣 排名 均分 绩点 分数线 上岸 调剂 考生
      录取 考证 四六级 雅思 托福 公考 申论 行测 错题 订正 划重点 背书 预习 家长会 班主任 交卷 练习册 作文 解题`,
    tech_code: `函数 类名 配置项 前端 后端 客户端 数据库 日志 控制台 内存 缓存 线程 进程 端口 域名 证书 回调 依赖 包管理 合并冲突 分支 提交记录 版本号 兼容性 单元测试
      快照测试 集成测试 测试用例 编译器 打包构建 源码 语法错误 异常栈 空指针 补丁包 健康检查 灰度发布 热更新 冷启动 热启动 数据迁移 服务端 响应码 环境变量 生产环境
      开发环境 解释器 并发 串行 请求体 文档接口 类型检查 抓包 请求头 权限 网络超时 断点调试 调试器 代理转发 进程崩溃 服务中断 回滚 镜像 容器 终端 命令行 远程仓库
      拉取代码`,
    schedule_time: `最晚 最迟 提前几天 推迟 延期 顺延 插队 倒计时 里程碑 时间表 进度表 交付日 到期日 最后期限 截止日 工作日 自然日 可用窗口 时间窗口 加急 排到下周 前置环节
      任务依赖 交付顺序 优先级 改期 改时间 改日期 耽误 延后 推后 提前交付 排计划 留时间 留半天 一拖再拖 预留半天 时间节点 下旬 上旬 中旬 月底 月初 年底 年后 季末
      下个月 下季度 下半月 过年前 日历 约时间 对时间 预约时间 看日程 卡时间 赶进度 赶时间 赶工 加速交付 开始时间 结束时间 起止日期 过了截止 什么时候结束 哪天有空
      腾出时间`,
    relationship: `初恋 失恋 伴侣 爱人 前任 前男友 前女友 现任 小情侣 异地恋 异地 网恋 奔现 牵手 拥抱 心动 心意 倒追 追求者 相亲 伴娘 伴郎 求婚 订婚 结婚 婚礼 婚宴 领证
      同居 分居 离婚 家人 朋友 发小 闺蜜 哥们 室友 知己 交朋友 绝交 和好 闹别扭 拌嘴 吵架 互相拉黑 拉黑了 私聊 私信 见家长 朋友圈表白 暗示感情 好感度 单相思
      奔波异地 纪念日 早安晚安 情书 网友见面 AA制 恋爱关系 追我的人 装没看到 告白`,
    media_ai: `短视频 微电影 短片 宣传片 短剧本 镜头素材 旁白 口播 字幕 文件导出 分镜 样片 卡点 转场 滤镜 调色 画幅 特效 配音 音效 原声 混音 配乐 歌单 作词 作曲 歌词
      编曲 乐谱 吉他 钢琴 唱歌 歌手 连载 出版 漫画 绘本 原画 海报 立绘 草图 插画师 动画师 后期 编剧 摄影师 摄影 摄像 景别 运镜 帧率 封面 标题党 文生图
      文生视频 图生视频 机器翻译 人工写作 AI检测 人工复核 风格检测 机写鉴定 作者归属`,
    health_rest: `午休 早睡 晚睡 通宵 倒时差 补觉 眯一会 打盹 多梦 做梦 刺激性失眠 睡懒觉 打呼噜 闹钟 作息 倦怠 乏力 眼疲劳 黑眼圈 咽痛 喉咙痛 流鼻涕 嗓子疼 肚子疼 胃疼
      腰疼 背疼 肩颈酸 膝盖痛 过敏 拉肚子 肠胃 肌肉酸痛 发炎 休养 请病假 看医生 医院 门诊 体检 量体温 咨询医生 药房 处方 复诊 拉伸 瑜伽 力量训练 深蹲 俯卧撑
      快走 散步 马拉松 游泳 骑行 健走 举铁 卡路里 训练计划 心率 步数 熬通宵`,
    shopping_money: `购物节 双十一 双十二 六一八 尾款 定金 订金 预售 现货 秒杀 拼团 团购 优惠券 满减 凑单 运费 免运费 物流 包裹 签收 运费险 换货 客服 退差价 交易单 定价 标价
      原价 活动价 会员价 补货 缺货 断码 排单 发货 配送 赠品 发票 小票 防伪 质保 保修 刷卡 信用卡 支付宝 数字钱包 预算 花销 性价比 品牌 正品 仿品 二手 闲置
      以旧换新 逛街 试穿 裤子 袜子 围巾 运动鞋 库存 收银台 网购 收货地址 代购 比价`,
    travel_commute: `自驾 步行导航 骑车 骑单车 共享单车 高速 高架 城际 隧道 服务区 检票口 候车室 候机厅 登机口 登机牌 起飞 降落 行李箱 托运行李 安检 过境 签证 护照 免签 旅行团
      导游 旅馆 酒店 民宿 行程单 旅游攻略 目的地 景点 长途车 网约车 出租车 拼车 合乘 停车 停车场 红绿灯 红灯 绿灯 路口 高峰期 早高峰 晚高峰 站台 错过站 过站
      坐反 地铁线 公交站 路线 时刻表 班次 站名 出入口 车厢 车门 改签 退改签 误机 赶车 转机 航站楼 去市区`,
    home_daily: `小区 物业 邻居 楼道 楼梯间 门铃 门禁 家门口 门垫 拖鞋 沙发 窗帘 茶几 餐桌 床单 被套 洗衣 晾衣 叠衣 擦窗 拖地 清洁剂 吸尘器 扫地机器人 洗衣机 洗碗机
      洗洁精 垃圾袋 扔垃圾 换灯泡 停电 停水 换滤芯 电表 水表 家装 装修 搬家 冰箱 洗手间 卫生间 浴室 水槽 洗手盆 猫粮 狗粮 逗猫棒 猫窝 猫爬架 狗窝 牵引绳
      宠物医院 兽医 驱虫 掉毛 遛狗 铲屎官 流浪猫 宠物疫苗 猫条 狗罐头 宠物寄养 宠物绝育 喂食器`,
    internet_meme: `热梗 流行语 网络用语 谐音梗 网络梗 文字梗 造梗 玩梗 烂梗 老梗 梗图 表情包 表情梗 网络流行语 梗文化 网络迷因 冷笑话 热评 高赞 神评论 段子 截图转发 评论区围观
      网友玩梗 一句话爆梗 网友整活 演都不演 贴脸玩梗 评论失控 刷新首页 无图言吊 群聊名场面 戏精 内娱热搜 热门话题 一秒切换 文字游戏 平替 破次元 发癫 发癫文学
      小网梗 热门句式 神展开 原地起飞 连夜删帖 全网围观 路人围观 梗百科 黑话 流行词 复制粘贴梗 网络考古 互联网记忆 热聊 抖机灵 同款表情 斗图 金句
      网感`,
    bilibili_acg: `哔哩哔哩 bilibili B站 小破站 B友 投稿 稿件 站内信 弹幕 发弹幕 弹幕区 投币 点赞收藏 收藏夹 创作激励 创作中心 站内硬币 粉丝数 充电计划
      播放量 播放列表 番剧 追番 追更 动画片 新番 国创 国漫 国风二创 同人二创 MAD AMV MMD 鬼畜 调音 鬼畜区 二创区 番剧区 生活区 音乐区 动态区
      字幕组 内嵌字幕 双语字幕 弹幕池 弹幕墙 首发投稿 进度条 时间戳 番剧索引 合集 放送 周更 月更 季番 新番表 动漫连载 考古视频 评论置顶`,
    ai_circle: `大语言模型 多模态模型 文本模型 扩散模型 基础模型 开源模型 闭源模型 推理模型 智能体 代理框架 训练集 测试集 验证集 训练语料 微调 指令微调 全量微调 模型量化
      权重文件 权重缓存 上下文窗口 上下文长度 上下文工程 系统提示 系统提示词 提示工程 嵌入模型 向量检索 检索增强 检索库 知识库 工具调用 工作流 模型路由 模型网关
      本地推理 云端推理 生成模型 模型架构 采样温度 推理延迟 批量推理 模型服务 推理吞吐 生成速率 显卡 显存 多卡 并行推理 计算集群 模型部署 能力评测 偏好对齐 对齐训练
      推理参数 生图模型 模型快照 LLM LoRA RAG GGUF KV缓存 令牌额度 token 配额耗尽 模型版本 模型对话`,
    gaming_esports: `游戏 电竞 联赛 赛事 战队 战术 对局 排位 天梯 段位 战绩 匹配 组队 卡池 限定池 常驻池 新手池 武器池 奖池 抽取 出金 歪池 十连 单抽 许愿池 抽奖券 保底
      软保底 硬保底 副本 日常任务 周常 主线 资料片 首领 BOSS 史诗难度 战斗通行证 赛季通行证 通行证 皮肤碎片 礼包码 战斗力 体力值 积分 复活点 冷却时间 走位 补刀
      控线 上单 中单 打野 辅助 射手 法师 坦克 团战 团灭 龙坑 兵线 推塔 守塔 清野 总决赛 晋级赛 淘汰赛 季后赛 勇者积分 克制关系 回放`,
    finance_invest: `股票 股市 A股 港股 美股 大盘 沪深 北交所 沪深300 上证指数 创业板 科创板 纳斯达克 道琼斯 股指 金融市场 投资 投资人 理财 利率 存款 到期收益 债券 国债
      债基 基金 公募 私募 货币基金 指数基金 基金份额 基金经理 基金净值 养老金 ETF REITs 定投 持仓 仓位 买入 卖出 减仓 加仓 补仓 清仓 满仓 半仓 空仓 轻仓
      重仓 止损 止盈 浮亏 浮盈 账面亏损 收益率 回撤 涨停 跌停 涨幅 跌幅 除权 除息 分红 股息 含息收益 行情 行情盘面 开盘 收盘 牛市 熊市 震荡市 开板 估值 流动性
      可转债 交易费用 交易佣金`,
    life_vibe: `星座 星盘 塔罗 塔罗牌 命盘 生辰八字 算命 占卜 玄学 祈福 祈愿 抽签 上上签 求签 改运 转运 守护石 水晶手串 幸运色 幸运数字 幸运物 日运 周运 好运 霉运 本命年
      好运符 人格测试 性格测试 内向 外向 冒险家型 讨论型人格 情感型人格 社交群聊 社交局 拼桌局 桌游局 朋友局 熟人局 陌生人局 仪式感 醒脑散步 逛公园 徒步打卡 打卡路线
      盖章打卡 地标打卡 演唱会打卡 网红店 拍照出片 日常分享 饭圈 粉圈 后援会 粉丝群 社交尴尬 线下见面 分享日常 朋友聚会`,
  };
  for (const [id, info] of Object.entries(domains)) {
    const words = [...new Set([info.keywords, everydayTerms[id], info.entities].filter(Boolean).join(' ').split(/\s+/u))];
    info.keywords = words.join(' ');
  }
  const keywordLists = Object.fromEntries(Object.entries(domains).map(([id, { keywords }]) => [
    id, keywords.split(' ').filter(Boolean),
  ]));

  const polarityLabels = { positive: '正面', negative: '负面', neutral: '中性' };
  const actLabels = {
    evaluation: '评价', action_done: '已完成', action_plan: '计划',
    question: '提问', negation_refusal: '抗拒', statement: '陈述',
  };
  const confidenceLabels = { high: '高', medium: '中', low: '低' };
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
  const durationPattern = /[零〇一二两三四五六七八九十半\d]+\s*(?:个?小时|分钟)|工期|排期|耗时|多久|几天|几点|来得及|来不及|截止|估时|预估|倒计时|何时|什么时候|\bDDL\b|(?:大概|至少|还要|需要|等|用|花|再)\s*[一二两三四五六七八九十半\d]+\s*(?:分钟|个?小时|天|周)/iu;
  const polarQuestion = /冷不冷|热不热|好不好(?:喝|吃|看)?|贵不贵|顺不顺利|开不开心|值不值|要不要|舒不舒服|喜不喜欢/gu;
  const negatingPrefix = /(?:并非|不是|没有|没那么|不算|称不上|谈不上|未必|不怎么|不太|一点也不|没|不|(?:^|[，。！？我你])别)\s*$/u;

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

  function hideSpans(input, spans) {
    let cursor = 0;
    let result = '';
    for (const { start, end } of spans) {
      if (end <= cursor) continue;
      const visibleStart = Math.max(cursor, start);
      result += input.slice(cursor, visibleStart) + ' '.repeat(end - visibleStart);
      cursor = end;
    }
    return result + input.slice(cursor);
  }

  function hideQuotes(input) {
    return hideSpans(input, quotedSpans(input));
  }

  function matchDomain(input, id, info, memeHits = []) {
    const found = new Map();
    for (const pattern of info.patterns) {
      for (const match of input.matchAll(pattern)) {
        const term = match[0];
        found.set(term, { term, weight: 2 + Math.min(2, Math.floor(term.length / 4)), type: 'pattern' });
      }
    }
    for (const word of keywordLists[id]) {
      const guard = singleKeywordGuards[word];
      const haystack = guard ? input.replace(guard, '') : input;
      const foundWord = /^[a-z][a-z0-9]*$/iu.test(word)
        ? haystack.search(new RegExp('\\b' + word + '\\b', 'iu')) >= 0 : haystack.includes(word);
      if (foundWord) found.set(word, found.get(word) ?? { term: word, weight: 1, type: 'keyword' });
    }
    for (const { term, raw } of memeHits) {
      const weight = ['真香', '下次一定', '硬控'].includes(term) ? 2 : 4;
      found.set(raw, { term: raw, weight: Math.max(found.get(raw)?.weight ?? 0, weight), type: 'meme' });
    }
    const matched = [...found.values()].filter(({ term, type }) => type !== 'keyword'
      || ![...found.keys()].some((other) => other !== term && other.includes(term)));
    return { id, score: matched.reduce((sum, hit) => sum + hit.weight, 0), matched, priority: info.priority };
  }

  function topic(input, memes) {
    // A final classification question scopes earlier examples.
    const override = input.match(/(?:^|[，。！？,])[^，。！？,]{0,14}(?:(?:AI|人工智能|机器)\s*写(?:的)?[^，。]{0,9}(?:还是|吗|么|不)|谁写的|人写的还是\s*AI)/iu);
    if (override && /AI|人工智能|机器/iu.test(override[0])) {
      return { winner: matchDomain(override[0], 'media_ai', domains.media_ai), confidence: 'high' };
    }
    const domainMeme = ({ term }) => {
      if (term === '硬控' && /游戏|排位|对局|开黑|副本|卡池|保底/u.test(input)) return 'gaming_esports';
      if (['不烧心', '摆烂', '躺平'].includes(term) && /这班上得|上班|下班|上工|打工|加班|职场/u.test(input)) return 'work_attendance';
      return domainsByTerm.get(term);
    };
    const candidates = Object.entries(domains).filter(([id]) => id !== 'generic')
      .map(([id, info]) => matchDomain(input, id, info, memes.filter((hit) => domainMeme(hit) === id)))
      .sort((a, b) => b.score - a.score || b.priority - a.priority);
    const [first, second] = candidates;
    if (!first.score) return { winner: { id: 'generic', matched: [] }, confidence: 'low' };
    const strong = first.matched.some(({ type }) => type === 'pattern' || type === 'meme');
    const confidence = first.score >= 4 || (strong && first.score > second.score) ? 'high'
      : strong || first.score > 1 ? 'medium' : 'low';
    return { winner: first, confidence };
  }

  function sentiment(visible, speechAct, memes) {
    const visibleProse = hideSpans(visible, memes);
    const input = speechAct === 'question'
      ? visibleProse.replace(polarQuestion, (phrase) => ' '.repeat(phrase.length)) : visibleProse;
    const blocked = (index) => negatingPrefix.test(visible.slice(Math.max(0, index - 8), index));
    const hits = memes.filter(({ polarity }) => polarity !== 'neutral')
      .filter(({ term, start }) => term !== '一键三连' || !/下次一定\s*$/u.test(visible.slice(0, start)))
      .map(({ polarity, raw, start }) => ({ direction: polarity, word: raw, index: start }));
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
    const memeSpans = findMemes(visible);
    const memes = memeSpans.map(({ start, end, ...hit }) => hit);
    const memeTerms = [...new Set(memes.map(({ raw }) => raw))];
    const literals = literalSpans(surface).sort((a, b) => a.start - b.start);
    const { winner, confidence } = topic(hideSpans(surface, literals).trim(), memes);
    const times = [...visible.matchAll(timePattern)];
    const timeExpr = times[0]?.[0] ?? '';
    const speechAct = speech(hideQuotes(input), timeExpr);
    const polarity = sentiment(visible, speechAct, memeSpans);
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
    if (memeTerms.length) rationale.push('命中热梗：' + memeTerms.join('、'));
    return {
      domain: winner.id, domainLabel, confidence, matched: winner.matched, memes, memeTerms,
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
