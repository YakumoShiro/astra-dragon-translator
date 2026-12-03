(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AstraAuditor = factory();
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';

  // Patterns adapted from molang163/chinese-natural-reply, evals/tools/metrics.py (MIT).
  // See README.md for the upstream revision and license.
  const core = [
    { id: 'defensive', label: '防御 / 边界', weight: 24, pattern: /不能确定|还不能|不能据此|不足以|不代表|没有证据|尚未(?:证实|确认|验证|复验|核实)|仅凭|不能保证|没法保证|无法(?:保证|确认|判断|完整)|未必|能确认的是|很容易猜错|把握(?:很低|不大|低)|没什么把握|限定于|并不等于|暂估|预留|很弱的线索/gu },
    { id: 'untouched', label: '没改什么', weight: 16, pattern: /没有(?:修改|改动|删除|动)|未(?:删除|修改|改动)|均未|保持不变|不新增|无需重做|停止自动空转/gu },
    { id: 'officialese', label: '官腔造词', weight: 18, pattern: /因此|据此|即可|现已|本次|本轮|核验|复验|落实|闭环|收口|兜底|合成验证|有界授权|整体验收|真实试用确认|交付包/gu },
    { id: 'verification', label: '验证细节', weight: 16, pattern: /\p{Nd}+\s*项[^\n]{0,6}(?:通过|检查)|校验|读回|回归测试|回归/gu },
    { id: 'comfort', label: '安慰模板', weight: 14, pattern: /听起来你|先别急着给自己下结论|不用逼自己马上振作|也很正常|先缓一缓|我陪你|不用整理好再讲/gu },
    { id: 'colon', label: '冒号揭晓', weight: 12, pattern: /(?:的是|就是|在于|原因是|结论是|区别是)：/gu },
  ];

  const extra = [
    { id: 'bold', label: '加粗', pattern: /\*\*[^*\n]+\*\*/gu },
    { id: 'link', label: '网页链接', pattern: /\]\(https?:\/\//gu },
    { id: 'table', label: '表格', pattern: /(?<![^\n])\s*\|[^\n]*\|\s*(?![^\n])/gu },
    { id: 'skill', label: '宣布技能', pattern: /chinese-natural-reply|中文自然回应|中文自然回复|技能/gu },
  ];

  const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (character) => escapes[character]);
  }

  function inspect(text, rules) {
    return rules.map(({ id, label, weight, pattern }) => {
      const hits = Array.from(text.matchAll(pattern), (match) => ({
        text: match[0], start: match.index, end: match.index + match[0].length,
      }));
      const result = { id, label, count: hits.length, hits };
      if (weight !== undefined) {
        result.weight = weight;
        result.points = weight * Math.min(hits.length, 2) / 2;
      }
      return result;
    });
  }

  function highlight(text, groups) {
    const events = groups.flatMap(({ id, label, hits }, priority) => hits.flatMap(({ start, end }) => [
      { at: start, delta: 1, id, label, priority },
      { at: end, delta: -1, id, label, priority },
    ])).sort((a, b) => a.at - b.at);
    const active = new Map();
    let html = '';
    let cursor = 0;
    for (const { at, delta, id, label, priority } of events) {
      if (at > cursor) {
        const slice = escapeHtml(text.slice(cursor, at));
        const matched = [...active.values()].sort((a, b) => a.priority - b.priority);
        if (matched.length) {
          const title = matched.map((rule) => rule.label).join('、');
          html += '<mark data-cat="' + escapeHtml(matched[0].id) + '" title="' + escapeHtml(title) + '">' + slice + '</mark>';
        } else html += slice;
        cursor = at;
      }
      if (delta > 0) active.set(id, { id, label, priority });
      else active.delete(id);
    }
    return html + escapeHtml(text.slice(cursor));
  }

  function audit(value) {
    const text = String(value ?? '');
    const dimensions = inspect(text, core);
    const diagnostics = inspect(text, extra);
    const score = dimensions.reduce((sum, dimension) => sum + dimension.points, 0);
    let rating = '人话清透';
    if (score >= 75) rating = '真龙现身';
    else if (score >= 50) rating = '龙鳞显现';
    else if (score >= 25) rating = '淡淡龙气';
    return { score, rating, dimensions, diagnostics, html: highlight(text, [...dimensions, ...diagnostics]) };
  }

  return { audit, escapeHtml };
});
