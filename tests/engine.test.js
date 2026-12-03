'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const engine = require('../js/dragon-engine');
const auditor = require('../js/dragon-auditor');
const presets = require('../js/presets');
const lexicon = require('../js/dragon-lexicon');

let passed = 0;
let failed = 0;
function test(name, body) {
  try {
    body();
    passed++;
    console.log('PASS ' + name);
  } catch (error) {
    failed++;
    console.error('FAIL ' + name + '\n' + error.stack);
  }
}

const dragonPresets = presets.filter(({ mode }) => mode === 'dragon');
const [work, gossip, deploy] = dragonPresets.map(({ text }) => text);

test('六类意图与日常预设识别', () => {
  const cases = [
    [work, 'rant'], [gossip, 'gossip'], ['大概还要多久，周五能交吗？', 'estimate'],
    [deploy, 'code'], [dragonPresets[4].text, 'weather'], [dragonPresets[5].text, 'ai'],
  ];
  for (const [input, intent] of cases) {
    const result = engine.translateToDragon(input);
    assert.equal(engine.detectIntent(input), intent);
    assert.equal(result.intent, intent);
    assert.equal(result.intentLabel, engine.intents[intent]);
  }
  assert.ok(dragonPresets.length > 6);
});

test('真实改写原句，保住关键词和引文，关闭官腔也会改写', () => {
  for (const [input, keywords] of [
    [work, ['今天', '上班']], [gossip, ['歌词', '“喜欢”', '“特别喜欢”', '表白']],
    [deploy, ['代码', '明天', '上线']],
  ]) {
    for (const officialese of [true, false]) {
      const options = { switches: { officialese } };
      const result = engine.translateToDragon(input, options);
      assert.equal(engine.humanToDragon(input, options), result.text);
      assert.notEqual(result.rewrittenCore, input);
      assert.ok(!result.text.split('\n').includes(input));
      assert.ok(!result.text.includes(input));
      for (const word of keywords) assert.ok(result.rewrittenCore.includes(word), word);
    }
  }
  const input = '我说“要上班，好烦！”\r\n报价是1,200元。';
  const result = engine.translateToDragon(input);
  assert.match(result.rewrittenCore, /“要上班，好烦！”/u);
  assert.match(result.rewrittenCore, /1,200元/u);
  assert.equal(engine.humanToDragon(' \n'), ' \n');
});

test('各档篇幅、段落和含龙量按预设递增', () => {
  for (const { text: input } of dragonPresets) {
    const results = [1, 2, 3].map((density) => engine.humanToDragon(input, { density, smartGate: false }));
    const counts = results.map((text) => Array.from(text).length);
    assert.ok(counts[0] >= 60 && counts[0] <= 140, counts.join(' / '));
    assert.ok(counts[1] >= 160 && counts[1] <= 300, counts.join(' / '));
    assert.ok(counts[2] >= 320 && counts[2] <= 560, counts.join(' / '));
    assert.deepEqual(results.map((text) => text.split('\n\n').length), [1, 3, 7]);
    const scores = results.map((text) => auditor.audit(text).score);
    assert.ok(scores[0] < scores[1] && scores[1] < scores[2], scores.join(' / '));
    assert.match(results[2], /\*\*结论是：\*\*/u);
  }
});

