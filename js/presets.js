(function (root) {
  'use strict';
  const source = 'molang163/chinese-natural-reply';
  const presets = [
    { mode: 'dragon', label: '不想上班', text: '我今天不想上班' },
    { mode: 'dragon', label: '抄歌词表白', text: '他抄歌词把喜欢改成了特别喜欢，是不是在表白' },
    { mode: 'dragon', label: '明天上线', text: '代码写完了，明天大概能上' },
    { mode: 'dragon', label: '作业写不完', text: '这周作业多得写不完，好烦啊' },
    { mode: 'dragon', label: '穿不穿秋裤', text: '我妈非让我穿秋裤，到底多少度该穿啊' },
    { mode: 'dragon', label: 'AI 还是人写的', text: '周末的风很轻，咖啡刚好温热，这是AI写的还是人写的' },
    { mode: 'dragon', label: '今天天气很好', text: '今天天气很好' },
    { mode: 'dragon', label: '奶茶好喝', text: '这家奶茶真好喝' },
    { mode: 'dragon', label: '买了冰美式', text: '我刚买了一杯冰美式' },
    { mode: 'dragon', label: '明天发 PPT', text: '明天下午两点把PPT发你' },
    { mode: 'dragon', label: '班味太重', text: '家人们谁懂啊，今天班味太重了' },
    { mode: 'dragon', label: '已老实求放过', text: '已老实，求放过' },
    { mode: 'dragon', label: 'UP主又鸽了', text: 'UP主又鸽了，下次一定一键三连' },
    { mode: 'dragon', label: '模型降智', text: '这模型今天降智了，上下文爆了还疯狂叠甲' },
    { mode: 'dragon', label: '游戏硬控', text: '被这游戏硬控了三小时，还吃满大保底' },
    { mode: 'dragon', label: '康神开播了', text: '康神开播了，kskbl' },
    { mode: 'dragon', label: '如何呢又能怎', text: '如何呢，又能怎，爱你老己' },
    // The four verbatim presets are from SKILL.md, under “例子”.
    { mode: 'human', label: '经典原话 · 抄写表白', text: '纸面上能确认的是，他写出的表达比原文更热烈；至于这是否是有意向对方传达心意，仅凭这两处改字还不能完全确定。', source },
    { mode: 'human', label: '经典原话 · 停止自动空转', text: '已标记为等待真实试用确认，停止自动空转。开发、合成验证和交付包均已保存。收到上一条范围确认后继续，无需重做已有修复或回归。', source },
    { mode: 'human', label: '经典原话 · 工期暂估', text: '我会预留半天到一天做集中验收和小范围返修。这是按工作量给的暂估，不是那个 AI 的实时完工倒计时；发现关键流程不成立就需要重新估。', source },
    { mode: 'human', label: '经典原话 · 安慰模板', text: '听起来你对自己很失望，心里也挺难受的。先别急着给自己下“干不好”的结论，也不用逼自己马上振作起来。如果愿意，跟我说一点就好，不用整理好再讲。', source },
    { mode: 'audit', label: '高含龙量示例', text: '**本轮结论是：** 纸面上能确认的是，交付包已完成合成验证，但仅凭 2 项读回检查通过，还不能确定真实试用效果。没有修改原有配置，回归测试记录保持不变。听起来你有些着急，先别急着给自己下结论。\n[中文自然回应](https://github.com/molang163/chinese-natural-reply)\n| 验证 | 进度 |\n| --- | --- |\n| 复验 | 待核验 |' },
  ];
  if (typeof module === 'object' && module.exports) module.exports = presets;
  else root.AstraPresets = presets;
})(typeof window === 'object' ? window : globalThis);
