(function (root) {
  'use strict';

  const font = '"Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif';
  const imageCache = new Map();

  function loadImage(key) {
    if (!imageCache.has(key)) {
      imageCache.set(key, new Promise((resolve, reject) => {
        const uri = root.ASTRA_ASSETS?.[key];
        if (!uri?.startsWith('data:image/')) {
          reject(new Error('离线图片缺失，请重新运行素材生成脚本。'));
          return;
        }
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('分享图素材无法读取。'));
        image.src = uri;
      }));
    }
    return imageCache.get(key);
  }

  function rounded(ctx, x, y, width, height, radius, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  function cover(ctx, image, x, y, width, height, radius) {
    const scale = Math.max(width / image.width, height / image.height);
    const sw = width / scale;
    const sh = height / scale;
    ctx.save();
    rounded(ctx, x, y, width, height, radius);
    ctx.clip();
    ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, width, height);
    ctx.restore();
  }

  const noLineStart = /^[。，、；：！？）》】”’…）〕〉」』]/u;
  const noLineEnd = /[（《【“‘〔〈「『]$/u;
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-CN', { granularity: 'grapheme' }) : null;

  function graphemes(text) {
    return segmenter ? Array.from(segmenter.segment(text), ({ segment }) => segment) : Array.from(text);
  }

  function wrap(ctx, value, width, limit) {
    if (limit < 1) return [];
    const lines = [];
    const fits = (text) => ctx.measureText(text).width <= width;
    for (const paragraph of String(value ?? '').replace(/\r\n?/g, '\n').split('\n')) {
      let line = '';
      for (const char of graphemes(paragraph)) {
        if (!line.trim() && noLineStart.test(char) && lines.some(Boolean)) {
          // Attach leading punctuation after a hard break to the preceding glyph.
          const previous = lines.findLastIndex(Boolean);
          lines[previous] += char;
          line = '';
          continue;
        }
        if (line && !fits(line + char)) {
          const chars = graphemes(line);
          let at = chars.length;
          while (at > 0) {
            const head = chars.slice(0, at).join('').trimEnd();
            const tail = (chars.slice(at).join('') + char).trimStart();
            if (head && !noLineEnd.test(head) && !noLineStart.test(tail) && fits(head)) {
              lines.push(head);
              line = tail;
              break;
            }
            at--;
          }
          if (at > 0) continue;
          // A base glyph and its punctuation can be wider than a very narrow line.
          if (!noLineStart.test(char) && !noLineEnd.test(line.trimEnd())) {
            lines.push(line.trimEnd());
            line = char.trimStart();
            continue;
          }
        }
        line += char;
      }
      lines.push(line.trimEnd());
    }
    if (lines.length <= limit) return lines;
    const tail = graphemes(lines[limit - 1].trimEnd());
    while (tail.length && (!fits(tail.join('') + '…') || noLineEnd.test(tail.join('')))) tail.pop();
    if (!tail.length && limit > 1) {
      const previous = lines.slice(0, limit - 1);
      const last = previous.findLastIndex(Boolean);
      if (last >= 0) {
        const end = graphemes(previous[last]);
        while (end.length > 1 && !fits(end.join('') + '…')) end.pop();
        previous[last] = end.join('') + '…';
        return previous.slice(0, last + 1);
      }
    }
    return [...lines.slice(0, limit - 1), tail.join('') + '…'];
  }

  async function render({ input, output, mode, modeLabel, score, rating }, style = 'hero') {
    const compact = style === 'chibi';
    const chibi = { dragon: 'hedging', human: 'detox', audit: 'auditing' };
    const image = await loadImage(compact ? (chibi[mode] ?? 'auditing') : 'hero');
    const canvas = document.createElement('canvas');
    const width = 540;
    const height = compact ? 568 : 752;
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#F5F6FB');
    gradient.addColorStop(1, '#ECE9F9');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const write = (value, x, y, size, weight = 400, color = '#232A5C') => {
      ctx.fillStyle = color;
      ctx.font = weight + ' ' + size + 'px ' + font;
      ctx.fillText(value, x, y);
    };
    const body = (label, value, x, y, width, limit) => {
      write(label, x, y, 12, 700, '#64548C');
      ctx.font = '400 15px ' + font;
      wrap(ctx, value, width, limit).forEach((line, i) => write(line, x, y + 27 + i * 23, 15));
    };

    write('ASTRA   /   龙语翻译器', 30, 49, 23, 750);
    write(modeLabel, 32, 75, 13, 600, '#64548C');
    ctx.fillStyle = '#C49B4E';
    ctx.fillRect(32, 91, 46, 2);

    const outputLabel = mode === 'audit' ? '体检摘要' : '结果';
    if (compact) {
      cover(ctx, image, 400, 20, 108, 108, 22);
      rounded(ctx, 30, 138, 480, 352, 22, '#FFFFFF');
      body('原文', input, 52, 171, 434, 4);
      ctx.fillStyle = '#ECE9F9';
      ctx.fillRect(52, 283, 436, 1);
      body(outputLabel, output, 52, 310, 434, 7);
    } else {
      rounded(ctx, 30, 112, 480, 562, 22, '#FFFFFF');
      cover(ctx, image, 292, 112, 218, 562, 22);
      body('原文', input, 52, 149, 216, 6);
      ctx.fillStyle = '#ECE9F9';
      ctx.fillRect(52, 306, 216, 1);
      body(outputLabel, output, 52, 335, 216, 13);
    }
    rounded(ctx, 30, height - 64, 480, 36, 18, '#232A5C');
    write('含龙量  ' + score + ' / 100', 47, height - 40, 14, 700, '#FFFFFF');
    ctx.textAlign = 'right';
    write(rating, 491, height - 40, 14, 650, '#F1D599');
    return canvas;
  }

  function download(canvas, filename = 'astra-龙语分享.png') {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('PNG 生成失败。'));
          return;
        }
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        resolve();
      }, 'image/png');
    });
  }

  root.AstraShare = { render, download, wrap };
})(window);