test('九个开关可分别启停，进度播报独立于正文', () => {
  const signatures = {
    boundary: /能确认的是|还不能确定/u,
    nonEvent: /没有证据表明/u,
    phantomCorrect: /这不代表/u,
    untouched: /保持不变/u,
    timeCaveat: /暂估/u,
    selfUndermine: /把握很低/u,
    officialese: /推进常规上班安排/u,
    comfort: /先缓一缓|听起来你/u,
    progress: /正在结合当前/u,
  };
  const disabled = Object.fromEntries(engine.switches.map(({ id }) => [id, false]));
  assert.deepEqual(Object.keys(disabled), Object.keys(signatures));
  for (const density of [1, 2, 3]) {
    const blank = engine.translateToDragon(work, { density, switches: disabled });
    for (const [id, signature] of Object.entries(signatures)) {
      const single = engine.translateToDragon(work, { density, smartGate: false, switches: { ...disabled, [id]: true } });
      assert.doesNotMatch(blank.text, signature, id);
      if (id === 'progress') {
        assert.match(single.progress, signature);
        assert.equal(single.text, blank.text);
        assert.equal(blank.progress, '');
      } else {
        assert.match(single.text, signature, id);
        assert.equal(single.progress, '');
        const omitted = engine.translateToDragon(work, { density, switches: { [id]: false } });
        assert.doesNotMatch(omitted.text, signature, id);
      }
    }
  }
});

test('seed 可复现并能切换说法', () => {
  for (const seed of [0, 1, '星尘']) {
    assert.deepEqual(engine.translateToDragon(deploy, { seed }), engine.translateToDragon(deploy, { seed }));
  }
  assert.equal(new Set([0, 1, 2, 3].map((seed) => engine.humanToDragon(deploy, { seed }))).size, 4);
});

test('本引擎的译文可以显著压缩并保留关键事实', () => {
  for (const [input, fact] of [
    [work, /今天不想上班/u], [deploy, /代码写完了，明天大概能上线/u],
    [gossip, /歌词.*喜欢.*特别喜欢.*表白/u],
  ]) for (const density of [1, 2, 3]) {
    const translation = engine.translateToDragon(input, { density, smartGate: false });
    const dragon = translation.progress + '\n' + translation.text;
    const detox = engine.detoxDragon(dragon);
    assert.match(detox.text, fact);
    assert.doesNotMatch(detox.text, /能确认的是|没有证据|这不代表|保持不变|暂估|把握很低|听起来你|上下文/u);
    assert.equal(detox.strippedLayers, 9);
    assert.equal(detox.originalLength, Array.from(dragon).length);
    assert.equal(detox.cleanedLength, Array.from(detox.text).length);
    assert.ok(detox.compressionRate > 0.75);
    assert.equal(engine.dragonToHuman(dragon), detox.text);
  }
  assert.equal(engine.dragonToHuman('不要关掉服务，周五 17:30 部署。'), '不要关掉服务，周五 17:30 部署。');
  assert.deepEqual(engine.detoxDragon(''), { text: '', strippedLayers: 0, originalLength: 0, cleanedLength: 0, compressionRate: 0 });
});

test('四条经典预设以及 AI 宠物、IP 查区原话', () => {
  const originals = presets.filter(({ mode }) => mode === 'human');
  assert.equal(originals.length, 4);
  assert.ok(originals.every(({ source }) => source === 'molang163/chinese-natural-reply'));
  const pet = '这句话有一点 AI 文案感；如果一定要二选一，我略偏向 AI，但仅凭这一句不能确定作者。……不过，这些都只是很弱的线索，人类写宠物账号文案，同样会主动追求这种效果。';
  const region = '能，有些 IP 查询库确实会显示到区。你之前查到自己的区是可能的。我前面说得太绝对，应该说：这个 IP 目前查到的数据没有区级结果。';
  const expectations = [/借抄写表白/u, /用假数据测过/u, /还要半天到一天/u, /今天哪件事没弄好/u, /我觉得是 AI 写的/u, /我换几个查/u];
  for (const [index, { text }] of [...originals, { text: pet }, { text: region }].entries()) {
    const report = engine.detoxDragon(text);
    assert.match(report.text, expectations[index]);
    if (index < originals.length) assert.ok(report.cleanedLength < report.originalLength, text);
    assert.ok(report.strippedLayers > 0);
  }
});

