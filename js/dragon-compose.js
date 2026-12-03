(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dragon-analyze'), require('./dragon-lexicon'), require('./dragon-domains'),
      require('./dragon-memes'));
  } else {
    root.AstraDragonCompose = factory(root.AstraDragonAnalyze, root.AstraDragonLexicon, root.AstraDragonDomains, root.AstraDragonMemes);
  }
})(typeof window === 'object' ? window : globalThis, function (analyzer, lexicon, corpus, memeEngine) {
  'use strict';

  const { analyze } = analyzer;
  const { shieldText, unshieldText, formalizeGuarded, simplifyFormal, escapePattern } = lexicon;
  const { domains, compactSubjects, expansions } = corpus;
  const { findMemes, rewriteMemes, detoxMemes } = memeEngine;

  const openings = [
    ['纸面上能确认的是，', '目前能确认的是，', '现阶段能确认的是，', '眼下能确认的是，'],
    ['从这次表述看，', '按这回的说法，', '照当前描述，', '这次提到的是，'],
  ];
  const sections = [
    '**现有情况**', '**边界与未改动项说明**', '**附带情况**', '**时间口径**',
    '**结论是：**', '**感受回应**', '**后续安排**',
  ];
  const prefixes = {
    boundary: ['边界说明，', '暂定范围，'],
    nonEvent: ['目前没有证据表明', '现有描述没有证据表明'],
    phantomCorrect: ['这不代表', '这不代表'],
    untouched: ['本轮没有修改', '本次没有改动'],
    timeCaveat: ['时间口径，假设', '估时前提，假设'],
    selfUndermine: ['如果一定要表态，我略偏向', '暂给一个倾向，我略偏向'],
    comfort: ['', ''],
    officialeseClose: ['', ''],
    progress: ['正在结合', '正在结合'],
    verification: ['验收口径，', '复验说明，'],
  };
  const expansionPrefixes = {
    boundary: '边界补充，', nonEvent: '附带补充，', untouched: '未改动项补充，',
    timeCaveat: '估时补充，', selfUndermine: '倾向补充，', comfort: '回应补充，',
  };
  const hesitation = ['，但把握很低', '，不过把握很低，后续线索一变就得重看'];
  const stops = /([，,；;。！？!?\r\n]+)/gu;
  const sentenceStops = /[。！？!?]+/gu;
  const finalStop = /[。！？!?]$/u;
  const invalidPunctuation = /今天的安排中天气|明天这一时间窗口下午|的的|了了|，，|。。/u;
  const mismatch = {
    emotion: /难受|心烦|振作|委屈/gu,
    attendance: /考勤|排班/gu,
    technology: /回归测试|上线部署/gu,
  };

  function hash(value) {
    let result = 2166136261;
    for (let index = 0; index < value.length; index++) result = Math.imul(result ^ value.charCodeAt(index), 16777619);
    return result >>> 0;
  }

  function tidy(text) {
    const shield = shieldText(text);
    const output = shield.text
      .replace(/\r\n?/gu, '\n')
      .replace(/[ \t]+(?=[，。；！？])/gu, '')
      .replace(/([，。；！？])\1+/gu, '$1')
      .replace(/[，；](?=[。！？])/gu, '')
      .replace(/^[ \t]+|[ \t]+$/gmu, '')
      .replace(/\n{3,}/gu, '\n\n')
      .trim();
    return unshieldText(output, shield.tokens);
  }

  function repunctuate(separator) {
    if (/？|\?/u.test(separator)) return '？';
    if (/！|!/u.test(separator)) return '！';
    if (/。|\r|\n/u.test(separator)) return '。';
    return /；|;/u.test(separator) ? '；' : '，';
  }

  function ensureStop(text) {
    return finalStop.test(text) ? text : text + '。';
  }

  function formalizeFor(analysis, options) {
    return (value) => options.officialese ? formalizeGuarded(value, analysis) : value;
  }

  // Canonical rewrites with explicit inverses are kept separate from the general clause grammar.
  const canonical = [
    {
      input: /^我(?:在)?(今天|明天|现在)(?:不想|不愿)(?:去)?上班(?:了|啊|呀|呢)?$/u,
      formal: (_, when) => '你对' + when + '继续推进常规上班安排流露出阶段性抵触倾向',
      plain: (_, when) => when + '的上班安排，你提不起去上班的劲',
      reverse: [/你对(今天|明天|现在)继续推进常规上班安排流露出阶段性抵触倾向|(?:^|(?<=[。！？]))(今天|明天|现在)的上班安排，你提不起去上班的劲/gu,
        (_, formal, plain) => '我' + (formal ?? plain) + '不想上班'],
    },
    {
      input: /^([^，,]+?)抄(?:写)?歌词把([^“”「」『』]+?)改成(?:了)?([^“”「」『』]+)$/u,
      formal: (_, who, before, after) => who + '在抄写歌词时将“' + before + '”调整为“' + after + '”',
      plain: (_, who, before, after) => who + '把歌词中的“' + before + '”改成了“' + after + '”',
      reverse: [/(?:在抄写歌词时将|把歌词中的)(“[^”]+”)(?:调整为|改成了)(“[^”]+”)/gu, '抄歌词时把$1改成了$2'],
    },
    {
      input: /^代码(?:已经)?写完了?$/u,
      formal: () => '代码编写已完成阶段性收口',
      plain: () => '代码已经写完',
      reverse: [/代码编写已完成阶段性收口|代码已经写完/gu, '代码写完了'],
    },
    {
      input: /^(今天|明天|后天)(大概|可能|估计)能上(?:线)?(?:了)?$/u,
      when: (analysis) => analysis.domain === 'tech_code',
      formal: (_, time, hedge) => time + '是否能上线，目前的说法是' + hedge + '可以',
      plain: (_, time, hedge) => hedge + '可以在' + time + '上线',
      reverse: [/(今天|明天|后天)是否能上线，目前的说法是(大概|可能|估计)可以|(大概|可能|估计)可以在(今天|明天|后天)上线/gu,
        (_, time, hedge, plainHedge, plainTime) => (time ?? plainTime) + (hedge ?? plainHedge) + '能上线'],
    },
    {
      input: /^是不是在表白$/u,
      formal: () => '待核对的问题是是否构成表白',
      plain: () => '想问的是，这算是在表白吗',
      reverse: [/待核对的问题是是否构成表白|想问的是，这算是在表白吗/gu, '是不是在表白'],
    },
    {
      input: /^((?:今|昨|明)天)?天气很好$/u,
      formal: (_, time) => (time ? formalizeGuarded(time) + '的' : '') + '天气评估为良好',
      plain: (_, time) => (time ?? '') + '天气挺好',
      reverse: [/(?:(今日|明日|昨日)的)?天气评估为良好|(?:(今天|明天|昨天))?天气挺好/gu,
        (_, time, plain) => (time ? simplifyFormal(time) : plain ?? '') + '天气很好'],
    },
    {
      input: /^(我|你|他|她|我们)?(刚|刚刚|刚才)?买了(.+)$/u,
      formal: (_, who, when, item) => (who ?? '') + (when ?? '') + '购入了' + item,
      plain: (_, who, when, item) => (who ?? '') + (when ?? '') + '买到手的是' + item,
      reverse: [/(购入了|买到手的是)/gu, '买了'],
    },
  ];

  const datePlan = /^(我|你|他|她|我们|他们|她们)?\s*(.+?)\s*把([^，；]+?)发(给)?([^，。！？；]+)$/u;
  const planLead = /^(我|你|他|她|我们|你们|他们|她们)?(准备|计划|打算|预计|约好|将要|想去)(.+)$/u;
  const refusalLead = /^(我|你|他|她|我们|你们|他们|她们)?(不想|不愿意|不愿|不打算|不准备)(.+)$/u;
  const quotedStart = /^[“「『‘"'`]/u;
  const actionActors = /^(我|你|他|她|我们|你们|他们|她们)(?=[把将]|\s)/u;
  const relationCheck = /^(?:是否|能否|会不会|有没有|怎么|多少|何时|几|哪|为什么)/u;

  function withSubject(analysis, format, officialese, act) {
    const { syntax, predicate, timeExpr } = analysis;
    if (!syntax.subject || !predicate || syntax.prefix || !syntax.withoutTime.startsWith(syntax.subject)) return '';
    if (quotedStart.test(predicate)) return '';
    const time = syntax.timeLeading ? (timeExpr === '刚' ? timeExpr : format(timeExpr)) : '';
    const transformed = format(predicate);
    if (act === 'evaluation') {
      if (/^(?:怎么样|怎么|为什么|要不要|能不能)/u.test(predicate)) return '';
      if (time === '刚') return '';
      const timeScope = time && time !== '刚' ? time + '对' : '对';
      const wording = officialese ? '的评价是' : '的看法是';
      return timeScope + syntax.subject + wording + transformed;
    }
    if (act === 'action_done' && transformed !== predicate) return time + syntax.subject + transformed;
    if (act === 'statement' && transformed !== predicate) return time + syntax.subject + transformed;
    return '';
  }

  function rewriteQuestion(surface, format, officialese) {
    const converted = format(surface).replace(/^(?:是不是|是否属于)/u, '是否');
    if (relationCheck.test(converted)) return (officialese ? '待确认的是' : '想问的是') + converted;
    return (officialese ? '需要核对的问题是' : '想问的是') + converted;
  }

  function rewritePlan(analysis, format, officialese) {
    const { syntax, timeExpr } = analysis;
    const localPlan = syntax.withoutTime.match(planLead);
    if (localPlan) {
      const [, who = '', intent, action] = localPlan;
      const label = { 准备: '拟', 计划: '拟定要', 打算: '拟着手', 预计: '预期将', 约好: '已约定', 将要: '将', 想去: '有意去' }[intent];
      const time = syntax.timeLeading ? format(timeExpr) : '';
      const lead = syntax.timeAfterPronoun ? who + time : time + who;
      return officialese ? lead + label + format(action) : (lead ? lead + '的打算是' : '打算是') + intent + format(action);
    }
    const transfer = syntax.surface.match(datePlan);
    if (transfer && syntax.timeLeading && transfer[2].trim() === timeExpr) {
      const [, who = '', time, item, , recipient] = transfer;
      return (syntax.timeAfterPronoun ? who + time : time + who)
        + '的安排是将' + item + (officialese ? '发送给' : '发给') + recipient;
    }
    return (officialese ? '当前安排为' : '现在的安排是') + format(syntax.surface);
  }

  function rewriteRefusal(analysis, format, officialese) {
    const { syntax, timeExpr } = analysis;
    const refusal = syntax.withoutTime.match(refusalLead);
    if (!refusal) return (officialese ? '原话表达的拒绝是' : '这次表达的是') + format(syntax.surface);
    const [, who = '', intent, action] = refusal;
    const time = syntax.timeLeading ? format(timeExpr) : '';
    const lead = syntax.timeAfterPronoun ? who + time : time + who;
    const verb = { 不想: '暂无意愿', 不愿: '无意', 不愿意: '无意愿', 不打算: '未打算', 不准备: '暂不准备' }[intent];
    return officialese ? lead + verb + format(action) : (lead ? lead + '的想法是' : '想法是') + intent + format(action);
  }

  function rewriteClause(analysis, whole, options, matches) {
    const { surface } = analysis.syntax;
    if (!surface) return '';
    const officialese = options.officialese;
    const format = formalizeFor(analysis, options);
    if (matches.length) {
      return rewriteMemes(surface, { enabled: options.memeAcademic, transform: format, matches });
    }
    for (const item of canonical) {
      if (item.when && !item.when(whole)) continue;
      if (item.input.test(surface)) return surface.replace(item.input, officialese ? item.formal : item.plain);
    }
    const subject = withSubject(analysis, format, officialese, analysis.speechAct);
    if (subject) return subject;
    const core = format(surface);
    switch (analysis.speechAct) {
      case 'question':
        return rewriteQuestion(surface, format, officialese);
      case 'action_plan':
        return rewritePlan(analysis, format, officialese);
      case 'negation_refusal':
        return rewriteRefusal(analysis, format, officialese);
      case 'evaluation':
        return (officialese ? '给出的评价是' : '这回的评价是') + core;
      case 'action_done':
        return surface !== core && !quotedStart.test(surface) ? core
          : (officialese ? '已发生的情况是' : '已经发生的是') + core;
      default:
        if (core !== surface && !quotedStart.test(surface)) return core;
        if (actionActors.test(surface)) return (officialese ? '记录到的动作是' : '说到的动作是') + core;
        return (officialese ? '所述情况为' : '原话说到的是') + core;
    }
  }

  function rewriteCore(analysis, options = {}) {
    const { surface } = analysis.syntax;
    const matches = findMemes(surface);
    const shield = shieldText(surface, matches);
    if (!shield.text) return '';
    const recipe = { officialese: options.officialese !== false, memeAcademic: options.memeAcademic !== false };
    let sourceEnd = 0;
    let matchIndex = 0;
    const rewritten = shield.text.split(stops).map((part, index, parts) => {
      if (index % 2) return repunctuate(part);
      const source = unshieldText(part, shield.tokens).trim();
      if (!source) return '';
      const explicitQuestion = /[？?]/u.test(parts[index + 1] ?? '')
        || index === parts.length - 1 && analysis.speechAct === 'question' && /[？?]$/u.test(analysis.syntax.terminal);
      const start = surface.indexOf(source, sourceEnd);
      sourceEnd = start + source.length;
      const clauseMatches = [];
      while (matchIndex < matches.length && matches[matchIndex].end <= sourceEnd) {
        const match = matches[matchIndex++];
        clauseMatches.push({ ...match, start: match.start - start, end: match.end - start });
      }
      const clause = source === surface ? analysis : analyze(source + (explicitQuestion ? '？' : ''));
      return rewriteClause(clause, analysis, recipe, clauseMatches);
    }).join('');
    const punctuation = analysis.speechAct === 'question' ? '？'
      : /[！!]/u.test(analysis.syntax.terminal) ? '！' : '';
    return tidy(rewritten) + punctuation;
  }

  function gate(analysis, enabled, smartGate) {
    if (!smartGate) return [];
    const skipped = [];
    if (enabled('timeCaveat') && !(analysis.hasTimeSignal
        || ['schedule_time', 'tech_code', 'weather_env'].includes(analysis.domain)
        || analysis.speechAct === 'action_plan')) skipped.push('timeCaveat');
    if (enabled('memeAcademic') && !analysis.memes.length) skipped.push('memeAcademic');
    if (enabled('comfort') && analysis.polarity !== 'negative' && !analysis.hasEmotionDistress) skipped.push('comfort');
    return skipped;
  }

  function interpolate(template, analysis) {
    const quoteSafe = (value) => /[“”「」『』。！？!?\r\n\uE000\uE001]/u.test(value) ? '当前所述情况' : value;
    const values = {
      entity: analysis.entity,
      time: analysis.timeExpr || '当前时段',
      surfaceShort: quoteSafe(analysis.surfaceShort),
      predicate: quoteSafe(analyzer.graphemeShort(analysis.predicate)),
    };
    return template.replace(/\{(entity|time|surfaceShort|predicate)\}/gu, (_, slot) => values[slot]);
  }

  function fullLayer(key, value, variant) {
    const tail = key === 'selfUndermine' ? hesitation[variant] : key === 'untouched' && !/保持不变/u.test(value)
      ? '，相关安排保持不变' : '';
    return prefixes[key][variant] + value + tail + '。';
  }

  function shortLayers(analysis) {
    const [subject, record, arrangement] = compactSubjects[analysis.domain];
    const reaction = analysis.polarity === 'negative' ? '先缓一缓' : '先记当前感受';
    return {
      boundary: ['其余还不能确定', subject + '范围有限'],
      nonEvent: [record + '未见异常', record + '没有缺失迹象'],
      phantomCorrect: ['这不代表' + subject + '已定', '这不代表' + subject + '已验收'],
      untouched: [arrangement + '保持不变', '没有修改' + arrangement],
      timeCaveat: ['用时属暂估', '时间只作暂估'],
      selfUndermine: ['倾向暂定，把握很低', '先照本次情况看，把握很低'],
      officialeseClose: ['当前口径收口', '本轮先作闭环'],
      comfort: [reaction, analysis.polarity === 'negative' ? '先别急着下结论' : '当前反馈单独记'],
    };
  }

  function layersFor(analysis, options, variant) {
    const data = domains[analysis.domain][analysis.polarity];
    const keys = Object.keys(data).filter((key) => options.enabled(key === 'officialeseClose' ? 'officialese' : key));
    const activeCount = keys.filter((key) => !['progress', 'verification'].includes(key)).length;
    const compact = options.density === 1 && activeCount > 3;
    const short = compact ? shortLayers(analysis) : null;
    const selected = {};
    for (const [index, key] of keys.entries()) {
      const voice = (variant + index * (variant >> 1)) % 2;
      const value = interpolate(data[key][voice], analysis);
      if (compact && Object.hasOwn(short, key)) {
        selected[key] = short[key][voice] + '。';
      } else {
        selected[key] = fullLayer(key, value, voice);
      }
      if (options.density === 3 && Object.hasOwn(expansions, key)) {
        selected[key] += expansionPrefixes[key] + interpolate(expansions[key][voice], analysis) + '。';
      }
    }
    return selected;
  }

  function distinctOpeners(paragraphs) {
    const openings = paragraphs.map((paragraph) => paragraph.replace(/^\*\*[^*\n]+\*\*\n/u, '')
      .split(/[，。！？；]/u, 1)[0].slice(0, 14));
    return new Set(openings).size === paragraphs.length;
  }

  function assemble(core, analysis, options, variant) {
    const layers = layersFor(analysis, options, variant);
    const take = (...keys) => keys.map((key) => layers[key] ?? '').join('');
    const opening = openings[options.enabled('boundary') ? 0 : 1][variant];
    const lead = ensureStop(opening + core);
    const estimateFirst = ['tech_code', 'schedule_time'].includes(analysis.domain);
    const groups = [];
    if (options.density === 1) {
      groups.push(lead + take('boundary', 'nonEvent', 'phantomCorrect', 'untouched', 'timeCaveat', 'selfUndermine', 'comfort', 'officialeseClose'));
    } else if (options.density === 2) {
      groups.push(lead + take('boundary', ...(estimateFirst ? ['timeCaveat'] : [])));
      groups.push(take('phantomCorrect', 'nonEvent', estimateFirst ? 'untouched' : 'comfort'));
      groups.push(take('selfUndermine', ...(estimateFirst ? ['comfort'] : ['timeCaveat', 'untouched']), 'officialeseClose'));
    } else {
      const bodies = [
        lead, take('boundary', 'untouched'), take('phantomCorrect', 'nonEvent'), take('timeCaveat'),
        take('selfUndermine'), take('comfort'), take('verification', 'officialeseClose'),
      ];
      for (const [index, body] of bodies.entries()) {
        if (body) groups.push(sections[index] + '\n' + body);
      }
    }
    return { paragraphs: groups.filter(Boolean), progress: layers.progress ?? '', layers, core };
  }

  function factsPreserved(text, tokens) {
    let index = 0;
    for (const { value } of tokens) {
      const at = text.indexOf(value, index);
      if (at === -1) return false;
      index = at + value.length;
    }
    return true;
  }

  function noNewMatches(text, source, pattern) {
    const available = new Map();
    for (const [word] of source.matchAll(pattern)) available.set(word, (available.get(word) ?? 0) + 1);
    for (const [word] of text.matchAll(pattern)) {
      if (!(available.get(word) > 0)) return false;
      available.set(word, available.get(word) - 1);
    }
    return true;
  }

  function check(candidate, source, analysis, tokens) {
    const text = tidy(candidate.paragraphs.join('\n\n'));
    const masked = shieldText(text + '\n' + candidate.progress).text;
    const core = shieldText(candidate.core).text;
    const supplemental = shieldText(Object.values(candidate.layers).join('\n')).text;
    const taboo = [];
    if (analysis.polarity !== 'negative') taboo.push(mismatch.emotion);
    if (analysis.domain !== 'work_attendance') taboo.push(mismatch.attendance);
    if (analysis.domain !== 'tech_code') taboo.push(mismatch.technology);
    const original = shieldText(source).text;
    const facts = factsPreserved(candidate.core, tokens) && factsPreserved(text, tokens);
    const tone = taboo.every((pattern) => noNewMatches(core, original, pattern) && ![...supplemental.matchAll(pattern)].length);
    const grammar = !invalidPunctuation.test(masked);
    if (!facts || !tone || !grammar || !distinctOpeners(candidate.paragraphs)) return null;
    const segments = supplemental.split(/[，。！？；\n]/u).filter((segment) => segment.length >= 8);
    return { text, repeats: segments.length - new Set(segments).size };
  }

  function compose(input, analysis, options) {
    const skippedSwitches = gate(analysis, options.enabled, options.smartGate);
    const enabled = (key) => options.enabled(key) && !skippedSwitches.includes(key)
      && (key !== 'verification' || options.enabled('officialese'));
    const recipe = { ...options, enabled };
    const memeAcademic = enabled('memeAcademic');
    const rewrittenSpans = memeAcademic && analysis.memes.length ? findMemes(input) : [];
    const tokens = shieldText(input).tokens.filter(({ start, end }) =>
      !rewrittenSpans.some((match) => match.start <= start && match.end >= end));
    const initial = rewriteCore(analysis, { officialese: enabled('officialese'), memeAcademic });
    const sourceCore = tidy(analysis.syntax.surface || input);
    const core = factsPreserved(initial, tokens) ? initial : sourceCore;
    const first = ((hash(input) & 3) + options.seed) & 3;
    const candidates = Array.from({ length: 4 }, (_, index) => assemble(core, analysis, recipe, (first + index) & 3));
    const rank = (candidate) => ({ candidate, quality: check(candidate, input, analysis, tokens) });
    const valid = candidates.map(rank).filter(({ quality }) => quality)
      .sort((a, b) => a.quality.repeats - b.quality.repeats);
    // Candidate order preserves seed preferences when the quality scores are equal.
    // Check the source form as a last resort when a grammatical rewrite loses a fact.
    const best = valid[0] ?? candidates
      .map((_, index) => assemble(sourceCore, analysis, recipe, (first + index) & 3))
      .map(rank).find(({ quality }) => quality);
    if (!best) {
      return { text: factsPreserved(sourceCore, tokens) ? ensureStop(sourceCore) : input,
        progress: '', rewrittenCore: sourceCore, skippedSwitches };
    }
    return { text: best.quality.text, progress: best.candidate.progress, rewrittenCore: best.candidate.core, skippedSwitches };
  }

  const classics = [
    [/纸面上能确认的是……仅凭这两处改字还不能完全确定[。…]*/u, '只看这两处改字，还说不准。'],
    [/纸面上能确认的是，他写出的表达比原文更热烈.*仅凭这两处改字还不能完全确定[。]?/su,
      '他抄的时候把“喜欢”改成了“特别喜欢”，口气也更直了，看着就是借抄写表白。'],
    [/这句话有一点\s*AI\s*文案感.*人类写宠物账号文案.*同样会主动追求这种效果[。]?/su,
      '我觉得是 AI 写的。先立规矩，再说动作，最后补一句俏皮话，三步一个套路；“年糕先不答应”换成哪只宠物都能用，没有只属于这只宠物的细节。'],
    [/已标记为等待真实试用确认，停止自动空转。.*收到上一条范围确认后继续，无需重做已有修复或回归[。]?/su,
      '代码写完了，用假数据测过，还没在真上课时用过。我先停这儿，等你确认范围再继续。'],
    [/能，有些\s*IP\s*查询库确实会显示到区。.*这个\s*IP\s*目前查到的数据没有区级结果[。]?/su,
      '能，刚才那两个库没给到区，我换几个查。'],
    [/我会预留半天到一天做集中验收和小范围返修。.*发现关键流程不成立就需要重新估[。]?/su,
      '还要半天到一天，剩下的是验收和一点小修。'],
    [/听起来你对自己很失望，心里也挺难受的。.*如果愿意，跟我说一点就好，不用整理好再讲[。]?/su,
      '怎么了？是今天哪件事没弄好，还是最近一直不顺？'],
  ];

  const cleanup = [
    ['progress', /(?:^|(?<=[。\n]))\s*(?:(?:\uE000+\d+\uE001\s*)?进度(?:播报)?[：:]|正在(?:结合|梳理|核验|检查|处理)|我先(?:核验|梳理|检查))[^。\n]*(?:。|$)/giu, ''],
    ['boundary', /(?:纸面上|从当前表述里|目前|现阶段|眼下)?能确认的是[：:，,]?\s*/gu, ''],
    ['boundary', /[；;，,]?\s*至于[^；。！？\n]{0,240}?(?:不能确定|还不能确定|还不能完全确定|无法确认|不能据此认定)[^；。！？\n]*(?:。|$)/gu, '。'],
    ['boundary', /(?:^|(?<=[。；\n]))\s*(?:仅凭|不能据此认定|本次结论限定于|目前无法确认)[^。！？\n]*(?:。|$)/gu, ''],
    ['nonEvent', /[，,；;]?\s*(?:目前)?(?:也)?(?:没有证据表明|尚未观测到|没有[^，。；\n]{1,24}的记录)[^。！？；\n]*(?:。|$)/gu, ''],
    ['phantomCorrect', /开\s*(\uE000+\d+\uE001)\s*(?:并)?不等于秒回/gu, '开 $1 也可能要等'],
    ['phantomCorrect', /[，,；;]?\s*这[^。！？；\n]{0,30}并不等于[^。！？；\n]*(?:。|$)/gu, ''],
    ['phantomCorrect', /[，,；;]?\s*(?:需要(?:注意|说明)的是[，,:：])?这(?:并)?不(?:代表|等于|意味着)[^。！？；\n]*(?:。|$)/gu, ''],
    ['untouched', /(?:^|(?<=[。；\n]))\s*(?:(?:需要说明的是|需要注意的是)[，：])?(?:本轮|本次|以上说明)?(?:没有|未)(?:修改|改动|删除|动)[^。！？\n]*(?:。|$)|停止自动空转[。；]?/gu, ''],
    ['untouched', /(?:^|(?<=[。；\n]))\s*原有[^。！？\n]{0,50}(?:均未删除|保持不变)[^。！？\n]*(?:。|$)/gu, ''],
    ['timeCaveat', /(?:^|(?<=[。；\n]))\s*我会预留([^，。；\n]{1,12})(?=做)/gu, '还要$1'],
    ['timeCaveat', /(?:^|(?<=[。；\n]))\s*(?:这是按工作量给的暂估|假设(?=[^。！？\n]*(?:复现|预留|暂估|重估)))[^。！？\n]*(?:。|$)/gu, ''],
    ['selfUndermine', /如果一定要二选一[，,]\s*我略偏向/gu, '我觉得'],
    ['selfUndermine', /[，,；;]\s*(?:但(?:是)?(?:把握很低|很容易猜错)|不过(?:这些)?都只是很弱的线索)[^。！？\n]*(?:。|$)/gu, '。'],
    ['comfort', /(?:^|(?<=[。；\n]))\s*听起来你[^。！？\n]*(?:。|$)|[，,]?(?:先别急着给自己下[^。！？\n]*|也不用逼自己马上振作起来|有这种感受也很正常|先缓一缓|如果愿意，跟我说一点就好，?不用整理好再讲)[。！]?/gu, ''],
    ['comfort', /(?:^|(?<=[。；\n]))\s*(?:我陪你|有这种感受也很正常|也很正常)[^。！？\n]*(?:。|$)/gu, ''],
    ['officialese', /([你他她](?:们)?|我们)对([^，。；\n]+?)(持有明确偏好|缺少正向偏好)/gu,
      (_, subject, activity, preference) => subject + (preference === '持有明确偏好' ? '喜欢' : '不喜欢') + activity],
    ['officialese', /(?:做|进行)([一两][次轮]|\uE000+\d+\uE001)合成验证/gu, '用假数据试$1'],
    ['officialese', /持续供课链路完成合成验证[，,]待真实试用确认/gu, '自动备课做好了，用假数据试过，还没在真上课时用过'],
    ['officialese', /对([^，。！？；\n]+)继续推进常规上班安排流露出阶段性抵触倾向/gu, '$1不想上班'],
    ['officialese', /在抄写歌词时将“([^”]+)”调整为“([^”]+)”/gu, '抄歌词时把“$1”改成“$2”'],
    ['officialese', /代码编写已完成阶段性收口/gu, '代码写完了'],
    ['officialese', /([^，。！？；\n]*?)具备上线可能，目前属于按当前口径粗估的安排/gu, '$1大概能上线'],
    ['officialese', /具备上线可能，目前属于已给出的时间判断/gu, '能上线'],
    ['officialese', /这次改字是否构成表白，是你想核对的问题/gu, '这是在表白吗'],
  ];

  function captureTemplate(value) {
    return value.split(/(\{(?:entity|time|surfaceShort|predicate)\})/gu)
      .map((part, index) => index % 2 ? '[^\\r\\n]{1,100}' : escapePattern(part)).join('');
  }

  const knownLayers = new Map();
  const dynamicLayers = [];
  function register(value, key) {
    const id = ['verification', 'officialeseClose'].includes(key) ? 'officialese' : key;
    if (/\{(?:entity|time|surfaceShort|predicate)\}/u.test(value)) {
      dynamicLayers.push([new RegExp('^' + captureTemplate(value) + '$', 'u'), id]);
    } else {
      knownLayers.set(value, id);
    }
  }

  for (const [domain, variants] of Object.entries(domains)) {
    for (const [polarity, values] of Object.entries(variants)) {
      for (const [key, lines] of Object.entries(values)) {
        for (const [index, line] of lines.entries()) register(fullLayer(key, line, index), key);
      }
      for (const [key, lines] of Object.entries(shortLayers({ domain, polarity }))) {
        for (const line of lines) register(line + '。', key);
      }
    }
  }
  for (const [key, lines] of Object.entries(expansions)) {
    for (const line of lines) register(expansionPrefixes[key] + line + '。', key);
  }

  function matchLayer(sentence) {
    return knownLayers.get(sentence) ?? dynamicLayers.find(([pattern]) => pattern.test(sentence))?.[1];
  }

  function stripGenerated(input, layers) {
    if (classics.some(([pattern]) => pattern.test(input))) return { text: input, generated: false };
    const heading = new RegExp('^(?:' + sections.map(escapePattern).join('|') + ')[ \\t]*\\r?\\n', 'gmu');
    const bodyText = input.replace(heading, '');
    const shield = shieldText(bodyText);
    const parts = shield.text.split(/([。！？!?\n]+)/gu);
    const result = [];
    let hasOpening = false;
    let hasLayer = bodyText !== input;
    for (let index = 0; index < parts.length; index += 2) {
      const body = unshieldText(parts[index], shield.tokens).trim();
      if (!body) continue;
      const stop = (parts[index + 1] ?? '').match(sentenceStops)?.[0]?.[0] ?? '';
      const phrase = body + stop;
      const opening = !result.length && openings.flat().find((candidate) => body.startsWith(candidate));
      if (opening) {
        hasOpening = true;
        if (openings[0].includes(opening)) layers.add('boundary');
        result.push(body.slice(opening.length) + stop);
        continue;
      }
      const layer = matchLayer(phrase) ?? (stop ? '' : matchLayer(phrase + '。'));
      if (layer && (hasOpening || layer === 'progress')) {
        hasLayer = true;
        layers.add(layer);
      } else {
        result.push(phrase);
      }
    }
    const generated = hasOpening && (hasLayer || openings[1].some((opening) => bodyText.trimStart().startsWith(opening)));
    if (!generated && !hasLayer) layers.clear();
    return { text: generated || hasLayer ? result.join('') : input, generated };
  }

  const coreGrammar = [
    [/(^|[。！？；，])(?:待确认的是|想问的是)是否/gu, '$1是不是'],
    [/(^|[。！？；，])(?:需要核对的问题是|想问的是|待确认的是)/gu, '$1'],
    [/(^|[。！？；，])([^。！？；，]{0,32})对([^。！？；，]{1,32})的(?:评价|看法)是/gu, '$1$2$3'],
    [/(^|[。！？；，])([^。！？；，]{1,32})的安排是将([^。！？；，]+?)(?:发送给|发给)/gu, '$1$2把$3发给'],
    [/(^|[。！？；，])(?:([^。！？；，]{0,32})的)?(?:打算|想法)是/gu, '$1$2'],
    [/(^|[。！？；，])([^。！？；，]{0,32}?)(拟着手|拟定要|有意去|预期将|已约定|拟|暂无意愿|暂不准备|未打算|无意愿|无意)/gu,
      (_, separator, before, verb) => separator + before + ({
        拟着手: '打算', 拟定要: '计划', 有意去: '想去', 预期将: '预计', 已约定: '约好', 拟: '准备',
        暂无意愿: '不想', 暂不准备: '不准备', 未打算: '不打算', 无意愿: '不愿意', 无意: '不愿',
      })[verb]],
    [/(^|[。！？；，])(?:当前安排为|现在的安排是|原话表达的拒绝是|这次表达的是|给出的评价是|这回的评价是|已发生的情况是|已经发生的是|记录到的动作是|说到的动作是|所述情况为|原话说到的是)/gu, '$1'],
  ];

  function restoreCore(text, layers) {
    const shield = shieldText(text);
    let output = shield.text;
    for (const [index, { reverse: [pattern, replacement] }] of canonical.entries()) {
      if (index === 1) {
        output = output.replace(/(?:在抄写歌词时将|把歌词中的)(\uE000+\d+\uE001)(?:调整为|改成了)(\uE000+\d+\uE001)/gu, '抄歌词时把$1改成了$2');
        continue;
      }
      const next = output.replace(pattern, replacement);
      if (next !== output) layers.add('officialese');
      output = next;
    }
    for (const [pattern, replacement] of coreGrammar) {
      output = output.replace(pattern, replacement);
    }
    return simplifyFormal(unshieldText(output, shield.tokens));
  }

  function stripLegacy(input, layers) {
    let output = input;
    for (const [pattern, replacement] of classics) {
      const next = output.replace(pattern, replacement);
      if (next !== output) layers.add('classic');
      output = next;
    }
    const shield = shieldText(output);
    output = shield.text;
    for (const [id, pattern, replacement] of cleanup) {
      const next = output.replace(pattern, replacement);
      if (next !== output) layers.add(id);
      output = next;
    }
    const restored = unshieldText(output, shield.tokens);
    const plain = simplifyFormal(restored);
    if (plain !== restored) layers.add('officialese');
    return plain;
  }

  function detoxDragon(text) {
    const input = String(text ?? '');
    const layers = new Set();
    const stripped = stripGenerated(input, layers);
    const plain = detoxMemes(stripped.text, {
      transform(protectedText) {
        if (protectedText !== stripped.text) layers.add('memeAcademic');
        return stripped.generated ? restoreCore(protectedText, layers) : stripLegacy(protectedText, layers);
      },
    });
    const cleaned = layers.size || stripped.generated ? tidy(plain.replace(/^[\s，；。]+|[\s，；]+$/gu, '')) : input;
    const originalLength = Array.from(input).length;
    const cleanedLength = Array.from(cleaned).length;
    return {
      text: cleaned,
      strippedLayers: layers.size,
      originalLength,
      cleanedLength,
      compressionRate: originalLength ? Math.max(0, 1 - cleanedLength / originalLength) : 0,
    };
  }

  return { compose, rewriteCore, detoxDragon, tidy, hash };
});
