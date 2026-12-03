(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dragon-analyze'), require('./dragon-domains'), require('./dragon-compose'));
  } else {
    root.AstraDragon = factory(root.AstraDragonAnalyze, root.AstraDragonDomains, root.AstraDragonCompose);
  }
})(typeof window === 'object' ? window : globalThis, function (analyzer, corpus, composer) {
  'use strict';

  const { analyze } = analyzer;
  const { domains } = corpus;
  const legacyIntents = {
    rant: '日常吐槽',
    gossip: '表白八卦',
    estimate: '工期估算',
    code: '代码汇报',
    weather: '秋裤温度',
    ai: 'AI 鉴定',
  };
  const domainAliases = {
    weather_env: 'weather',
    tech_code: 'code',
    schedule_time: 'estimate',
    relationship: 'gossip',
    media_ai: 'ai',
  };
  const intents = {
    ...Object.fromEntries(Object.entries(analyzer.domains).map(([domain, definition]) => [domain, definition.label])),
    ...legacyIntents,
  };
  const switches = [
    { id: 'boundary', label: '划边界留后路' },
    { id: 'nonEvent', label: '提没发生的事' },
    { id: 'phantomCorrect', label: '虚空纠偏' },
    { id: 'untouched', label: '汇报没动啥' },
    { id: 'timeCaveat', label: '估时套前提' },
    { id: 'selfUndermine', label: '表态后拆台' },
    { id: 'officialese', label: '官腔与造词' },
    { id: 'comfort', label: '安慰模板' },
    { id: 'progress', label: '进度播报' },
    { id: 'memeAcademic', label: '热梗学术化' },
  ];

  // Maintain the old facade keys for the cases that already had a named intent.
  // Independent analysis remains available for callers that need actual sentiment.
  function intentFor(analysis) {
    if (analysis.domain === 'work_attendance' && analysis.polarity === 'negative') return 'rant';
    return domainAliases[analysis.domain] ?? analysis.domain;
  }

  function detectIntent(text) {
    return intentFor(analyze(text));
  }

  function normalizeSeed(value) {
    const raw = value ?? 0;
    const asNumber = typeof raw === 'number' || typeof raw === 'string' ? Number(raw) : NaN;
    return Number.isSafeInteger(asNumber) ? asNumber : composer.hash(String(raw));
  }

  function readRecipe(options) {
    const density = [1, 2, 3].includes(options.density) ? options.density : 2;
    const switchStates = options.switches;
    return {
      density,
      seed: normalizeSeed(options.seed),
      smartGate: options.smartGate !== false,
      enabled: (id) => switchStates?.[id] !== false,
    };
  }

  function translateToDragon(text, options = {}) {
    const input = String(text ?? '');
    const analysis = analyze(input);
    const intent = intentFor(analysis);
    const metadata = { analysis, intent, intentLabel: intents[intent] };
    if (!input.trim() || !analysis.syntax.surface) {
      return {
        text: input,
        progress: '',
        rewrittenCore: '',
        skippedSwitches: [],
        ...metadata,
      };
    }
    const result = composer.compose(input, analysis, readRecipe(options ?? {}));
    return { ...result, ...metadata };
  }

  function humanToDragon(text, options) {
    return translateToDragon(text, options).text;
  }

  function detoxDragon(text) {
    return composer.detoxDragon(text);
  }

  function dragonToHuman(text) {
    return detoxDragon(text).text;
  }

  return {
    analyze,
    detectIntent,
    translateToDragon,
    humanToDragon,
    detoxDragon,
    dragonToHuman,
    intents,
    domains,
    switches,
  };
});