test('外部龙语精简保留真实时间、数量和动作', () => {
  const external = 'Codex 进度播报：正在核验。纸面上能确认的是，明天 17:30 要做一次合成验证；至于能不能上线，仅凭这句还不能确定。没有证据表明用户密码被删除。这不代表已经发布。本轮没有修改任何配置。假设前置依赖都能复现，这是按工作量给的暂估。如果一定要二选一，我略偏向先试 A，但把握很低、很容易猜错。听起来你有点慌，先缓一缓。';
  const report = engine.detoxDragon(external);
  assert.match(report.text, /明天 17:30 要用假数据试一次/u);
  assert.match(report.text, /我觉得先试 A/u);
  assert.doesNotMatch(report.text, /进度播报|能确认的是|没有证据|没有修改|暂估|很容易猜错|缓一缓/u);
  assert.ok(report.strippedLayers >= 8);
  assert.ok(report.compressionRate > 0.7);
});

test('六个核心维度分别命中，双次封顶，总分 0–100', () => {
  const signals = [
    ['defensive', '仅凭'], ['untouched', '没有删除'], ['officialese', '闭环'],
    ['verification', '２ 项检查通过'], ['comfort', '先缓一缓'], ['colon', '结论是：'],
  ];
  for (const [id, phrase] of signals) {
    const report = auditor.audit(phrase);
    const [hit] = report.dimensions.filter(({ count }) => count);
    assert.equal(report.dimensions.filter(({ count }) => count).length, 1, phrase);
    assert.equal(hit.id, id);
    assert.equal(report.score, hit.weight / 2);
    assert.match(report.html, new RegExp('<mark data-cat="' + id + '" title="[^"]+">'));
    assert.equal(auditor.audit([phrase, phrase, phrase].join('\n')).score, hit.weight);
  }
  const all = signals.map(([, phrase]) => phrase).join('\n');
  assert.equal(auditor.audit(all).score, 50);
  assert.equal(auditor.audit(all + '\n' + all).score, 100);
  assert.equal(auditor.audit('今天出门吃饭。').score, 0);
});

test('四项补充诊断不计分，重叠高亮和 HTML 都安全', () => {
  const report = auditor.audit('**说明**\n[示例](https://example.com)\n |一|二| \n\n技能');
  assert.equal(report.score, 0);
  assert.deepEqual(report.diagnostics.map(({ id, count }) => [id, count]), [
    ['bold', 1], ['link', 1], ['table', 1], ['skill', 1],
  ]);
  assert.equal(auditor.audit('前文 | 一 | 二 | 后文').diagnostics.find(({ id }) => id === 'table').count, 0);
  const html = auditor.audit('<img src=x onerror="alert(1)"> & \' **结论是：<script>alert(1)</script>**').html;
  assert.doesNotMatch(html, /<(?:img|script)/i);
  assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt; &amp; &#39;/);
  assert.match(html, /data-cat="colon" title="[^"]*冒号揭晓[^"]*加粗[^"]*"/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;\*\*<\/mark>/);
  assert.equal(auditor.audit('纯文本 & 原文').html, '纯文本 &amp; 原文');
});

