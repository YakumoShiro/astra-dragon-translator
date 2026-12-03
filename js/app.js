(function () {
  'use strict';

  const engine = window.AstraDragon;
  const auditor = window.AstraAuditor;
  const share = window.AstraShare;
  const assets = window.ASTRA_ASSETS;
  const $ = (id) => document.getElementById(id);
  const source = $('source');
  const result = $('result');
  const modes = {
    dragon: {
      label: '人话 → 龙语', inputTitle: '人类原文', resultTitle: '龙语译文',
      placeholder: '把想要龙化的话放在这里……', emptyResult: '龙语译文会显示在这里。',
      action: '生成龙语', image: 'hedging', working: '正在整理龙语配方…',
    },
    human: {
      label: '龙语 → 人话', inputTitle: '待解毒龙语', resultTitle: '还原人话',
      placeholder: '贴一段想去掉套话的原文……', emptyResult: '还原后的大白话会显示在这里。',
      action: '还原人话', image: 'detox', working: '正在识别可以精简的措辞…',
    },
    audit: {
      label: '含龙量体检', inputTitle: '待体检文本', resultTitle: '体检结果',
      placeholder: '贴一段想查含龙量的文字……', emptyResult: '含龙量体检结果会显示在这里。',
      action: '开始体检', image: 'auditing', working: '正在扫描六项核心维度…',
    },
  };
  const tabState = {
    dragon: { input: '', current: null, view: 'plain', seed: 0 },
    human: { input: '', current: null, view: 'plain', seed: 0 },
    audit: { input: '', current: null, view: 'highlight', seed: 0 },
  };
  const historyKey = 'astra-dragon-history-v1';
  const smartGateKey = 'astra-dragon-smart-gate';
  const gateControl = $('smart-gate');
  const switchLabels = new Map(engine.switches.map(({ id, label }) => [id, label]));
  let mode = 'dragon';
  let view = 'plain';
  let seed = 0;
  let current = null;
  let initialized = false;
  let runVersion = 0;
  let shareVersion = 0;
  let shareStyle = 'hero';
  let shareCanvas = null;
  let durableHistory = true;
  let history = readHistory();

  function button(label, className, action) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = label;
    element.addEventListener('click', action);
    return element;
  }

  function setPressed(selector, field, value) {
    for (const element of document.querySelectorAll(selector)) {
      element.setAttribute('aria-pressed', String(element.dataset[field] === value));
    }
  }

  function setStatus(text) {
    $('status').textContent = text;
  }

  function updateCount() {
    $('character-count').textContent = Array.from(source.value).length + ' 字';
  }

  function saveTabState() {
    tabState[mode] = { input: source.value, current, view, seed };
  }

  function resetResult() {
    runVersion++;
    seed = 0;
    current = null;
    tabState[mode].current = null;
    tabState[mode].seed = 0;
    result.textContent = modes[mode].emptyResult;
    result.classList.add('empty');
    $('copy').disabled = true;
    $('share-open').disabled = true;
    $('variant').disabled = true;
    $('send-detox').disabled = true;
    showProgress('');
    showLengthStats('');
    showAnalysis();
    showAudit();
    setStatus(source.value.trim() ? '原文已就绪' : '等待输入原文');
  }

  function selectMode(value) {
    if (initialized) saveTabState();
    initialized = true;
    runVersion++;
    mode = value;
    const settings = modes[mode];
    const state = tabState[mode];
    setPressed('[data-mode]', 'mode', mode);
    $('source-title').textContent = settings.inputTitle;
    $('result-title').textContent = settings.resultTitle;
    source.placeholder = settings.placeholder;
    source.value = state.input;
    updateCount();
    $('run').textContent = settings.action;
    $('settings').hidden = mode !== 'dragon';
    $('variant').hidden = mode !== 'dragon';
    $('send-detox').hidden = mode !== 'dragon';
    $('status-image').src = assets[settings.image];
    view = state.view;
    seed = state.seed;
    current = state.current;
    setPressed('[data-view]', 'view', view);
    renderPresets();
    if (current) showResult(current);
    else resetResult();
  }

  function renderPresets() {
    const chips = window.AstraPresets
      .filter((preset) => preset.mode === mode)
      .map((preset) => {
        const chip = button(preset.label, 'chip', () => {
          source.value = preset.text;
          tabState[mode].input = preset.text;
          updateCount();
          resetResult();
          source.focus();
        });
        if (preset.source) chip.title = '原话出处 · ' + preset.source;
        return chip;
      });
    $('presets').replaceChildren(...chips);
  }

  function runVariant() {
    seed++;
    tabState[mode].seed = seed;
    run();
  }

  function getOptions() {
    const density = Number(document.querySelector('input[name="density"]:checked').value);
    const switches = Object.fromEntries(engine.switches.map(({ id }) => [id, $('switch-' + id).checked]));
    return { density, switches, seed, smartGate: gateControl.checked };
  }

  function nextPaint() {
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }

  async function run() {
    const input = source.value;
    if (!input.trim()) {
      setStatus('请先输入一段文字');
      source.focus();
      return;
    }
    const version = ++runVersion;
    const options = getOptions();
    setStatus(modes[mode].working);
    await nextPaint();
    if (version !== runVersion) return;

    const translation = mode === 'dragon' ? engine.translateToDragon(input, options) : null;
    const detox = mode === 'human' ? engine.detoxDragon(input) : null;
    const output = translation?.text ?? detox?.text ?? input;
    showResult({
      input, output, mode, options, time: Date.now(), progress: translation?.progress, detox,
      rationale: translation?.analysis.rationale, skippedSwitches: translation?.skippedSwitches,
    });
    remember(current);
  }

  function showResult(entry) {
    const report = entry.report ?? auditor.audit(entry.output);
    current = { ...entry, report };
    tabState[mode].current = current;
    renderResult();
    showAudit(report);
    $('copy').disabled = false;
    $('share-open').disabled = false;
    $('send-detox').disabled = mode !== 'dragon';
    $('variant').disabled = mode !== 'dragon';
    showProgress(mode === 'dragon' ? entry.progress : '');
    const originalLength = Array.from(entry.input).length;
    const outputLength = Array.from(entry.output).length;
    const expansion = originalLength ? (outputLength / originalLength).toFixed(1) : '0.0';
    const compression = originalLength ? Math.max(0, 1 - outputLength / originalLength) : 0;
    const stats = {
      dragon: '原文 ' + originalLength + ' 字 → 译文 ' + outputLength + ' 字（膨胀 ' + expansion + 'x）',
      human: (entry.detox ? '剥离了 ' + entry.detox.strippedLayers + ' 层叠甲 · ' : '') + '字数压缩 ' + Math.round(compression * 100) + '%',
      audit: '',
    };
    showLengthStats(stats[mode]);
    if (mode === 'dragon') showAnalysis(entry.rationale ?? engine.analyze(entry.input).rationale, entry.skippedSwitches);
    else showAnalysis();
    const message = {
      dragon: '龙语已生成',
      human: entry.input === entry.output ? '未发现可精简的固定套话' : '已还原可识别的套话',
      audit: '体检完成 · ' + report.rating,
    };
    setStatus(message[mode]);
  }

  function showProgress(text) {
    $('progress-text').textContent = text ?? '';
    $('progress-bubble').hidden = !text;
  }

  function showAnalysis(rationale = [], skipped = []) {
    const labels = Array.isArray(skipped) ? skipped.map((id) => switchLabels.get(id)).filter(Boolean) : [];
    const analysisMeta = $('analysis-meta');
    const details = Array.isArray(rationale) ? rationale.filter((line) => typeof line === 'string') : [];
    const memeLine = details.find((line) => line.startsWith('命中热梗：'));
    analysisMeta.textContent = details.filter((line) => line !== memeLine).join(' · ');
    if (memeLine) analysisMeta.append(document.createElement('br'), memeLine);
    analysisMeta.hidden = !details.length;

    const skippedMeta = $('skipped-meta');
    skippedMeta.textContent = labels.length ? '已按语境自动跳过：' + labels.join('、') : '';
    skippedMeta.hidden = !labels.length;
  }

  function showLengthStats(text) {
    $('length-stats').textContent = text;
    $('length-stats').hidden = !text;
  }

  function renderResult() {
    if (!current) return;
    result.classList.remove('empty');
    if (view === 'highlight') result.innerHTML = current.report.html;
    else if (mode === 'dragon' && current.options.density === 3) {
      const parts = current.output.split(/(^\*\*[^*\n]+\*\*$)/mu);
      result.replaceChildren(...parts.map((part, index) => {
        if (index % 2 === 0) return document.createTextNode(part);
        const heading = document.createElement('strong');
        heading.textContent = part.slice(2, -2);
        return heading;
      }));
    } else result.textContent = current.output;
    result.scrollTop = 0;
  }

  function showAudit(report) {
    const data = report ?? auditor.audit('');
    $('score').textContent = report ? data.score : '—';
    $('score-meter').value = data.score;
    $('rating').textContent = report ? data.rating : '等待体检';
    $('dimensions').replaceChildren(...data.dimensions.map(({ label, weight, points, count }) => (
      stat(label, report ? points + '/' + weight : '—', report ? '命中 ' + count + ' 处' : '')
    )));
    $('diagnostics').replaceChildren(...data.diagnostics.map(({ label, count }) => stat(label, report ? count + ' 处' : '—')));
  }

  function stat(label, value, description = '') {
    const li = document.createElement('li');
    const name = document.createElement('span');
    const number = document.createElement('strong');
    name.textContent = label;
    number.textContent = value;
    if (description) li.title = description;
    li.append(name, number);
    return li;
  }

  async function copy() {
    const text = current?.output;
    if (!text) return;
    try {
      if (!navigator.clipboard) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      setStatus('已复制文本');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(result);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        // Retain the selection for manual copying.
      }
      if (copied) selection.removeAllRanges();
      setStatus(copied ? '已复制文本' : '已选中结果，请按 Ctrl+C 复制');
    }
  }

  function readHistory() {
    try {
      const rows = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
      if (!Array.isArray(rows)) return [];
      return rows.filter((row) => row && Object.hasOwn(modes, row.mode)
        && typeof row.input === 'string' && typeof row.output === 'string'
        && Number.isFinite(row.time)).slice(0, 20);
    } catch {
      durableHistory = false;
      return [];
    }
  }

  function remember({ input, output, mode, options, time, progress, detox, rationale, skippedSwitches }) {
    history.unshift({
      input, output, mode, options, time, progress, rationale, skippedSwitches,
      detox: detox && { strippedLayers: detox.strippedLayers },
    });
    history = history.slice(0, 20);
    try {
      localStorage.setItem(historyKey, JSON.stringify(history));
      durableHistory = true;
    } catch {
      durableHistory = false;
    }
  }

  function restore(entry) {
    selectMode(entry.mode);
    source.value = entry.input;
    updateCount();
    const previous = entry.options;
    seed = Number.isSafeInteger(previous?.seed) ? previous.seed : 0;
    if (entry.mode === 'dragon') {
      const density = [1, 2, 3].includes(previous?.density) ? previous.density : 2;
      document.querySelector('input[name="density"][value="' + density + '"]').checked = true;
      for (const { id } of engine.switches) $('switch-' + id).checked = previous?.switches?.[id] !== false;
      if (typeof previous?.smartGate === 'boolean') gateControl.checked = previous.smartGate;
    }
    showResult({ ...entry, options: getOptions() });
    saveTabState();
    $('history-dialog').close();
  }

  function openHistory() {
    $('history-note').textContent = durableHistory
      ? '最多保留最近 20 条结果。'
      : '浏览器无法使用本地存储，当前记录保留在此页面。';
    const rows = history.map((entry) => {
      const li = document.createElement('li');
      const meta = document.createElement('small');
      const preview = document.createElement('span');
      const item = button('', 'button subtle', () => restore(entry));
      meta.textContent = modes[entry.mode].label + ' · ' + new Date(entry.time).toLocaleString('zh-CN');
      preview.textContent = entry.input;
      item.append(meta, preview);
      li.append(item);
      return li;
    });
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.textContent = '还没有记录。';
      rows.push(empty);
    }
    $('history-list').replaceChildren(...rows);
    $('history-dialog').showModal();
  }

  async function preview(style) {
    if (!current) return;
    const version = ++shareVersion;
    shareStyle = style;
    shareCanvas = null;
    setPressed('[data-share]', 'share', style);
    $('download').disabled = true;
    $('share-status').textContent = '正在渲染…';
    $('share-preview').replaceChildren();
    const { input, output, mode, report } = current;
    const summary = report.dimensions.map(({ label, count }) => label + ' ' + count + ' 处').join(' · ');
    try {
      const canvas = await share.render({
        input, output: mode === 'audit' ? summary : output, mode,
        modeLabel: modes[mode].label, score: report.score, rating: report.rating,
      }, style);
      if (version !== shareVersion || !$('share-dialog').open) return;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', '分享图预览，含龙量 ' + report.score + ' 分');
      shareCanvas = canvas;
      $('share-preview').append(canvas);
      $('download').disabled = false;
      $('share-status').textContent = canvas.width + ' × ' + canvas.height + ' px';
    } catch (error) {
      if (version === shareVersion) $('share-status').textContent = error.message;
    }
  }

  $('hero-image').src = assets.hero;
  try {
    gateControl.checked = localStorage.getItem(smartGateKey) !== 'off';
  } catch {
    // Keep the HTML default if local storage is disabled.
  }
  gateControl.addEventListener('change', () => {
    try {
      localStorage.setItem(smartGateKey, gateControl.checked ? 'on' : 'off');
    } catch {
      // The current checkbox value still applies to this page.
    }
  });
  for (const { id, label } of engine.switches) {
    const capsule = document.createElement('label');
    const input = document.createElement('input');
    const name = document.createElement('span');
    input.type = 'checkbox';
    input.id = 'switch-' + id;
    input.checked = true;
    name.textContent = label;
    capsule.append(input, name);
    $('switches').append(capsule);
  }

  for (const element of document.querySelectorAll('[data-mode]')) {
    element.addEventListener('click', () => {
      if (mode !== element.dataset.mode) selectMode(element.dataset.mode);
    });
  }
  for (const element of document.querySelectorAll('[data-view]')) {
    element.addEventListener('click', () => {
      view = element.dataset.view;
      tabState[mode].view = view;
      setPressed('[data-view]', 'view', view);
      renderResult();
    });
  }
  for (const element of document.querySelectorAll('[data-share]')) {
    element.addEventListener('click', () => preview(element.dataset.share));
  }
  source.addEventListener('input', () => {
    tabState[mode].input = source.value;
    updateCount();
    resetResult();
  });
  source.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
    }
  });
  $('settings').addEventListener('change', resetResult);
  $('run').addEventListener('click', run);
  $('variant').addEventListener('click', runVariant);
  $('send-detox').addEventListener('click', () => {
    if (current?.mode !== 'dragon') return;
    tabState.human.input = current.output;
    tabState.human.current = null;
    tabState.human.seed = 0;
    selectMode('human');
    run();
  });
  $('clear').addEventListener('click', () => {
    source.value = '';
    tabState[mode].input = '';
    updateCount();
    resetResult();
    source.focus();
  });
  $('copy').addEventListener('click', copy);
  $('history-open').addEventListener('click', openHistory);
  $('share-open').addEventListener('click', () => {
    $('share-dialog').showModal();
    preview(shareStyle);
  });
  $('share-dialog').addEventListener('close', () => {
    shareVersion++;
    shareCanvas = null;
  });
  $('download').addEventListener('click', async () => {
    if (!shareCanvas) return;
    try {
      await share.download(shareCanvas, 'astra-' + shareStyle + '.png');
      $('share-status').textContent = '已生成 PNG 下载';
    } catch (error) {
      $('share-status').textContent = error.message;
    }
  });
  selectMode('dragon');
})();
