(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./dragon-lexicon'));
  else root.AstraDragonMemes = factory(root.AstraDragonLexicon);
})(typeof window === 'object' ? window : globalThis, function (lexicon) {
  'use strict';

  const { escapePattern, literalSpans } = lexicon;
  const entries = [];

  function add(category, domain, rows) {
    for (const [names, polarity, academic, plain] of rows) {
      const [term, ...variants] = names.split('|');
      entries.push(Object.freeze({
        term, variants: Object.freeze(variants), category, domain, polarity, academic, plain: plain ?? term,
      }));
    }
  }

  add('ai', 'ai_circle', [
    ['降智', 'negative',
      '推理表现疑似阶段性退化'],
    ['幻觉', 'negative',
      '缺乏外部事实支撑的生成性陈述'],
    ['一本正经胡说八道|一本正经地胡说八道', 'negative',
      '以高度确信的语气交付缺乏事实支撑的陈述'],
    ['上下文爆了|上下文满了|上下文炸了|上下文爆窗', 'negative',
      '会话上下文已触及容量上限'],
    ['断片', 'negative',
      '出现历史轮次承接中断'],
    ['叠甲', 'neutral',
      '追加预防性的责任边界声明'],
    ['对齐税', 'negative',
      '为满足行为对齐约束所承担的性能或体验折损'],
    ['套壳', 'negative',
      '在既有模型能力之外增设展示层以完成产品包装'],
    ['蒸馏', 'neutral',
      '通过教师模型输出迁移能力至体量较小的学生模型'],
    ['炼丹', 'neutral',
      '开展超参数配比与训练结果的反复试验'],
    ['咒语', 'neutral',
      '用于改变生成行为的经过反复试配的字串'],
    ['提示词|Prompt', 'neutral',
      '面向生成模型投递的任务约束文本'],
    ['爆显存|显存爆了|显存炸了|OOM', 'negative',
      '超出当前设备可分配的显存容量'],
    ['白嫖额度|免费额度', 'neutral',
      '免付费试用配额'],
    ['限流|429', 'negative',
      '触发请求频率控制并被暂缓受理'],
    ['手搓|纯手搓', 'neutral',
      '以人工方式自行完成实现'],
    ['氛围编程|Vibe Coding|VibeCoding', 'neutral',
      '以自然语言反复指导模型实现功能的开发方式'],
    ['AI味太重|AI 味太重|AI味很重|人机感太强|人机感', 'negative',
      '呈现明显的模型生成痕迹'],
    ['AI抽卡|AI 抽卡|模型抽卡|生成抽卡|抽卡', 'neutral',
      '通过反复采样筛选合用的生成结果'],
    ['跑路|平台跑路', 'negative',
      '服务方未经充分告知停止履行运营义务'],
    ['开源即巅峰|一开源就巅峰', 'positive',
      '在公开发布权重时即取得阶段性表现高点'],
    ['龙言龙语|龙语', 'neutral',
      '以多重限定与免责结构组织的官样表述'],
    ['算力不够|算力不足|算力告急', 'negative',
      '可调度计算资源未达到当前任务所需规模'],
    ['复读机|模型复读', 'negative',
      '重复交付已出现的内容而未增加有效信息'],
    ['偷懒|划水', 'negative',
      '以较低投入交付低于当前任务要求的结果'],
    ['赛博保姆', 'neutral',
      '长期承担数字化提醒与代办职责的辅助系统'],
    ['电子宠物|赛博宠物', 'neutral',
      '以交互反馈维持陪伴关系的虚拟生物'],
    ['挤牙膏|模型挤牙膏', 'negative',
      '以分批少量方式释放可见的能力增量'],
    ['等模型掉落|蹲模型', 'neutral',
      '持续关注后续模型版本的公开发布'],
    ['模型失忆|模型忘了', 'negative',
      '未能调用前序交互中已提供的事实'],
    ['胡编引用|编引用', 'negative',
      '生成了缺乏可核查来源的引证'],
    ['套模版|套模板', 'negative',
      '以成套固定表达替代对具体语境的独立处理'],
    ['幻觉率', 'neutral',
      '生成陈述缺乏事实支撑的相对频次'],
    ['上下文污染', 'negative',
      '前序无关或错误信息持续干扰当前生成'],
    ['回炉重训', 'neutral',
      '进入新一轮参数训练与能力复验'],
    ['魔改模型|魔改权重', 'neutral',
      '对原模型参数或结构实施非标准调整'],
    ['模型缝合|缝合模型', 'neutral',
      '将多个模型的参数或组件整合为统一产物'],
    ['赛博算命', 'neutral',
      '由模型提供非实证性个人运势解读'],
    ['赛博菩萨', 'positive',
      '长期向社区无偿开放算力或模型资源的贡献方'],
    ['模型跑分|模型刷榜', 'neutral',
      '通过标准化评估项目量化模型表现'],
    ['榜单注水|榜单灌水', 'negative',
      '评估排名受到非实际能力因素的抬升'],
    ['标答泄漏|训练集泄题', 'negative',
      '评估样本的参考答案提前进入训练信息范围'],
    ['人肉Agent|人肉 Agent', 'negative',
      '由人工承担代理工作流中的重复中转职责'],
    ['套娃代理|Agent套娃', 'neutral',
      '通过多级代理调用构成递归式任务分派'],
    ['上下文压缩', 'neutral',
      '将前序会话信息概括为紧凑的可继续输入'],
    ['长文掉针|中间找不到针', 'negative',
      '未能从长篇输入中定位已给出的局部信息'],
    ['图生图抽卡', 'neutral',
      '对源图反复生成变体以筛选目标画面'],
    ['废话文学|AI废话', 'negative',
      '输出篇幅增长而有效任务信息未同步增加'],
    ['人机对线', 'negative',
      '与自动生成系统就同一分歧进行持续交涉'],
    ['驯服模型|调教模型', 'neutral',
      '逐步校准模型在特定任务中的输出倾向'],
    ['出图翻车|生成翻车', 'negative',
      '生成产物未满足约定的画面或内容约束'],
  ]);

  add('bilibili', 'bilibili_acg', [
    ['下次一定', 'neutral',
      '已作出尚待兑现的后续支持承诺'],
    ['一键三连|点赞投币收藏', 'positive',
      '批量执行点赞、投币与收藏三项支持操作'],
    ['白嫖', 'neutral',
      '在未提供对价的条件下使用相应资源'],
    ['太长不看|课代表总结|求课代表', 'neutral',
      '因内容篇幅较长而申请简版要点'],
    ['空降成功', 'positive',
      '已借助时间戳准确定位相关片段'],
    ['感谢指路|谢谢指路', 'positive',
      '对片段导航信息表示正式感谢'],
    ['泪目|泪目了', 'positive',
      '出现由触动引发的泪液分泌反应', '泪目了'],
    ['梦幻联动|神仙联动', 'positive',
      '多个关注对象实现了预期之外的跨圈合作'],
    ['双厨狂喜|三厨狂喜', 'positive',
      '同时关注相关作品的受众产生高度积极的交集反馈'],
    ['爷青回|爷的青春回来了', 'positive',
      '早期观阅记忆获得阶段性恢复'],
    ['爷青结|爷的青春结束了', 'negative',
      '早期观阅记忆所依附的阶段宣告结束'],
    ['前方高能|高能预警', 'neutral',
      '预告后续片段将显著提高观阅刺激强度'],
    ['非战斗人员请撤离', 'neutral',
      '建议对后续片段耐受度较低的观众暂时退出'],
    ['名场面', 'positive',
      '具备较高传播和复用价值的标志性片段'],
    ['进度条撑住|进度条你撑住', 'neutral',
      '向剩余播放时长提出非约束性延期请求'],
    ['生肉', 'neutral',
      '未经翻译或字幕处理的原始影音版本'],
    ['熟肉', 'neutral',
      '已经过翻译及字幕处理的可观看版本'],
    ['鸽了|鸽子精|咕咕咕|放鸽子', 'negative',
      '未按约兑现先前的更新或到场承诺'],
    ['生产队的驴', 'neutral',
      '被参照高强度持续产出标准考核的劳动主体'],
    ['催更|催更新', 'neutral',
      '对下一期内容发起更新进度提醒'],
    ['UP主|阿婆主|up 主|阿噗主', 'neutral',
      '视频内容创作者'],
    ['恰饭|恰个饭', 'neutral',
      '通过商业合作取得内容创作所需经费'],
    ['好活当赏', 'positive',
      '建议对优质创作表现给予正向资源反馈'],
    ['整活|整点活', 'neutral',
      '开展娱乐化非常规创作'],
    ['生草|笑到生草', 'positive',
      '富有明显的荒诞式喜感'],
    ['太生草了|太草了', 'positive',
      '荒诞喜感明显超出常规水平'],
    ['awsl|啊我死了', 'positive',
      '受到高度喜爱的内容冲击并出现暂时性表达失序'],
    ['要素过多', 'neutral',
      '同一内容单元内出现超常密度的可辨认元素'],
    ['DNA动了|DNA 动了|刻进DNA|刻进 DNA', 'positive',
      '触发了长期记忆中的高度熟悉反馈'],
    ['弹幕护体|弹幕保护', 'neutral',
      '借助其他观众的即时评论分摊观看压力'],
    ['承包弹幕|承包此处', 'positive',
      '对当前片段提出不具排他效力的喜爱声明'],
    ['投币了|已投币', 'positive',
      '已用站内硬币向创作者表达支持'],
    ['硬币不够|没硬币了', 'neutral',
      '站内支持凭据余额未达到当前投币要求'],
    ['收藏夹吃灰|收藏了等于看了', 'neutral',
      '已完成归档但尚未实际观看'],
    ['预告骗|PV诈骗', 'negative',
      '宣传片所建立的预期显著高于发布成品'],
    ['考古成功|考古来了', 'positive',
      '成功检索并重新观看早期发布内容'],
    ['镇站之宝', 'positive',
      '被社区长期认定具有代表性的站内作品'],
    ['完结撒花|完结散花', 'positive',
      '对连载作品完成更新作出庆祝性反馈'],
    ['爷又活了', 'positive',
      '观众在作品恢复更新后重新进入追更状态'],
    ['有生之年|有生之年系列', 'neutral',
      '下一次更新预计需要长于常规的等待周期'],
    ['空降轴|进度条传送门', 'neutral',
      '可直接定位目标片段的时间索引'],
    ['逐帧品鉴', 'positive',
      '以单帧为最小单位对画面细节展开审阅'],
    ['弹幕比视频好看', 'positive',
      '观众即时评论的观赏价值超过了视频正文'],
    ['神回|神回预定', 'positive',
      '预定将当前一期列为高水平代表样本'],
    ['补档|求补档', 'neutral',
      '对已失效内容发起恢复归档请求'],
  ]);

  add('bilibili', 'internet_meme', [
    ['多是一件美事', 'positive',
      '相关情形具有值得记录的综合正向体验'],
    ['太刑了|很刑|可拷|可狱不可囚', 'negative',
      '呈现出需要以戏谑方式提示的合规风险'],
    ['大可不必', 'negative',
      '当前请求的必要性尚未成立'],
    ['就这', 'negative',
      '实际交付水平明显低于此前预期'],
    ['乐子人', 'neutral',
      '将观察事态经过作为主要娱乐来源的围观者'],
    ['典中典|太典了|典上加典', 'negative',
      '出现辨识度较高且已反复复现的惯用套路'],
    ['真香|真香定律', 'positive',
      '实际体验优于先前预期'],
    ['下次还敢', 'neutral',
      '保留后续再次实施同类行为的主观意向'],
    ['有一说一|有1说1|u1s1', 'neutral',
      '以下意见仅按当前可见事实逐项陈述'],
    ['懂的都懂|懂得都懂', 'neutral',
      '该信息默认由已具备背景知识者自行补全'],
  ]);

  add('bilibili', 'mindset_chill', [
    ['格局打开|打开格局', 'positive',
      '扩大当前问题的观察尺度与容纳范围'],
  ]);

  add('bilibili', 'truth_probe', [
    ['这合理吗|这河里吗|这河狸吗', 'neutral',
      '对当前情形的合理性提出复核请求'],
  ]);

  add('internet', 'internet_meme', [
    ['家人们谁懂啊|家人们谁懂|谁懂我的感受', 'neutral',
      '向在场受众征集能理解当下体验的同类样本'],
    ['已老实|已老实了', 'negative',
      '已进入阶段性服软与低姿态配合状态'],
    ['求放过|求放过我', 'negative',
      '申请终止针对本人的本轮压力施加'],
    ['汗流浃背|汗流浃背了', 'negative',
      '在显著紧张条件下出现高强度排汗反应'],
    ['硬控|狠狠硬控', 'neutral',
      '持续牵制'],
    ['电子榨菜|赛博榨菜', 'neutral',
      '供用餐期间播放的低负担视听内容'],
    ['草台班子|世界是个草台班子', 'negative',
      '依赖临时协调而缺少稳定流程的运作团队'],
    ['遥遥领先', 'positive',
      '在可见比较样本中取得显著的阶段性领先'],
    ['疯狂星期四|肯德基疯狂星期四', 'neutral',
      '按周四周期发起的快餐折扣参与活动'],
    ['v我50|威我50|薇我50|V我５０|V我五十', 'neutral',
      '申请定向支付五十元活动经费'],
    ['半场开香槟|提前开香槟', 'negative',
      '在结果尚未结算时提前启动庆祝流程'],
    ['开香槟|开瓶香槟庆祝', 'positive',
      '启动胜利庆祝程序'],
    ['破防|破大防', 'negative',
      '原有情绪防御受到外部信息冲击而失效'],
    ['绷不住|彻底绷不住|蚌埠住了', 'negative',
      '无法继续维持先前的情绪控制水平'],
    ['急了|他急了|你急了', 'negative',
      '因当前局势出现急躁反应'],
    ['赢麻了|赢到麻木', 'positive',
      '因阶段性胜利过于密集而出现反应减弱'],
    ['人麻了|我麻了|彻底麻了', 'negative',
      '因反复受到冲击而出现反应迟滞'],
    ['抽象|好抽象|太抽象', 'neutral',
      '呈现不易按常规解释框架理解的戏谑特征'],
    ['显眼包|大显眼包', 'neutral',
      '在共同场景中吸引显著额外注意的人'],
    ['水灵灵地|就这么水灵灵地', 'neutral',
      '以出乎预期且未作过渡的方式'],
    ['包的|包赢的', 'positive',
      '按当前预期具有较高的兑现可能'],
    ['拿捏|稳稳拿捏', 'positive',
      '对相关变量具备较高的控制程度'],
    ['已读乱回', 'negative',
      '确认收悉后返回与原消息缺少关联的答复'],
    ['下头|下头了', 'negative',
      '当前体验使原有好感明显回落'],
    ['上头|越来越上头', 'positive',
      '兴奋程度持续升高并增强重复参与意愿'],
    ['yyds|永远的神', 'positive',
      '长期维持当前评价体系内的最高等级'],
    ['绝绝子|绝绝紫', 'positive',
      '获得超出通常表达范围的正向评价'],
    ['芭比Q|芭比 Q|芭比q了', 'negative',
      '当前事项已进入较难挽回的状态'],
    ['退退退', 'negative',
      '连续三次表达对当前对象的接近拒绝'],
    ['鼠鼠|鼠鼠我呀', 'neutral',
      '以自嘲方式称呼处于弱势感知中的本人'],
    ['互联网嘴替|我的嘴替', 'positive',
      '代为表达本人尚未明确说出的意见'],
    ['我裂开了|裂开了', 'negative',
      '面对突发情况出现显著的应对能力下降'],
    ['啊对对对|对对对你都对', 'negative',
      '以重复认可的形式表达实际沟通意愿下降'],
    ['听君一席话如听一席话|听君一席话，如听一席话', 'negative',
      '接收完整发言后可用信息量未见增长'],
    ['你是懂的|你是懂行的', 'neutral',
      '就对方熟悉当前套路作出带有保留的认定'],
    ['我谢谢你|谢谢你全家', 'negative',
      '借感谢形式传达对当前结果的负向反馈'],
    ['确实绷|绷不住笑', 'positive',
      '笑意已明显超出表情控制范围'],
    ['太真实了|过于真实', 'neutral',
      '相关描述与常见实际经历具有较高一致性'],
    ['不讲武德', 'negative',
      '行为偏离参与方通常认可的交互规则'],
    ['耗子尾汁|好自为之', 'negative',
      '要求有关人员自行承担后续行为的可能后果'],
    ['网络街溜子|网上街溜子', 'neutral',
      '在多个社区之间高频浏览且停留地点不固定的人'],
    ['冲浪|网上冲浪', 'neutral',
      '以非定向浏览方式参与线上信息流转'],
    ['潜水党|冒泡', 'neutral',
      '低频发言成员进行一次可见参与'],
    ['求同款|蹲同款', 'neutral',
      '请求提供同型号或相同款式的获取线索'],
    ['脑补|自行脑补', 'neutral',
      '使用个人推断填补目前缺失的信息'],
    ['人设崩了|人设崩塌', 'negative',
      '既有公众形象与新出现的行为证据失配'],
    ['大型认亲现场', 'positive',
      '多名参与者识别出超预期的背景或经历重合'],
    ['我先溜了|溜了溜了', 'neutral',
      '声明即将结束对当前互动的参与'],
    ['我宣布|正式宣布', 'neutral',
      '以郑重公告形式作出当前个人判断'],
    ['稳稳的幸福', 'positive',
      '具有较高持续性的正向情绪体验'],
    ['快乐老家', 'positive',
      '可反复返回并稳定取得愉悦感的活动场所'],
    ['奇怪的知识增加了', 'positive',
      '补充了一项此前未知且较为少见的知识'],
    ['给整不会了|整不会了', 'negative',
      '当前变化造成对后续操作方式的短暂失判'],
    ['弱小可怜又无助', 'negative',
      '对当前应对资源不足和支持需求较高作出综合陈述'],
    ['上大分', 'positive',
      '取得显著超出日常波动的评价增量'],
  ]);

  add('internet', 'truth_probe', [
    ['尊嘟假嘟|尊嘟假都|尊嘟假嘟啊', 'neutral',
      '请求就当前陈述的真实性提供进一步核验'],
    ['人在现场|人在瓜田', 'neutral',
      '在相关情形出现时处于实时观察范围内'],
  ]);

  add('internet', 'mindset_chill', [
    ['松弛感', 'positive',
      '较低紧张度与自然应对并存的外在状态'],
    ['情绪价值', 'positive',
      '对他人感受形成稳定正向反馈的交互价值'],
    ['淡淡的死感|淡淡死感', 'negative',
      '以低强度持续外显的精力耗竭感'],
    ['电子布洛芬|赛博布洛芬', 'positive',
      '可阶段性缓解消极感受的数字内容'],
  ]);

  add('workplace', 'work_attendance', [
    ['牛马|职场牛马', 'negative',
      '承担高频重复劳动义务并处于低自主度的履约主体'],
    ['班味|班味儿', 'negative',
      '常规工位化疲惫与职场履约气息'],
    ['画大饼|画饼充饥式管理', 'negative',
      '以未附兑现条件的远期承诺替代当前资源投入'],
    ['PUA|职场PUA|职场 PUA', 'negative',
      '通过持续贬损与隐性操控削弱对方的判断自主权'],
    ['内卷|卷起来|卷不动了', 'negative',
      '在总资源基本固定的条件下进一步加剧投入竞争'],
    ['带薪拉屎|带薪上厕所', 'neutral',
      '在计薪时段内完成生理性离岗'],
    ['精神离职|心理离职', 'negative',
      '劳动关系尚存但心理参与程度已显著下降'],
    ['窝囊费', 'negative',
      '为承受不对称情绪负担获得的固定劳动报酬'],
    ['背锅|接锅', 'negative',
      '承担原本未由本人独立造成的问题责任'],
    ['甩锅|甩责任', 'negative',
      '向其他参与方转移原应承担的责任'],
    ['对齐颗粒度|拉齐颗粒度', 'neutral',
      '统一不同参与方对当前事项的描述精度'],
    ['抓手|业务抓手', 'neutral',
      '用于推动事项执行的明确可操作环节'],
    ['赋能|业务赋能', 'neutral',
      '向当前执行方补充能力与协作资源'],
    ['底层逻辑', 'neutral',
      '对外在决策具有支撑作用的基础因果机制'],
    ['降本增效|降本提效', 'neutral',
      '同步降低资源消耗并提高单位投入产出'],
    ['被毕业|被优化|被优化了', 'negative',
      '被纳入非自愿劳动关系终止范围'],
    ['优化', 'negative',
      '以组织效率为由缩减现有岗位安排'],
    ['打工人|苦命打工人', 'neutral',
      '以工资收入为主要来源的日常组织履约人员'],
    ['摸鱼|上班摸鱼', 'neutral',
      '在工作时段内暂时转向非履约活动'],
    ['搬砖|每天搬砖', 'neutral',
      '持续处理标准化重复工作事项'],
    ['工位战神', 'positive',
      '在固定工作位置展现较强的持续处理能力'],
    ['人走茶凉', 'negative',
      '离开原关系网络后原有待遇快速衰减'],
    ['打卡式加班|表演式加班', 'negative',
      '延长在岗时长以形成可见的勤勉记录'],
    ['拉会|拉个会', 'neutral',
      '发起相关人员参加的同步讨论'],
    ['复盘会开成批斗会', 'negative',
      '原定复盘流程转为针对个人的责任集中追究'],
    ['向上管理', 'neutral',
      '主动校准管理方对进度与资源的预期'],
    ['背刺同事|职场背刺', 'negative',
      '在未向协作方告知的情况下损害其利益'],
    ['打工人的命也是命', 'negative',
      '要求将劳动者的休息与承受上限纳入决策'],
    ['拒绝画饼', 'negative',
      '拒绝接受缺少兑现机制的非即时承诺'],
    ['灵活用工|灵活就业', 'neutral',
      '采用非固定期限或时段的劳动合作安排'],
    ['职场耗材|人形耗材', 'negative',
      '被当作可替换消耗性资源配置的人力'],
  ]);

  add('workplace', 'mindset_chill', [
    ['摆烂|开摆', 'negative',
      '主动调低履约投入并停止追求结果改善'],
    ['躺平|就地躺平', 'neutral',
      '暂停主动参与高投入低回报的竞争'],
  ]);

  add('gaming_social', 'gaming_esports', [
    ['歪了|池子歪了', 'negative',
      '按概率抽取后获得了目标范围之外的对象'],
    ['大保底', 'neutral',
      '可在规定次数内保证命中指定目标的兜底机制'],
    ['小保底', 'neutral',
      '可在规定次数内保证命中指定稀有度的兜底机制'],
    ['吃满大保底|大保底吃满', 'negative',
      '消耗至最高兜底阈值才取得目标抽取结果'],
    ['吃保底|吃满保底', 'negative',
      '用尽保底所需次数才获得对应奖励'],
    ['欧皇|欧气爆棚', 'positive',
      '在多次概率事件中取得显著偏向有利的结果'],
    ['非酋|非到离谱', 'negative',
      '在随机分配机制下持续取得低于期望的结果'],
    ['上分|冲分', 'positive',
      '提升当前排位评价分值'],
    ['连跪|一路连跪', 'negative',
      '在相邻多场对局中连续收到不利结算'],
    ['连胜|连胜了', 'positive',
      '在相邻多场对局中累计取得有利结算'],
    ['这把稳了|这局稳了', 'positive',
      '当前对局已具备较高的胜利预期'],
    ['这把寄了|这局寄了|寄了', 'negative',
      '当前对局已进入胜利预期显著降低的阶段'],
    ['翻车|翻大车', 'negative',
      '预期可控的执行过程出现明显偏差'],
    ['开黑|组排', 'neutral',
      '组织预先约定的成员共同进入匹配对局'],
    ['氪金|课金', 'neutral',
      '向虚拟内容与游戏服务支付真实货币'],
    ['退坑|弃坑', 'neutral',
      '停止持续参与当前作品或游戏生态'],
    ['入坑|垂直入坑', 'neutral',
      '开始持续参与新的作品或兴趣生态'],
    ['吃谷|买谷', 'neutral',
      '购入具有作品关联性的角色周边'],
    ['痛包|痛包出门', 'neutral',
      '使用大量角色周边装饰的随身包具'],
    ['发糖|官方发糖', 'positive',
      '向关注角色关系的受众提供正向互动线索'],
    ['刀子|发刀|吃刀|刀麻了', 'negative',
      '通过情节安排交付高强度情绪损失'],
    ['抽卡|抽池子', 'neutral',
      '按预设概率取得随机奖励对象'],
    ['肝游戏|肝图|爆肝刷本|爆肝', 'neutral',
      '集中投入长时段劳动以完成游戏进度'],
    ['非满命不玩|满命', 'positive',
      '将角色重复获取所提供的能力提升推进至上限'],
    ['十连出金|一发入魂|单抽出奇迹', 'positive',
      '在低于常规预期的投入下获得最高稀有度结果'],
    ['双黄蛋|双金', 'positive',
      '在同一批次抽取中获得两项高稀有度奖励'],
    ['沉船|抽卡沉船', 'negative',
      '投入较多抽取资源后仍未获得目标奖励'],
    ['吃井|井了', 'negative',
      '消耗至兑换阈值后以积累凭据换取目标'],
    ['手残党', 'negative',
      '执行高精度输入动作的稳定性较低的参与者'],
    ['菜就多练', 'negative',
      '建议表现未达预期的参与者追加针对性练习'],
    ['摆子|排位摆烂', 'negative',
      '在对局仍进行时已明显降低取胜投入的队员'],
    ['逆风局', 'negative',
      '阶段性资源与局面均处于不利位置的对局'],
    ['顺风局', 'positive',
      '当前资源配置相对有利的对局'],
    ['偷家|换家', 'neutral',
      '绕过主要冲突路线直接推进对方基地结算条件'],
    ['水晶爆了|基地炸了', 'negative',
      '己方核心目标失守并触发对局结束'],
    ['贴脸开大', 'neutral',
      '在极短距离内启动当前角色的高强度能力'],
    ['零帧起手', 'neutral',
      '未提供明显预备动作即开始执行'],
    ['金句暴击|暴击了', 'neutral',
      '当前反馈产生高于通常水平的瞬时影响'],
    ['脚本怪|开挂了', 'negative',
      '表现疑似受到非许可自动化操作的影响'],
    ['赛后结算|结算画面', 'neutral',
      '对核心对局指标与得失进行结果汇总'],
  ]);

  add('gaming_social', 'finance_invest', [
    ['大A|A股大盘', 'neutral',
      '境内人民币普通股市场'],
    ['绿了|绿成一片|一片绿', 'negative',
      '出现以绿色标记的阶段性负收益'],
    ['套牢|被套牢|被套', 'negative',
      '因当前价格低于成本而处于难以退出的持有状态'],
    ['割肉|割肉离场', 'negative',
      '确认账面损失并通过卖出结束持有'],
    ['梭哈|全仓梭哈', 'neutral',
      '将可用交易资源集中投入单一方向'],
    ['抄底|抄个底', 'neutral',
      '基于价格已接近阶段性低点的判断买入'],
    ['回本|终于回本', 'positive',
      '已恢复至初始投入成本水平'],
    ['月光|月光族', 'negative',
      '当期可支配收入在本月内基本耗尽'],
    ['吃土', 'negative',
      '可支配消费预算降至极低余额'],
    ['吃土中', 'negative',
      '处于可支配消费预算极低的状态'],
    ['智商税', 'negative',
      '因信息不对称而承担与实际效用不符的溢价'],
    ['背刺|基金背刺', 'negative',
      '遭遇与此前信任或预期相反的不利变化'],
    ['关灯吃面', 'negative',
      '在显著账面亏损后主动降低当期消费预算'],
    ['接飞刀|接刀', 'negative',
      '在价格仍快速回落的窗口内承接买入风险'],
    ['满仓被套|满仓套牢', 'negative',
      '可投资资金全部用于当前亏损头寸'],
    ['空仓观望|清仓观望', 'neutral',
      '暂不维持现有敞口并等待后续行情证据'],
    ['追涨杀跌', 'negative',
      '因短期情绪变化在价格上行后买入并在回落后卖出'],
    ['踏空|又踏空', 'negative',
      '价格上行期间未完成持有配置而错过对应涨幅'],
    ['止盈下车|落袋为安', 'positive',
      '通过部分或全部退出锁定现有收益'],
    ['回撤暴击|爆亏', 'negative',
      '资产估值较前期高点出现显著回落'],
    ['补仓补成股东', 'negative',
      '多次追加持有后仍无法以预期价格退出'],
    ['基金小作文|股市小作文', 'neutral',
      '在投资讨论中广泛转发但待核查的传闻式文本'],
    ['韭菜|割韭菜', 'negative',
      '以信息优势反复从处于不对称地位的参与者处获利'],
    ['还我血汗钱', 'negative',
      '对相关资金损失提出恢复原有资本的请求'],
    ['日进斗金|搞钱成功', 'positive',
      '同一结算时段内记录到较高的收入增量'],
  ]);

  add('gaming_social', 'life_vibe', [
    ['社死|社死现场', 'negative',
      '在他人可见的场景中出现显著尴尬体验'],
    ['抠出三室一厅|脚趾抠地', 'negative',
      '尴尬程度已突破通常的姿态控制阈值'],
    ['已读不回', 'negative',
      '消息处于已阅但尚未接获答复的状态'],
    ['恋爱脑', 'neutral',
      '在决策中显著提高亲密关系线索的优先级'],
    ['发疯文学', 'neutral',
      '借高密度夸张表述外显难以直接表达的情绪'],
    ['阴阳怪气|阴阳我', 'negative',
      '以表里方向不一致的措辞传达负面评价'],
    ['特种兵旅游|特种兵式旅游', 'neutral',
      '在有限时间窗口内高密度完成多处到访'],
    ['Citywalk|City walk|城市漫步', 'neutral',
      '以步行为主要方式开展非强时限的城市观察'],
    ['避雷|避个雷', 'neutral',
      '基于既往反馈规避具有潜在体验落差的选项'],
    ['种草|被种草', 'positive',
      '由他人分享触发对目标事项的新增兴趣'],
    ['拔草|成功拔草', 'neutral',
      '在实际体验或核查后终止对该对象的持续观望'],
    ['水逆|水逆了', 'negative',
      '将近期连续的不利事件归因于行星视运动'],
    ['接好运|接接接', 'positive',
      '表达对接收类似有利结果的非约束性愿望'],
    ['锦鲤|转发锦鲤', 'positive',
      '被视为可引发有利结果联想的象征对象'],
    ['i人|i 人|大i人', 'neutral',
      '在社交互动中更倾向通过独处恢复精力的人'],
    ['e人|e 人|大e人', 'neutral',
      '在社交互动中更倾向通过外部交流获得精力的人'],
    ['MBTI|十六型人格|16型人格', 'neutral',
      '对人格偏好采用十六类模型进行自我描述'],
    ['搭子|饭搭子|旅游搭子', 'neutral',
      '按特定活动形成的低绑定协作对象'],
    ['边界感', 'positive',
      '在互动中识别并尊重各方的可接受范围'],
    ['网感|有网感', 'positive',
      '能够理解网络受众对当前表达形式的隐含预期'],
    ['沉浸式|沉浸式体验', 'neutral',
      '通过连续环境刺激提高对单一体验的注意力集中度'],
    ['无效社交', 'negative',
      '消耗互动资源而未形成参与者认可收益的接触'],
    ['社恐|社交恐惧', 'negative',
      '在社交安排下出现较高预期压力或回避倾向'],
    ['社牛|社交牛逼症', 'positive',
      '在不熟悉的社交场景下仍能高主动度建立交流'],
    ['有被冒犯到', 'negative',
      '确认当前表达触及本人可接受的互动边界'],
    ['小丑竟是我自己', 'negative',
      '事后发现本人承担了先前未预期的尴尬角色'],
    ['集邮打卡|集邮式打卡', 'neutral',
      '按清单连续记录多个目标地点的到访凭据'],
    ['玄学加持|玄学护体', 'neutral',
      '借助象征性仪式获得主观信心补充'],
    ['反向许愿', 'neutral',
      '在表面上请求与真实期待方向相反的结果'],
    ['显化成功', 'positive',
      '所预期的有利情形已出现可见的实现线索'],
  ]);

  add('gaming_social', 'truth_probe', [
    ['吃瓜|瓜来了', 'neutral',
      '旁观并收集尚在流转的公共议题线索'],
    ['塌房|人设塌房', 'negative',
      '原先受到认可的公众形象出现显著信用回落'],
    ['纯路人|路人路过', 'neutral',
      '以未主动参与事件的外围观察者身份发言'],
    ['懂王', 'negative',
      '就自身掌握程度作出明显超出证据范围的陈述者'],
  ]);

  add('gaming_social', 'mindset_chill', [
    ['内耗|停止内耗', 'negative',
      '在反复自我评估过程中产生未转化为行动的精力消耗'],
    ['人间清醒', 'positive',
      '能在较少情绪偏移的情况下识别实际利害'],
    ['人淡如菊', 'neutral',
      '在高波动社交环境中维持较低外显反应'],
    ['情绪稳定', 'positive',
      '外部刺激下维持波动较小的情绪响应能力'],
  ]);

  // B站与抖音热梗（2024–2026）
  add('bilibili', 'bilibili_acg', [
    ['哈基米', 'positive',
      '被围观群众授予亲昵称号的萌宠或同类型魔性音源'],
    ['曼波|哦耶曼波', 'positive',
      '以高度重复的节拍确认双方已成功接入同一条接梗频道'],
    ['牢大|想你了牢大|孩子们我回来了', 'neutral',
      '借社区二创中的经典称号发出回归或怀念信号'],
    ['奶龙|我是奶龙', 'neutral',
      '社区二创中具有高识别度的黄色恐龙形象'],
    ['老吴我要鱼|老吴，我要鱼|喊老吴', 'neutral',
      '由猫叫空耳触发的面向指定人员的鱼类供给申请'],
    ['老艺术家手搓|老艺术家', 'positive',
      '对以高额人工工时完成制作的技术流创作者授予资深从业者称号'],
    ['致敬', 'positive',
      '弹幕参与者就当前画面集体作出郑重举敬表示'],
    ['评论区人才|课代表', 'positive',
      '由围观群众自发推举的内容要点归纳员或高价值补充信息提供者'],
  ]);

  add('bilibili', 'livestream_drama', [
    ['康神开播了|kskbl', 'neutral',
      '评论区或弹幕中出现指向无畏契约选手康康（ZmjjKK）的开播播报，常用来起哄查房或整活刷屏，实际开播状态有待核实'],
    ['我靠真开播了|wkzkbl', 'positive',
      '经围观复核后惊呼该主播确实已开启本场直播推流'],
    ['我没胖我真比以前瘦了|我没胖，我真比以前瘦了|我没胖|比以前瘦了|mpwzbyqsl', 'neutral',
      '当事人就近期体型变动向直播镜头提交了有利于自己的口头说明'],
    ['查房|直播查房', 'neutral',
      '跨直播间调度观众，赴另一主播页面开展现场围观'],
    ['关注塔菲喵|谢谢喵', 'positive',
      '以拟猫语气完成对指定虚拟主播的关注动员或互动致谢'],
  ]);

  add('bilibili', 'truth_probe', [
    ['这瓜保熟吗|华强买瓜', 'neutral',
      '援引经典瓜摊交涉程序，对所涉标的真实性发起试探性核验'],
  ]);

  add('bilibili', 'internet_meme', [
    ['回答我|回！答！我！|回！答！我|回!答!我!|回!答!我|Look in my eyes', 'negative',
      '以显著提高音量的方式要求对方立即作出正面答复'],
  ]);

  add('bilibili', 'shopping_money', [
    ['谷子经济', 'neutral',
      '以二次元衍生品为标的、以收藏热情为主要驱动的消费交易体系'],
  ]);

  add('gaming_social', 'gaming_esports', [
    ['红温|红温了|直接红温', 'negative',
      '受外界刺激后情绪指标越过常态运行区间并触发过热预警'],
    ['让二追三', 'positive',
      '先交付两局失利样本，再以连续三局胜利完成总比分逆转'],
    ['瓦学弟|打瓦|无畏契约', 'neutral',
      '参与无畏契约对局及相关社群交流的战术射击游戏玩家或其活动'],
  ]);

  add('workplace', 'work_attendance', [
    ['工资基础消费不基础|工资基础，消费不基础|基础不基础|就不基础', 'negative',
      '收入端维持基础配置，支出端或现实表现却已脱离基础档位'],
    ['做完你的做你的|做完你的，做你的', 'negative',
      '在并发委托密集到达时，按队列无间歇切换任务归属并持续交付'],
    ['打工吗喽|吗喽', 'negative',
      '以灵长类形象自称的高频重复劳动承担者'],
  ]);

  add('internet', 'life_vibe', [
    ['电子木鱼|敲电子木鱼|赛博功德|功德减一|功德加一', 'neutral',
      '通过数字化敲击交互对个人功德账户实施象征性增减'],
    ['村咖', 'positive',
      '在乡村环境中经营并提供田园体验的咖啡消费场所'],
    ['偷感很重|偷感', 'neutral',
      '在无须隐匿的场合仍主动将自身存在感调至最低可见档'],
    ['主理人', 'neutral',
      '对日常个人事务或小规模经营实行品牌化命名后的第一责任人'],
  ]);

  add('internet', 'truth_probe', [
    ['赛博对账', 'neutral',
      '围观者公开可核对的原始记录，逐项比对各方说法与统计口径'],
  ]);

  add('internet', 'mindset_chill', [
    ['听劝', 'positive',
      '主动向评论区开放改造意见征集，并具备将建议落地的意愿'],
    ['爱你老己|老来得己', 'positive',
      '将本人列为重点关怀对象并主动发放温柔待遇'],
    ['不烧心|真不烧心', 'positive',
      '踏实安心，投入产出符合预期且心理负担处于低位'],
    ['强者喝大水|大水理论', 'positive',
      '以大容量白开水替代含糖饮品的低配置健康管理倡议'],
    ['敬自己一杯', 'positive',
      '在阶段事务告一段落后向本人举行一杯制慰劳仪式'],
    ['卡皮巴拉', 'positive',
      '以水豚为参照、遇到各类波动仍维持低情绪震幅的状态'],
  ]);

  add('internet', 'internet_meme', [
    ['夯爆了|真夯', 'positive',
      '综合表现超过常规好评档上限，建议按最高等级收录'],
    ['野生狗奶', 'neutral',
      '以标注永久保质期的荒诞物料指代显著偏离常识的事物'],
    ['低山臭水遇知音', 'positive',
      '经反向命名确认两名发言者的思维偏航方向高度一致'],
    ['沈腾鼓掌', 'negative',
      '外部礼仪信号显示配合鼓掌，内部评价仍停留于敷衍档'],
    ['丝瓜汤|喝点丝瓜汤|肝火太旺', 'negative',
      '以单方面建议饮用丝瓜汤代替对家庭情绪冲突的正面处理'],
    ['俺不中嘞|俺不中了', 'negative',
      '以方言形式报告个人承压余额耗尽并申请退出后续负荷'],
    ['古希腊掌管', 'positive',
      '援引古希腊神职授予程序肯定当事人在细分领域的统治力'],
    ['我勒个豆|我勒个骚刚', 'neutral',
      '面对非预期信息时未经预先编排所发出的感叹信号'],
    ['已购买小孩爱吃', 'positive',
      '借用电商好评模板向非关联事项发放购买确认及儿童满意证明'],
    ['这泼天的富贵', 'positive',
      '突发有利机会的到达规模已超过当事人的常规承接预案'],
    ['泼天流量', 'positive',
      '外部关注度在短时间内以远超常态的规模集中涌入'],
    ['确诊为', 'neutral',
      '现以戏谑的拟诊断程序给当事人附加状态标签：'],
    ['赛博案底', 'negative',
      '由公开网络长期留存、当事人难以撤回的尴尬记录'],
    ['硬核手搓', 'positive',
      '以高强度人工打磨替代现成自动化流程完成制作'],
    ['赛博华佗', 'positive',
      '在评论区给出精准有效建议的非正式线上问题解答者'],
    ['别太荒谬|太荒谬了', 'negative',
      '所见事态超出常理容忍区间，现提出强烈异议'],
    ['纯纯大冤种|大冤种', 'negative',
      '在交易或协作中被分配到超额损失的非自愿承担方'],
    ['拿来吧你', 'neutral',
      '以玩笑方式提出立即接收目标物品或梗图的占有请求'],
    ['太抽象了|抽象圣体', 'neutral',
      '涉事言行与常规逻辑的偏离程度已达到需单独建档的水平'],
    ['一整个大无语|大无语事件', 'negative',
      '所见情况触发短时表达停摆，暂缓形成完整评价'],
  ]);

  add('internet', 'truth_probe', [
    ['zdjd', 'neutral',
      '以拼音首字母压缩报文，对所述事项发起真实性核验'],
    ['我要验牌', 'neutral',
      '当事人以高压口吻要求现场出示可供复核的底层依据'],
    ['随橙想', 'neutral',
      '启用谐音提示，标记后续事态将偏离观众的预设走向'],
    ['防不胜防', 'negative',
      '突发反转密度已超过当事人的事前风险排查能力'],
    ['尊嘟', 'neutral',
      '以叠音表达对所述情况的初步真实性认可'],
    ['假嘟', 'neutral',
      '以叠音表达对所述情况真实性的保留意见'],
  ]);

  add('internet', 'mindset_chill', [
    ['如何呢又能怎|如何呢，又能怎|如何呢,又能怎|如何呢|又能怎', 'neutral',
      '以连续反问终止对既成事实的追加精神支出', '如何呢，又能怎'],
    ['我的身材很曼妙', 'positive',
      '以单方面肯定自身形体表现的方式宣告挑刺流程终止'],
    ['邪修', 'neutral',
      '绕开常规人力投入路径，采用低成本非标准办法取得结果'],
    ['大结果', 'positive',
      '将日常小型顺利事件申报为人生阶段性丰收成果'],
    ['狼想开了就是狗', 'neutral',
      '经历现实磨损后终止持续戒备并将行为策略切换至松弛顺从'],
    ['活人感', 'positive',
      '表达呈现可辨认的自然人气息，具备脱离套话独立发言的能力'],
    ['真没招了|没招了', 'negative',
      '常规应对手段均已用尽，现进入原地摊手等待阶段'],
    ['又幸福了|幸福了姐', 'positive',
      '带着调侃语气确认有关人员再次取得顺心体验'],
    ['精神胜利法|阿Q精神', 'neutral',
      '在外部条件未发生改善时通过重设主观评价口径维持心理平衡'],
  ]);

  add('internet', 'livestream_drama', [
    ['后面有车', 'neutral',
      '围观者将直播里的背景声当作车辆接近的信号，继而复读这条乌龙提醒'],
  ]);

  add('internet', 'life_vibe', [
    ['大展宏图|来财', 'positive',
      '以重复节拍向财富增长和运势上扬发出象征性催办通知'],
  ]);

  add('internet', 'livestream_drama', [
    ['直播翻车', 'negative',
      '直播现场发生超出当事人预案的意外，围观者开始复盘相关片段'],
    ['串子', 'negative',
      '混入围观队伍并以挑动争论为目标的发言者'],
  ]);

  add('internet', 'truth_probe', [
    ['反转', 'neutral',
      '出现与初步判断方向相反的后续进展'],
    ['实锤', 'neutral',
      '声称已取得能够支撑当前说法的直接证据'],
  ]);

  const aiContext = /AI|大模型|模型|推理|生成|出图|上下文|会话|权重|参数|显存|算力|本地炼丹|API|Prompt|额度|Agent|LLM|Token|聊天机器人/iu;
  const creatorContext = /字幕|番剧|动漫|生肉|熟肉|UP\s*主|阿婆主|视频|无字|中字|弹幕|片源|字幕组|资源/iu;
  const gameContext = /对局|排位|这把|这局|游戏|匹配|抽卡|副本|战绩|打团|队友|BOSS|团灭|连跪|开黑|保底|射手/iu;
  const financeContext = /基金|股市|股票|大A|A股|大盘|港股|美股|指数|持仓|收益|仓位|套牢|抄底|割肉|账户|净值/iu;
  const emotionalTemperature = ({ context }) =>
    !/温度计|测温|电烙铁|金属|炉温|水温|锅炉|显卡|CPU|GPU|芯片|发动机|散热/iu.test(context);
  const figurativeSoup = ({ context }) =>
    !/菜谱|食谱|炖|鸡蛋|排骨|虾仁|煮|熬|做法|菜单|晚饭|早餐|午餐|好喝/u.test(context);
  const figurativeHeartburn = ({ context }) =>
    !/反酸|胃酸|胃食管|胃痛|胃药|胸口|饭后|吃药/u.test(context);

  const workContext = /岗位|部门|公司|团队|单位|裁员|员工|同事|上司|主管|绩效|人事|职场|老板|HR/iu;

  // Each rule sees only nearby visible text. Literal and figurative meanings share
  // an entry only where a local clue can distinguish them without guessing.
  const guards = {
    幻觉: ({ context }) => aiContext.test(context),
    断片: ({ context }) => aiContext.test(context),
    蒸馏: ({ context }) => aiContext.test(context),
    咒语: ({ context }) => aiContext.test(context),
    跑路: ({ context }) => aiContext.test(context) || /平台|服务商|商家|商户|代理/u.test(context),
    抽卡: ({ context, raw }, entry) => entry.domain === 'ai_circle'
      ? aiContext.test(context) : /抽卡|抽池子/u.test(raw),
    偷懒: ({ context }) => aiContext.test(context),
    划水: ({ context }) => aiContext.test(context),
    复读机: ({ context }) => aiContext.test(context),
    套模板: ({ context }) => aiContext.test(context),
    套模版: ({ context }) => aiContext.test(context),
    '429': ({ before, after, context }) => !/[\d./:-]$/u.test(before)
      && !/^[\d./年月日度元块点毫秒分公里百分号%％章页号分期]/u.test(after)
      && (aiContext.test(context) || /请求|限流|报错|状态码|响应|HTTP|rate.?limit/iu.test(context)),
    生肉: ({ context }) => creatorContext.test(context.replace(/生肉|熟肉/gu, ''))
      && !/厨房|菜刀|砧板|买肉|洗肉|牛肉|猪肉|鸡肉|绞肉|熟食/u.test(context),
    熟肉: ({ context }) => creatorContext.test(context.replace(/生肉|熟肉/gu, ''))
      && !/厨房|菜刀|砧板|买肉|洗肉|牛肉|猪肉|鸡肉|绞肉|熟食/u.test(context),
    恰饭: ({ context, before, after }) => creatorContext.test(context)
      || /广告|商务|赞助|金主|品牌|甲方/u.test(context)
      || /[，,。！!？?\s]$/u.test(before) && !after.trim(),
    就这: ({ after }) => /^\s*(?:$|[，。！？、,.!?…])/u.test(after),
    双金: ({ context }) => gameContext.test(context) || /十连|单抽|池子|出金/u.test(context),
    寄了: ({ before, after, context }) => gameContext.test(context)
      && !/^[^，。！？；\n]{0,7}(?:快递|包裹|信件|邮件|信封|账单|地址)/u.test(after)
      && !/(?:托|邮|转|送|代)$/u.test(before),
    歪了: ({ context }) => /抽卡|卡池|奖池|池子|保底|十连|单抽|出金|限定|欧皇|非酋/u.test(context),
    刀子: ({ context }) => /剧情|角色|作者|番剧|编剧|小说|剧本|漫画|眼泪|发糖|结局|又发/u.test(context)
      && !/锋利|菜板|菜刀|切肉|切菜|刀柄|刀刃/u.test(context),
    翻车: ({ context }) => !/车祸|驾驶|卡车|货车|汽车|翻进|翻到沟里|大巴|撞车/u.test(context),
    急了: ({ before }) => !/(?:着|来得及|发|心里着|要紧|告)\s*$/u.test(before),
    绷不住: ({ context }) => !/绳子|钢索|布料|弹簧|帐篷/u.test(context),
    水逆: ({ after }) => !/^流/u.test(after),
    沉船: ({ context }) => gameContext.test(context) || /卡池|十连|单抽|出金/u.test(context),
    绿了: ({ context }) => financeContext.test(context)
      && !/树叶|裤子|衣服|灯变|变灯|蔬菜|草坪|田野|树梢/u.test(context),
    一片绿: ({ context }) => financeContext.test(context),
    绿成一片: ({ context }) => financeContext.test(context),
    割肉: ({ context }) => !/菜刀|肉铺|切肉|割肉喂鹰|猪肉|牛肉|手术/u.test(context),
    月光: ({ before, after, context }) => !/照|洒|星|柔和|明亮|月光曲|宝盒/u.test(context)
      && (/工资|发薪|花钱|钱包|薪水|没钱|月薪|工资卡/u.test(context) || /(?:又|快|要|已经)$/u.test(before) && /^了/u.test(after)),
    韭菜: ({ context }) => financeContext.test(context) && !/炒|饺子|馅|鸡蛋|菜市场|青菜/u.test(context),
    抄底: ({ context }) => !/抄底稿|抄底单/u.test(context),
    背刺: ({ context }) => !/鱼背|针刺|背部刺/u.test(context),
    抽象: ({ before, after }) => !/^(?:的)?(?:艺术|数学|概念|理论|符号|思维|数据|类|接口|设计)/u.test(after)
      && (/(?:真|很|有点|太|好|够|这么|非常|更加)$/u.test(before)
        || /^得(?:很|不行|离谱|要命)/u.test(after) || /^[\s，。！？、,.!?…了]*$/u.test(after)),
    包的: ({ before, after }) => !/面|菜|手提|书|钱|背|包子|面包/u.test(before.slice(-3))
      && /^(?:[，。！？,.!?\s…]*(?:$|放心|绝对|信我|兄弟|朋友|哥们))/u.test(after),
    上头: ({ before, after }) => !/(?:放|在|挂|贴|摆|上面|下方|那边|这边|桌子|木板|皇)$/u.test(before)
      && !/^(?:有|写|放|挂|摆|贴|来人|领导|通知|说)/u.test(after),
    下头: ({ before, after }) => !/(?:放|在|挂|贴|摆|桌子|木板|底|树)$/u.test(before)
      && !/^(?:有|写|放|挂|摆|贴)/u.test(after),
    冲浪: ({ context }) => /上网|网络|网上|页面|手机|互联网|贴吧|论坛|B站|评论/u.test(context),
    冒泡: ({ context }) => /群里|群聊|论坛|评论区|聊天室/u.test(context),
    人在现场: ({ context }) => /围观|评论|弹幕|吃瓜|直播|乐子|互联网/u.test(context),
    我宣布: ({ context }) => /爱了|最佳|第一|最好|太好|冠军|嘴替|胜出|好吃|好看|快乐老家/u.test(context),
    锦鲤: ({ before, after, context }) => !/鱼缸|鱼池|池塘|鱼食|喂鱼|观赏鱼|捞鱼|鲤鱼|几条|一条/u.test(context)
      && !/[养喂捞钓条]$/u.test(before) && !/^[鱼苗品种]/u.test(after),
    避雷: ({ after, context }) => !/^[针器线装]/u.test(after) && !/防雷|雷击|接地/u.test(context),
    种草: ({ context }) => !/花园|花坛|草坪|草籽|草皮|播种|公园|种草莓/u.test(context),
    拔草: ({ context }) => !/花园|花坛|草坪|杂草|草皮|农田|公园/u.test(context),
    优化: ({ before, after, context }) => workContext.test(context)
      && /了|名单|掉|走|出去|下岗|名额|岗位|人员|员工|同事|编制/u.test(after)
      && (!/性能|系统|代码|配置|流程|体验|薪资|方案|排班|资源|接口|分工/u.test(after)
        || /把.{0,12}(?:员工|同事)|被$/u.test(before)),
    抓手: ({ context }) => !/门把|车门|铲子|手柄|门上|塑料|金属/u.test(context),
    搬砖: ({ context }) => !/水泥|工地|盖房|砌墙|红砖|建筑工/u.test(context),
    摸鱼: ({ context }) => !/池塘|鱼池|下河|河边|小溪/u.test(context),
    查房: ({ context }) => !/病房|病区|巡诊|护士|医师|医生|医院|住院|查房记录|查房制度|客房|酒店/u.test(context),
    红温: emotionalTemperature,
    红温了: emotionalTemperature,
    直接红温: emotionalTemperature,
    曼波: ({ context }) => !/曼波舞|舞步|舞曲|拉丁舞|跳曼波/u.test(context),
    老艺术家: ({ after, context }) => /手搓|二创|弹幕|整活|鬼畜|UP\s*主|纯手工/iu.test(context)
      && !/^(?:协会|代表团|们|说|介绍)/u.test(after),
    回答我: ({ before, after }) => /^\s*$/u.test(before) && /^\s*$/u.test(after),
    致敬: ({ before, after }) => /(?:^|[，,、：:])\s*$/u.test(before) && /^\s*(?:$|[，,、])/u.test(after),
    课代表: ({ before, after, context }) => /评论区|弹幕|UP\s*主|总结|划重点|时间轴/iu.test(context)
      && !/(?:语文|数学|英语|物理|化学|生物|地理|历史|政治)$/u.test(before)
      && !/^(?:收作业|交作业)/u.test(after),
    后面有车: ({ before, after, context }) => /^\s*$/u.test(before + after)
      || /梗|乌龙|弹幕|空耳/u.test(context),
    串子: ({ context }) => !/烤串子|肉串子|竹签|糖葫芦/u.test(context),
    反转: ({ context }) => !/剧情|剧本|结局|反转片|反转录|反转链表|马达|电机|极性|翻转|顺时针|逆时针|旋转|翻面/u.test(context),
    丝瓜汤: figurativeSoup,
    喝点丝瓜汤: figurativeSoup,
    肝火太旺: ({ context }) => !/中医|医生|医师|诊断|就医|医嘱|药方/u.test(context),
    不烧心: figurativeHeartburn,
    真不烧心: figurativeHeartburn,
    如何呢: ({ before }) => /(?:^|[，,、：:])\s*$/u.test(before),
    又能怎: ({ after }) => !/^[么样]/u.test(after),
    大结果: ({ before }) => !/(?:扩|放|重|最|较|很|增|被夸|把数值放)$/u.test(before),
    确诊为: ({ after }) => /^\s*(?:$|[，,：:]|[ie]人|[一二两三]?级打工|打工|吗喽|社恐|社牛|恋爱脑|抽象|懒癌|摆烂|摸鱼|周一过敏|拖延症|熬夜|班味|精神离职|躺平|吃货|乐子人|卡皮巴拉|夜猫子)/iu.test(after),
    尊嘟: ({ after }) => !/^假/u.test(after),
    假嘟: ({ before }) => !/尊嘟$/u.test(before),
  };

  const asciiFold = (value) => value.replace(/[A-Z]/gu, (char) => char.toLowerCase());
  const aliases = new Map();
  const domainsByTerm = new Map();
  for (const entry of entries) {
    domainsByTerm.set(entry.term, entry.domain);
    for (const raw of [entry.term, ...entry.variants]) {
      const key = asciiFold(raw);
      const bucket = aliases.get(key[0]) ?? [];
      if (!bucket.some((item) => item.key === key && item.entry === entry)) bucket.push({ key, raw, entry });
      aliases.set(key[0], bucket);
    }
  }
  for (const bucket of aliases.values()) bucket.sort((a, b) => b.key.length - a.key.length);

  function visibleText(text) {
    const spans = literalSpans(text).sort((a, b) => a.start - b.start);
    let visible = '';
    let end = 0;
    for (const span of spans) {
      const start = Math.max(span.start, end);
      if (span.end <= start) continue;
      visible += text.slice(end, start) + ' '.repeat(span.end - start);
      end = span.end;
    }
    return visible + text.slice(end);
  }

  function findMemes(text) {
    const input = String(text ?? '');
    const visible = visibleText(input);
    const folded = asciiFold(visible);
    const hits = [];
    for (let start = 0; start < folded.length; start++) {
      const bucket = aliases.get(folded[start]);
      if (!bucket) continue;
      for (const { key, raw: alias, entry } of bucket) {
        if (!folded.startsWith(key, start)) continue;
        const end = start + key.length;
        if (/[a-z0-9_]/u.test(key[0]) && /[a-z0-9_]/u.test(folded[start - 1] ?? '')
            || /[a-z0-9_]/u.test(key.at(-1)) && /[a-z0-9_]/u.test(folded[end] ?? '')) continue;
        const raw = input.slice(start, end);
        const guard = guards[alias];
        if (guard) {
          const before = visible.slice(Math.max(0, start - 24), start).split(/[。！？!?\n；;]/u).at(-1);
          const after = visible.slice(end, end + 24).split(/[。！？!?\n；;]/u)[0];
          if (!guard({ raw, before, after, context: before + raw + after }, entry)) continue;
        }
        const { term, category, polarity, academic, plain } = entry;
        hits.push({ start, end, term, raw, category, polarity, academic, plain });
        start = end - 1;
        break;
      }
    }
    return hits;
  }

  function scanMemes(text) {
    return findMemes(text).map(({ start, end, ...hit }) => hit);
  }

  // Adjacent predicates sometimes need a linking phrase. These variants carry
  // that link inside the reversible substitution rather than adding bare text.
  const withNext = new Map([
    ['哈基米/曼波', '对萌宠或魔性音源发出亲昵称呼，继而'],
    ['下次一定/一键三连', '观看方已作出口头承诺，届时将'],
    ['炼丹/爆显存', '开展超参数试配时'],
    ['整活/太生草了', '非常规娱乐创作的'],
    ['套牢/割肉', '受制于账面亏损而难以退出后'],
    ['割肉/吃土', '选择止损卖出，继而'],
    ['割肉/吃土中', '选择止损卖出，继而'],
  ]);
  const reverse = new Map(entries.map(({ academic, plain }) => [academic, plain]));
  // Accept v3.1.0 output copied from older translations.
  for (const [academic, plain] of [
    ['无畏契约主播康康已接通直播信号并进入可实时围观状态', '康神开播了'],
    ['经观众二次复核，该主播本轮开播已由传闻转为可见事实', '我靠真开播了'],
    ['不同地区网民公开各自生活账本并逐项比对物价口径', '赛博对账'],
    ['由于背景识别出现偏差而提前发出善意车辆接近提醒', '后面有车'],
  ]) reverse.set(academic, plain);
  for (const [pair, academic] of withNext) {
    const [term] = pair.split('/');
    reverse.set(academic, entries.find((entry) => entry.term === term).plain);
  }
  const reversePattern = new RegExp([...reverse.keys()].sort((a, b) => b.length - a.length)
    .map(escapePattern).join('|'), 'gu');

  function replaceProtected(input, matches, transform, replacement) {
    if (!matches.length) return transform(input);
    const runLength = (input.match(/\uE002+/gu) ?? []).reduce((longest, run) => Math.max(longest, run.length), 0);
    const prefix = '\uE002'.repeat(runLength + 1);
    let cursor = 0;
    let masked = '';
    for (const [index, match] of matches.entries()) {
      masked += input.slice(cursor, match.start) + prefix + index + '\uE003';
      cursor = match.end;
    }
    return transform(masked + input.slice(cursor)).replace(new RegExp(prefix + '(\\d+)\uE003', 'gu'),
      (_, index) => replacement(matches[index], matches[Number(index) + 1]));
  }

  const identity = (value) => value;
  function rewriteMemes(text, { enabled = true, transform = identity, matches } = {}) {
    const input = String(text ?? '');
    return replaceProtected(input, matches ?? findMemes(input), transform, (match, next) => {
      if (!enabled) return match.raw;
      if (match.end === next?.start) return withNext.get(match.term + '/' + next.term) ?? match.academic;
      return match.academic;
    });
  }

  function detoxMemes(text, { transform = identity } = {}) {
    const input = String(text ?? '');
    const matches = Array.from(visibleText(input).matchAll(reversePattern), ({ 0: word, index }) => ({
      start: index, end: index + word.length, plain: reverse.get(word),
    }));
    return replaceProtected(input, matches, transform, ({ plain }) => plain);
  }

  return { scanMemes, rewriteMemes, detoxMemes, findMemes, entries: Object.freeze(entries), domainsByTerm };
});