const scriptOrder = [
  'assets-data.js', 'presets.js', 'dragon-analyze.js', 'dragon-lexicon.js', 'dragon-domains.js',
  'dragon-compose.js', 'dragon-engine.js', 'dragon-auditor.js', 'share-card.js', 'app.js',
];
const context = vm.createContext({ window: {} });
for (const filename of scriptOrder.slice(0, -1)) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', filename), 'utf8'), context);
}
test('浏览器 classic script 全局命名空间和本地资源引用', () => {
  assert.equal(context.window.AstraDragon.detectIntent(deploy), 'code');
  assert.equal(context.window.AstraAuditor.audit('原话').score, 0);
  assert.equal(context.window.AstraPresets.length, presets.length);
  assert.equal(typeof context.window.AstraShare.render, 'function');
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const scripts = Array.from(html.matchAll(/<script defer src="(js\/[^"]+)"><\/script>/gu), (match) => match[1]);
  assert.deepEqual(scripts, scriptOrder.map((file) => 'js/' + file));
  for (const file of scripts) assert.ok(fs.existsSync(path.join(__dirname, '..', file)));
  assert.doesNotMatch(html, /(?:src|href)="(?:https?:)?\/\//u);
  assert.doesNotMatch(html, /<script[^>]+type=["']module/u);
  assert.match(html, /id="smart-gate" checked/u);
});

test('分享卡折行处理中文禁则、字素、CRLF 和截断', () => {
  const ctx = { measureText: (text) => ({ width: Array.from(new Intl.Segmenter().segment(text)).length }) };
  const wrap = (text, width, limit) => Array.from(context.window.AstraShare.wrap(ctx, text, width, limit));
  assert.deepEqual(wrap('甲乙丙，丁戊', 3, 6), ['甲乙', '丙，丁', '戊']);
  assert.deepEqual(wrap('甲乙《丙》丁', 3, 6), ['甲乙', '《丙》', '丁']);
  assert.deepEqual(wrap('甲乙丙\r\n  ，丁戊', 5, 6), ['甲乙丙，', '丁戊']);
  assert.deepEqual(wrap('甲👩‍💻，乙', 2, 6), ['甲', '👩‍💻，', '乙']);
  assert.deepEqual(wrap('甲乙丙丁戊己', 2, 2), ['甲乙', '丙…']);
  for (const punctuation of '。，、；：！？）》】”’…') {
    assert.ok(wrap('甲乙丙' + punctuation + '丁戊', 3, 6).every((line) => !line.startsWith(punctuation)), punctuation);
  }
});

test('素材脚本内嵌的四个 JPEG 与原图逐字节相同', () => {
  const source = fs.readFileSync(path.join(__dirname, '../js/assets-data.js'), 'utf8');
  const context = { window: {} };
  vm.runInNewContext(source, context, { timeout: 2000 });
  const files = {
    hero: 'astra-hero.jpg', hedging: 'chibi-hedging.jpg',
    auditing: 'chibi-auditing.jpg', detox: 'chibi-detox.jpg',
  };
  const data = context.window.ASTRA_ASSETS;
  assert.deepEqual(Object.keys(data), Object.keys(files));
  for (const [key, file] of Object.entries(files)) {
    assert.match(data[key], /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/);
    const image = Buffer.from(data[key].split(',')[1], 'base64');
    assert.equal(image.readUInt16BE(), 0xffd8);
    assert.deepEqual(image, fs.readFileSync(path.join(__dirname, '../assets', file)));
  }
});

const freeInputs = [
  ['午后的天气暖和多了', 'weather_env', 'positive', /天气|暖和|体感/u],
  ['傍晚又下雪了', 'weather_env', 'neutral', /雪|天气|气象/u],
  ['这碗牛肉面不好吃', 'food_drink', 'negative', /牛肉面|口味/u],
  ['早餐喝了豆浆', 'food_drink', 'neutral', /豆浆|用餐/u],
  ['这次周报写得不错', 'work_attendance', 'positive', /周报/u],
  ['老板又改需求了', 'work_attendance', 'negative', /老板|需求/u],
  ['这次期末考试没及格', 'study_exam', 'negative', /考试/u],
  ['周五交论文', 'study_exam', 'neutral', /论文/u],
  ['这个接口没问题', 'tech_code', 'positive', /接口/u],
  ['手机又报错了', 'tech_code', 'negative', /手机/u],
  ['预计几点交付？', 'schedule_time', 'neutral', /交付/u],
  ['这回排期来不及了', 'schedule_time', 'negative', /排期/u],
  ['我其实一直喜欢她', 'relationship', 'positive', /喜欢|好感/u],
  ['她回消息了吗', 'relationship', 'neutral', /消息/u],
  ['这电影太无聊了', 'media_ai', 'negative', /电影/u],
  ['昨晚又失眠了', 'health_rest', 'negative', /失眠/u],
  ['这件外套真划算', 'shopping_money', 'positive', /外套/u],
  ['地铁又晚点了', 'travel_commute', 'negative', /地铁/u],
  ['我家猫主子很粘人', 'home_daily', 'positive', /猫主子/u],
  ['白纸贴在窗上了', 'generic', 'neutral', /白纸|窗/u],
];

test('20 条未预设自由输入覆盖全部主题和三种极性', () => {
  assert.equal(freeInputs.length, 20);
  assert.equal(new Set(freeInputs.map(([, domain]) => domain)).size, 13);
  for (const [input, domain, polarity, subject] of freeInputs) {
    assert.ok(!dragonPresets.some(({ text }) => text === input));
    for (const density of [1, 2, 3]) for (const seed of [0, 1, 2, 3]) {
      const result = engine.translateToDragon(input, { density, seed });
      assert.equal(result.analysis.domain, domain, input);
      assert.equal(result.analysis.polarity, polarity, input);
      assert.match(result.rewrittenCore, subject, input);
      assert.notEqual(result.rewrittenCore.replace(/[。！？]$/u, ''), input, input);
      const full = result.text + result.progress;
      if (polarity !== 'negative') assert.doesNotMatch(full, /难受|心烦|振作|委屈/u, input);
      if (domain !== 'work_attendance') assert.doesNotMatch(full, /考勤|排班/u, input);
      if (domain !== 'tech_code') assert.doesNotMatch(full, /回归测试|上线部署/u, input);
      assert.doesNotMatch(full, /今天的安排中天气|明天这一时间窗口下午|的的|了了|，，|。。/u, input);
    }
  }
});

test('指定示例的语义、槽位、门控及防串台', () => {
  const cases = [
    ['今天天气很好', 'weather_env', 'positive', 'evaluation', '今天', '天气', /天气/u],
    ['这家奶茶真好喝', 'food_drink', 'positive', 'evaluation', '', '这家奶茶', /奶茶/u],
    ['我刚买了一杯冰美式', 'food_drink', 'neutral', 'action_done', '刚', '冰美式', /冰美式/u],
    ['明天下午两点把PPT发你', 'work_attendance', 'neutral', 'action_plan', '明天下午两点', 'PPT', /两点.*PPT/u],
    ['我今天不想上班', 'work_attendance', 'negative', 'negation_refusal', '今天', '上班', /今天.*上班/u],
    ['桌子上的蓝笔滚到地上了', 'generic', 'neutral', 'action_done', '', '桌子上的蓝笔', /蓝笔/u],
  ];
  for (const [input, domain, polarity, speechAct, timeExpr, entity, subject] of cases) {
    const { text, progress, analysis, skippedSwitches, rewrittenCore } = engine.translateToDragon(input);
    assert.deepEqual([analysis.domain, analysis.polarity, analysis.speechAct, analysis.timeExpr, analysis.entity],
      [domain, polarity, speechAct, timeExpr, entity], input);
    assert.match(rewrittenCore, subject);
    if (domain !== 'work_attendance') assert.doesNotMatch(text + progress, /考勤|排班|代码/u);
    if (domain === 'generic') {
      assert.equal(analysis.confidence, 'low');
      assert.deepEqual(analysis.matched, []);
      assert.doesNotMatch(text + progress, /密码|秋裤|恋爱/u);
    }
    if (polarity !== 'negative') {
      assert.ok(skippedSwitches.includes('comfort'));
      assert.doesNotMatch(text + progress, /难受|心烦|振作|委屈/u);
    } else {
      assert.ok(!skippedSwitches.includes('comfort'));
    }
    assert.equal(skippedSwitches.includes('timeCaveat'), ['food_drink', 'generic'].includes(domain));
  }
  assert.equal(engine.detectIntent('桌子上的蓝笔滚到地上了'), 'generic');
});

test('否定、引用归属、时效与字素各自判定', () => {
  const cases = [
    ['不好吃', 'negative', 'evaluation'], ['不冷', 'positive', 'evaluation'],
    ['没问题', 'positive', 'evaluation'], ['我不开心', 'negative', 'evaluation'],
    ['不太好喝', 'negative', 'evaluation'], ['并不难吃', 'positive', 'evaluation'],
    ['特别喜欢那部电影', 'positive', 'evaluation'], ['这周作业多得写不完，好烦啊', 'negative', 'evaluation'],
    ['冷不冷？', 'neutral', 'question'], ['她是不是在表白', 'neutral', 'question'],
    ['我准备下班去跑步', 'neutral', 'action_plan'], ['他引用“好烦、好累”', 'neutral', 'statement'],
  ];
  for (const [input, polarity, speechAct] of cases) {
    const result = engine.analyze(input);
    assert.equal(result.polarity, polarity, input);
    assert.equal(result.speechAct, speechAct, input);
  }
  assert.equal(engine.analyze('我准备下班去跑步').domain, 'health_rest');
  assert.equal(engine.analyze('我真的好烦').hasEmotionDistress, true);
  assert.equal(engine.analyze('我并不心烦').hasEmotionDistress, false);
  assert.equal(engine.analyze('周五下午三点半发PPT').timeExpr, '周五下午三点半');
  assert.equal(engine.analyze('今天天气很好').matched[0].weight, 2);
  assert.ok(engine.analyze('下午查看体感温度').matched.some(({ term, weight }) => term === '体感温度' && weight === 3));
  const cluster = '👩🏽‍💻';
  const short = engine.analyze(cluster.repeat(24) + '！').surfaceShort;
  assert.equal(short, cluster.repeat(21) + '…');
});

test('数字、代码和引号精确保真，固定搭配守卫且替换不级联', () => {
  const samples = [
    ['他把“今天天气很好”发了 3 遍，14:30 截的图', ['“今天天气很好”', '3 遍', '14:30']],
    ['明天下午两点把PPT发你', ['两点', 'PPT']],
    ['「保留『连着的，，句号。。』」和“引文，好的！”', ['「保留『连着的，，句号。。』」', '“引文，好的！”']],
    ['原样记录“他说：“明天下雨了。”过会儿他又看了一眼天气。”', ['“他说：“明天下雨了。”过会儿他又看了一眼天气。”']],
    ['用 Fast 检查 PR #42、bug_fix2 和 AI，报价 1,200.50 元，气温 8 度', ['Fast', 'PR', '42', 'bug_fix2', 'AI', '1,200.50 元', '8 度']],
    ['15:30 看了两遍日志，API 次数 3 次。第二行一共 3 次。', ['15:30', '两遍', 'API', '3 次']],
    ['保留私用区字符 \uE000 和路径 C:\\tmp\\run.js，再记录 -2.50°C', ['\uE000', 'C:\\tmp\\run.js', '-2.50°C']],
  ];
  for (const [input, facts] of samples) {
    const shield = lexicon.shieldText(input);
    assert.equal(lexicon.unshieldText(shield.text, shield.tokens), input);
    for (const density of [1, 2, 3]) {
      const result = engine.translateToDragon(input, { density, smartGate: false });
      const cleaned = engine.dragonToHuman(result.text);
      for (const fact of facts) {
        for (const value of [result.rewrittenCore, result.text, cleaned, lexicon.formalizeGuarded(input)]) {
          assert.ok(value.includes(fact), fact + ' → ' + value);
        }
      }
    }
  }
  assert.equal(lexicon.formalizeGuarded('好好看看，好像刚好合适，买单后马上骑走，上班下班，下雨天。'), '好好看看，似乎刚好合适，买单后马上骑走，上班下班，下雨天。');
  assert.equal(lexicon.formalizeGuarded('没买到，不爱喝彩，不太暖和.'), '未购得，不爱喝彩，不太暖和.');
  assert.equal(lexicon.formalizeGuarded('今天天气很好，明天下午去开会'), '今日天气情况良好，明日下午前往参会');
  assert.ok(Object.values(lexicon.vocabulary).flat().length >= 120);
  assert.equal(lexicon.simplifyFormal('“天气情况良好”依旧是“天气情况良好”，今日用餐。'), '“天气情况良好”依旧是“天气情况良好”，今天吃饭。');
  const long = Array.from({ length: 48 }, (_, i) => 'Fast' + i + '，').join('') + '天气很好';
  const shield = lexicon.shieldText(long);
  assert.equal(shield.tokens.length, 48);
  assert.equal(lexicon.unshieldText(shield.text, shield.tokens), long);
});

test('强制全甲的九个开关生效，正向和中性回应保持克制', () => {
  for (const [input, gateLayerCount] of [['这家奶茶真好喝', 7], ['桌子上的蓝笔滚到地上了', 7], ['今天天气很好', 8]]) {
    for (const seed of [0, 1, 2, 3]) {
      const smart = engine.translateToDragon(input, { seed });
      const force = engine.translateToDragon(input, { seed, smartGate: false });
      assert.deepEqual(force.skippedSwitches, []);
      assert.ok(force.progress);
      assert.doesNotMatch(force.text + force.progress, /难受|心烦|振作|委屈/u);
      assert.match(force.text, /暂估/u);
      assert.equal(engine.detoxDragon(force.progress + '\n' + force.text).strippedLayers, 9);
      assert.equal(engine.detoxDragon(smart.progress + '\n' + smart.text).strippedLayers, gateLayerCount);
    }
  }
});

test('13 域语料全部有三极性、九层变体和可解毒正文', () => {
  for (const [id, profile] of Object.entries(engine.domains)) {
    assert.deepEqual(Object.keys(profile), ['positive', 'negative', 'neutral'], id);
    for (const sets of Object.values(profile)) {
      for (const key of ['boundary', 'nonEvent', 'phantomCorrect', 'untouched', 'timeCaveat',
        'selfUndermine', 'comfort', 'officialeseClose', 'progress']) {
        assert.ok(new Set(sets[key]).size >= 2, id + '/' + key);
      }
    }
  }
  for (const [input, domain, , subject] of freeInputs) {
    for (const density of [1, 2, 3]) for (const seed of [0, 1, 2, 3]) {
      const result = engine.translateToDragon(input, { density, seed, smartGate: false });
      const detox = engine.detoxDragon(result.progress + '\n' + result.text);
      assert.match(detox.text, subject, domain);
      assert.equal(detox.strippedLayers, 9, domain + '/' + density + '/' + seed + ': ' + detox.text);
      assert.ok(detox.compressionRate > .65, domain);
      assert.doesNotMatch(detox.text, /没有证据表明|评审口径|正在结合|把握很低|暂估/u, domain);
    }
  }
});

test('五个核心模块分别支持 CommonJS 和浏览器全局', () => {
  const modules = {
    'dragon-analyze': ['AstraDragonAnalyze', 'analyze'],
    'dragon-lexicon': ['AstraDragonLexicon', 'shieldText'],
    'dragon-domains': ['AstraDragonDomains', 'domains'],
    'dragon-compose': ['AstraDragonCompose', 'rewriteCore'],
    'dragon-engine': ['AstraDragon', 'translateToDragon'],
  };
  for (const [name, [namespace, member]] of Object.entries(modules)) {
    const imported = require('../js/' + name);
    assert.ok(imported[member]);
    assert.equal(typeof imported[member], typeof context.window[namespace][member], name);
  }
  assert.equal(context.window.AstraDragon.humanToDragon('这家奶茶真好喝'), engine.humanToDragon('这家奶茶真好喝'));
});

console.log('\n' + passed + ' 组测试通过，' + failed + ' 组失败。');
if (failed) process.exitCode = 1;
