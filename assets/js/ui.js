/* اجزای مشترک رابط: آیکن‌ها، نمودارهای SVG، مودال و اعلان */
(function () {
  'use strict';
  const HF = window.HF;

  const I = {
    heart: '<path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.8 4.5 6.6 4.5c2.2 0 3.7 1.3 5.4 3.2 1.7-1.9 3.2-3.2 5.4-3.2 3.8 0 5.7 4.1 4.2 7.4C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 12h4l2-3 3 6 2-3h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
    book: '<path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z M12 6v13.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    gear: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    users: '<circle cx="9" cy="8" r="3.5" fill="currentColor"/><circle cx="17" cy="9" r="2.8" fill="currentColor" opacity=".7"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6z" fill="currentColor"/><path d="M15 14.2c3.5-.4 7 1.3 7 5.8h-5" fill="currentColor" opacity=".7"/>',
    report: '<rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 15l3-3 2 2 3-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    help: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    shield: '<path d="M12 2.5 20 5.5v6c0 5-3.4 8.8-8 10-4.6-1.2-8-5-8-10v-6z" fill="currentColor"/><path d="M8.2 12.2l2.6 2.6 5-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    warn: '<path d="M12 3 22 20H2z" fill="currentColor"/><path d="M12 9.5v5M12 17v.3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    siren: '<path d="M6 18v-6a6 6 0 0 1 12 0v6z" fill="currentColor"/><rect x="4" y="18" width="16" height="3" rx="1" fill="currentColor"/><path d="M12 2v2M4 6l1.5 1.3M20 6l-1.5 1.3M2 11h2M20 11h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    scale: '<rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" opacity=".18"/><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 9a4 4 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9l1.6-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    drop: '<path d="M12 3c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 9 7 12 3z" fill="currentColor"/>',
    pulse: '<path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.8 4.5 6.6 4.5c2.2 0 3.7 1.3 5.4 3.2 1.7-1.9 3.2-3.2 5.4-3.2 3.8 0 5.7 4.1 4.2 7.4C19.5 16.4 12 21 12 21z" fill="currentColor"/><path d="M5 12h3l1.5-2.5 2.5 5 1.5-2.5H19" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    pill: '<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-40 12 12)" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 7.5l6 8" stroke="currentColor" stroke-width="1.8"/>',
    cap: '<path d="M1 9l11-5 11 5-11 5z" fill="currentColor"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="9" y="2.5" width="6" height="3.5" rx="1" fill="currentColor"/><path d="M12 10v6M9 13h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="9.5" r="1.8" fill="currentColor"/><path d="M4 18l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    back: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    phone: '<path d="M6.6 3h3l1.6 4.4-2 1.3a12 12 0 0 0 6.1 6.1l1.3-2L21 14.4v3A2.6 2.6 0 0 1 18.4 20 15.4 15.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3z" fill="currentColor"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z M10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    search: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    filter: '<path d="M3 5h18l-7 8.5V20l-4-2v-4.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5M4 4v4h4M20 20v-4h-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    lab: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 15h10" stroke="currentColor" stroke-width="1.8"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    sms: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    rx: '<path d="M6 20V4h5a4 4 0 0 1 0 8H6M10 12l8 8M18 13l-6 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    lungs: '<path d="M12 4v8M12 10c-1.5 1.5-3 2-4 2M12 10c1.5 1.5 3 2 4 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M8.5 7C5 7 3 13 3 17c0 2 1.5 3 3 2.5l3.5-1.5V8.5C9.5 7.6 9.2 7 8.5 7zM15.5 7C19 7 21 13 21 17c0 2-1.5 3-3 2.5l-3.5-1.5V8.5c0-.9.3-1.5 1-1.5z" fill="currentColor" opacity=".85"/>',
    foot: '<path d="M9 3c-1 3-1 6 0 9 .6 2-1 3.5-2.5 4.5C5 17.6 5 20 7 20.5c3 .7 8 .5 11-.5 1.8-.6 1.8-2.6.3-3.4L13 14c-1-.6-1.4-1.6-1.3-2.8L12 3z" fill="currentColor" opacity=".85"/>',
    walk: '<circle cx="13" cy="4" r="2" fill="currentColor"/><path d="M12 7l-3 5 3 2v7M12 7l3 4 3 1M9 12l-2 4M12 14l3 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    bed: '<path d="M3 7v12M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 12.5a1.8 1.8 0 1 0 0-.01" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    sit: '<circle cx="12" cy="5" r="2" fill="currentColor"/><path d="M12 8v5M7 11l5 2 5-2M6 17l6-2 6 2M12 13l-3 2M12 13l3 2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    rest: '<path d="M4 20h16M6 20v-6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="6" r="2.4" fill="currentColor"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    minus: '<path d="M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    send: '<path d="M3 11.5 21 4l-7.5 18-2.5-7.5z" fill="currentColor"/>',
    logout: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(name, cls) { return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${I[name] || ''}</svg>`; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function initials(name) { const parts = name.split(' '); return (parts[0][0] || '') + '‌' + (parts[1] ? parts[1][0] : ''); }
  function avatar(p, size) {
    const hue = (parseInt(p.fileNo, 10) * 47) % 360;
    return `<span class="avatar" style="--s:${size || 44}px;--h:${hue}">${esc(initials(p.name))}</span>`;
  }

  // ---------- نمودار کوچک ----------
  function sparkline(values, color, w, h) {
    w = w || 120; h = h || 34;
    const v = values.filter((x) => x != null);
    if (v.length < 2) return `<svg width="${w}" height="${h}"></svg>`;
    const min = Math.min(...v), max = Math.max(...v), span = max - min || 1;
    const pts = v.map((y, i) => [(i / (v.length - 1)) * (w - 6) + 3, h - 4 - ((y - min) / span) * (h - 10)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    const last = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" style="direction:ltr">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L${last[0]} ${h} L3 ${h} Z" fill="url(#${id})"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}"/></svg>`;
  }

  // ---------- نمودار روند دو محوره ----------
  function trendChart(opts) {
    const { labels, series, width = 560, height = 230, thresholdLeft } = opts;
    const pad = { l: 40, r: 40, t: 16, b: 30 };
    const W = width - pad.l - pad.r, H = height - pad.t - pad.b;
    const axis = {};
    series.forEach((s) => {
      const v = s.values.filter((x) => x != null).concat(s.axis === 'left' && thresholdLeft != null ? [thresholdLeft] : []);
      const a = axis[s.axis] || { min: Infinity, max: -Infinity };
      a.min = Math.min(a.min, ...v); a.max = Math.max(a.max, ...v);
      axis[s.axis] = a;
    });
    Object.values(axis).forEach((a) => { const pad2 = (a.max - a.min) * 0.15 || 2; a.min = Math.floor(a.min - pad2); a.max = Math.ceil(a.max + pad2); });
    const x = (i) => pad.l + (labels.length === 1 ? W / 2 : (i / (labels.length - 1)) * W);
    const y = (v, ax) => pad.t + H - ((v - axis[ax].min) / (axis[ax].max - axis[ax].min)) * H;
    let g = '';
    for (let k = 0; k <= 4; k++) {
      const yy = pad.t + (H * k) / 4;
      g += `<line x1="${pad.l}" x2="${pad.l + W}" y1="${yy}" y2="${yy}" stroke="#e6edf3"/>`;
      if (axis.left) { const val = axis.left.max - ((axis.left.max - axis.left.min) * k) / 4; g += `<text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" class="tick" fill="${series.find((s) => s.axis === 'left').color}">${HF.faNum(Math.round(val))}</text>`; }
      if (axis.right) { const val = axis.right.max - ((axis.right.max - axis.right.min) * k) / 4; g += `<text x="${pad.l + W + 6}" y="${yy + 4}" text-anchor="start" class="tick" fill="${series.find((s) => s.axis === 'right').color}">${HF.faNum(Math.round(val))}</text>`; }
    }
    const step = Math.ceil(labels.length / 7);
    labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${height - 8}" text-anchor="middle" class="tick">${l}</text>`; });
    if (thresholdLeft != null && axis.left) {
      const ty = y(thresholdLeft, 'left');
      g += `<line x1="${pad.l}" x2="${pad.l + W}" y1="${ty}" y2="${ty}" stroke="#e04848" stroke-dasharray="6 5" stroke-width="1.5"/>
            <rect x="${pad.l + W / 2 - 46}" y="${ty - 22}" width="92" height="18" rx="9" fill="#fde8e8"/><text x="${pad.l + W / 2}" y="${ty - 9}" text-anchor="middle" class="tick" fill="#c53030">آستانه خطر وزن</text>`;
    }
    series.forEach((s) => {
      let d = '', started = false;
      s.values.forEach((v, i) => { if (v == null) { started = false; return; } d += (started ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v, s.axis).toFixed(1) + ' '; started = true; });
      g += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
      s.values.forEach((v, i) => { if (v != null) g += `<circle cx="${x(i)}" cy="${y(v, s.axis)}" r="${s.marker === 'square' ? 0 : 3.4}" fill="${s.color}"><title>${labels[i]}: ${HF.faNum(v)}</title></circle>` + (s.marker === 'square' ? `<rect x="${x(i) - 3.2}" y="${y(v, s.axis) - 3.2}" width="6.4" height="6.4" fill="${s.color}"><title>${labels[i]}: ${HF.faNum(v)}</title></rect>` : ''); });
    });
    const legend = series.map((s) => `<span class="lg"><i style="background:${s.color}"></i>${s.name}</span>`).join('');
    return `<div class="chart-legend">${legend}</div><svg class="trend" viewBox="0 0 ${width} ${height}" width="100%" style="direction:ltr">${g}</svg>`;
  }

  // ---------- مودال و اعلان ----------
  function modal(html, opts) {
    opts = opts || {};
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `<div class="modal ${opts.cls || ''}" role="dialog" aria-modal="true"><button class="modal-x" aria-label="بستن">${icon('close')}</button>${html}</div>`;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('in'));
    const close = () => { wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 200); };
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('.modal-x') || e.target.closest('[data-close]')) close(); });
    return { el: wrap, close };
  }
  function toast(msg, kind) {
    let host = document.querySelector('.toasts');
    if (!host) { host = document.createElement('div'); host.className = 'toasts'; document.body.appendChild(host); }
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3600);
  }

  function eduCard(e, compact) {
    const typeFa = { video: 'ویدئو', podcast: 'پادکست', infographic: 'اینفوگرافیک' }[e.type];
    const ic = { video: 'play', podcast: 'mic', infographic: 'image' }[e.type];
    return `<button class="edu-card ${compact ? 'compact' : ''}" data-edu="${e.id}">
      <span class="edu-thumb" style="--c:${e.color}"><span class="edu-play">${icon(ic)}</span><span class="edu-type">${typeFa} · ${e.dur}</span></span>
      <span class="edu-body"><b>${esc(e.title)}</b><small>${esc(e.summary)}</small></span></button>`;
  }
  function openEdu(id) {
    const e = HF.EDUCATION.find((x) => x.id === id);
    if (!e) return;
    const typeFa = { video: 'ویدئو', podcast: 'پادکست', infographic: 'اینفوگرافیک' }[e.type];
    const ic = { video: 'play', podcast: 'mic', infographic: 'image' }[e.type];
    modal(`<div class="edu-hero" style="--c:${e.color}">${icon(ic)}<span>${typeFa} · ${e.dur}</span></div>
      <h3>${esc(e.title)}</h3><p class="lead">${esc(e.summary)}</p>
      <ol class="edu-points">${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
      <p class="muted small">محتوای آموزشی عمومی است و جایگزین دستور پزشک معالج شما نیست.</p>
      <button class="btn primary block" data-close>متوجه شدم</button>`, { cls: 'edu-modal' });
  }

  function zoneBadge(zone) {
    const ic = { green: 'check', yellow: 'warn', red: 'warn' }[zone.key];
    return `<span class="zbadge z-${zone.key}">${icon(ic)}${zone.fa}</span>`;
  }

  Object.assign(HF, { icon, esc, avatar, sparkline, trendChart, modal, toast, eduCard, openEdu, zoneBadge });
})();
