/* پنل خود-مراقبتی بیمار (Mobile-first) */
(function () {
  'use strict';
  const HF = window.HF, icon = HF.icon, esc = HF.esc, n = HF.faNum;
  const app = document.getElementById('app');
  const params = new URLSearchParams(location.search);
  const PID = params.get('id') || 'p1';
  const TODAY = HF.dayKey(new Date());
  let view = 'home';
  let reportTab = 'weight';

  if (localStorage.getItem('hf-bigtext') === '1') document.body.classList.add('big-text');

  function patient() { return HF.getPatient(HF.load(), PID) || HF.load().patients[0]; }
  function title(p) { const last = p.name.split(' ').slice(1).join(' '); return (p.sex === 'm' ? 'آقای ' : 'خانم ') + last; }

  // ---------- داروهای امروز ----------
  function medLog(p) { return (p.medLog && p.medLog[TODAY]) || []; }
  function toggleMed(key) {
    const data = HF.load(); const p = HF.getPatient(data, PID);
    p.medLog = p.medLog || {};
    const arr = p.medLog[TODAY] = p.medLog[TODAY] || [];
    const i = arr.indexOf(key); if (i >= 0) arr.splice(i, 1); else arr.push(key);
    const todayEntry = p.history.find((e) => e.date === TODAY);
    if (todayEntry) todayEntry.medsTaken = arr.length === p.meds.length;
    HF.save(data);
    render();
    if (arr.length === p.meds.length) HF.toast('همه داروهای امروز مصرف شد. آفرین!', 'ok');
  }

  // ---------- نمای خانه ----------
  function home() {
    const p = patient();
    const r = HF.evaluate(p);
    const last = r.last;
    const hist = p.history.slice(-14);
    const enteredToday = last && last.date === TODAY;
    const sk = { green: 'shield', yellow: 'warn', red: 'siren' }[r.zone.key];
    const edu = HF.educationFor(r)[0];
    const taken = medLog(p);
    const pct = Math.round((100 * taken.length) / p.meds.length);

    return `
    <header class="p-head">
      ${HF.avatar(p, 58)}
      <div><h1>سلام ${esc(title(p))}</h1><span class="chip">${icon('cal')}روز ${n(r.sinceDischarge)} پس از ترخیص</span></div>
      <span class="logo">${icon('heart')}</span>
    </header>
    <div class="p-wrap home-grid">
      <div class="h-top"><div class="h-status">
      <section class="status ${r.zone.key}">
        <div class="s-ic">${icon(sk)}</div>
        <div>
          <h2>وضعیت امروز شما: <b>${r.zone.label}</b></h2>
          <p>${enteredToday ? 'بر اساس ثبت امروز ساعت ' + HF.fa(last.time) : (last ? 'بر اساس آخرین ثبت · امروز هنوز ثبت نکرده‌اید' : 'هنوز ثبتی ندارید')}</p>
          ${r.triggers.length ? `<ul class="reasons">${r.triggers.slice(0, 3).map((t) => `<li>${esc(t.text)}</li>`).join('')}</ul>` : ''}
        </div>
      </section>
      ${r.zone.key === 'red' ? `<a class="call115" href="tel:115">${icon('phone')} تماس فوری با اورژانس ۱۱۵</a>` : ''}
      </div>
      <div class="h-cta"><button class="btn primary lg block cta-main" data-go="entry">${icon('clip')} <span>${enteredToday ? 'ویرایش ثبت امروز' : 'ثبت علائم و وزن روزانه'}</span><small class="cta-sub">${enteredToday ? 'ثبت امروز انجام شده؛ در صورت تغییر علائم ویرایش کنید' : 'کمتر از ۱ دقیقه · هر روز صبح بعد از دستشویی و قبل از صبحانه'}</small></button></div>
      </div>

      <div class="vitals">
        <div class="vital"><div class="vh">وزن امروز<span class="vi" style="background:#dff4ee;color:#1f9d74">${icon('scale')}</span></div>
          <div class="vv">${last ? n(last.weight, 1) : '—'}</div><div class="vu">کیلوگرم</div>${HF.sparkline(hist.map((e) => e.weight), '#2bb38a', 120, 30)}</div>
        <div class="vital"><div class="vh">فشار خون<span class="vi" style="background:#fde6ea;color:#d9466a">${icon('drop')}</span></div>
          <div class="vv">${last ? n(last.sbp) + '/' + n(last.dbp) : '—'}</div><div class="vu">mmHg</div>${HF.sparkline(hist.map((e) => e.sbp), '#e06a86', 120, 30)}</div>
        <div class="vital"><div class="vh">ضربان قلب<span class="vi" style="background:#e3edfb;color:#2f72d6">${icon('pulse')}</span></div>
          <div class="vv">${last ? n(last.hr) : '—'}</div><div class="vu">ضربه در دقیقه</div>${HF.sparkline(hist.map((e) => e.hr), '#4a86e0', 120, 30)}</div>
        ${p.diabetic ? `<div class="vital vital-glu"><div class="vh">قند خون<span class="vi" style="background:#f8efe1;color:#b3762f">${icon('drop')}</span></div>
          <div class="vv">${last && last.glucose != null ? n(last.glucose) : '—'}</div><div class="vu">mg/dL</div>${HF.sparkline(hist.map((e) => e.glucose), '#c98a3a', 120, 30)}</div>` : ''}
      </div>
      <div class="h-row">

      <section class="card">
        <h3>${icon('pill')} برنامه دارویی امروز</h3>
        <div class="prog"><i style="width:${pct}%"></i></div>
        <div class="muted small" style="margin-bottom:.3rem">${n(taken.length)} از ${n(p.meds.length)} دارو مصرف شده</div>
        ${p.meds.map((m) => `<div class="med ${taken.includes(m.key) ? 'on' : ''}" data-med="${m.key}" role="checkbox" aria-checked="${taken.includes(m.key)}" tabindex="0">
            <span class="cb">${taken.includes(m.key) ? icon('check') : ''}</span>
            <span><span class="mn">${esc(m.name)} ${esc(m.dose)}</span><span class="md">${esc(m.time)} · ${esc(m.cls)}</span></span></div>`).join('')}
      </section>

      <section class="card">
        <h3>${icon('cap')} آموزش پیشنهادی هوشمند</h3>
        <p class="muted small" style="margin:-.3rem 0 .6rem">بر اساس وضعیت امروز شما انتخاب شده</p>
        ${HF.eduCard(edu)}
      </section>
      </div>
    </div>`;
  }

  // ---------- فرم ثبت روزانه (۳ مرحله) ----------
  let draft = null, step = 1;
  function startEntry() {
    const p = patient();
    const last = p.history[p.history.length - 1] || { weight: p.dryWeight, sbp: p.sbp, dbp: p.dbp, hr: p.hr, glucose: 120 };
    const todays = p.history.find((e) => e.date === TODAY);
    const src = todays || last;
    draft = { date: TODAY, weight: src.weight, sbp: src.sbp, dbp: src.dbp, hr: src.hr, glucose: p.diabetic ? (src.glucose || 120) : null,
      dyspnea: todays ? todays.dyspnea : 'none', edema: todays ? todays.edema : false, fatigue: todays ? todays.fatigue : false, cough: todays ? todays.cough : false,
      chestPain: todays ? todays.chestPain : false, syncope: todays ? todays.syncope : false, dizziness: todays ? todays.dizziness : false };
    step = 1; view = 'entry'; render();
  }
  function numField(key, label, sub, ic, color, bg, unit, stepv, dec) {
    return `<div class="field"><div class="fh"><span class="fi" style="background:${bg};color:${color}">${icon(ic)}</span><div><b>${label}</b><small>${sub}</small></div></div>
      <div class="num"><div class="box"><button data-inc="${key}" data-step="${stepv}" aria-label="افزایش">${icon('plus')}</button>
      <input inputmode="decimal" data-key="${key}" value="${dec ? (+draft[key]).toFixed(dec) : draft[key]}" aria-label="${label}">
      <button data-inc="${key}" data-step="-${stepv}" aria-label="کاهش">${icon('minus')}</button></div><span class="unit">${unit}</span></div></div>`;
  }
  function entry() {
    const p = patient();
    const titles = ['', 'علائم حیاتی', 'ارزیابی علائم بالینی', 'مرور و ثبت نهایی'];
    let body = '';
    if (step === 1) {
      body = numField('weight', 'وزن امروز', 'صبح، بعد از دستشویی و قبل از صبحانه', 'scale', '#1f9d74', '#dff4ee', 'کیلوگرم', 0.1, 1)
        + numField('sbp', 'فشار خون سیستولیک (عدد بالا)', 'در حالت نشسته پس از ۵ دقیقه استراحت', 'drop', '#d9466a', '#fde6ea', 'mmHg', 1)
        + numField('dbp', 'فشار خون دیاستولیک (عدد پایین)', '', 'drop', '#d9466a', '#fde6ea', 'mmHg', 1)
        + numField('hr', 'ضربان قلب', 'از دستگاه فشارسنج یا شمارش نبض', 'pulse', '#2f72d6', '#e3edfb', 'در دقیقه', 1)
        + (p.diabetic ? numField('glucose', 'قند خون', 'ناشتا یا ۲ ساعت پس از غذا', 'drop', '#b3762f', '#fbeedd', 'mg/dL', 5) : '');
    } else if (step === 2) {
      const d = draft.dyspnea;
      body = `<div class="field"><div class="fh"><span class="fi" style="background:#fde9ec;color:#e0798a">${icon('lungs')}</span><div><b>تنگی نفس</b><small>کدام حالت شما را بهتر توصیف می‌کند؟</small></div></div>
        <div class="opts">
          <button class="opt ${d === 'none' ? 'on' : ''}" data-dys="none">${icon('sit')}طبیعی</button>
          <button class="opt ${d === 'exertion' ? 'on' : ''}" data-dys="exertion">${icon('walk')}در فعالیت سبک</button>
          <button class="opt ${d === 'orthopnea' ? 'on' : ''}" data-dys="orthopnea">${icon('bed')}هنگام خواب / درازکشیده</button>
          <button class="opt danger ${d === 'rest' ? 'on' : ''}" data-dys="rest">${icon('rest')}در حال استراحت و نشسته</button>
        </div></div>
        <div class="field"><div class="fh"><span class="fi" style="background:#fdf0e4;color:#e0a07a">${icon('foot')}</span><div><b>تورم مچ یا ساق پا</b><small>اگر با فشار انگشت جای آن می‌ماند</small></div></div>
          <div class="yn"><button class="opt ${draft.edema ? 'on' : ''}" data-yn="edema" data-v="1">بله</button><button class="opt ${!draft.edema ? 'on' : ''}" data-yn="edema" data-v="0">خیر</button></div></div>
        <div class="field"><div class="fh"><span class="fi" style="background:#eef1f5;color:#6d8796">${icon('clip')}</span><div><b>سایر علائم امروز</b><small>هر کدام را دارید انتخاب کنید</small></div></div>
          <div class="opts">
            <button class="opt ${draft.fatigue ? 'on' : ''}" data-tg="fatigue">خستگی مفرط</button>
            <button class="opt ${draft.cough ? 'on' : ''}" data-tg="cough">سرفه شبانه</button>
            <button class="opt ${draft.dizziness ? 'on' : ''}" data-tg="dizziness">سرگیجه</button>
            <button class="opt danger ${draft.chestPain ? 'on' : ''}" data-tg="chestPain">درد یا فشار قفسه سینه</button>
            <button class="opt danger ${draft.syncope ? 'on' : ''}" data-tg="syncope" style="grid-column:1/-1">غش یا از حال رفتن</button>
          </div></div>`;
    } else {
      const row = (k, v) => `<div class="review-row"><span class="muted">${k}</span><b>${v}</b></div>`;
      const sy = ['fatigue', 'cough', 'dizziness', 'chestPain', 'syncope'].filter((k) => draft[k]).map((k) => ({ fatigue: 'خستگی مفرط', cough: 'سرفه شبانه', dizziness: 'سرگیجه', chestPain: 'درد قفسه سینه', syncope: 'غش' }[k]));
      body = `<div class="card">${row('وزن', n(draft.weight, 1) + ' کیلوگرم')}${row('فشار خون', n(draft.sbp) + '/' + n(draft.dbp))}${row('ضربان قلب', n(draft.hr))}${draft.glucose != null ? row('قند خون', n(draft.glucose)) : ''}
        ${row('تنگی نفس', HF.DYSPNEA[draft.dyspnea])}${row('ورم پا', draft.edema ? 'بله' : 'خیر')}${row('سایر علائم', sy.length ? sy.join('، ') : 'ندارد')}</div>
        <p class="muted small" style="text-align:center">با زدن دکمه زیر، اطلاعات شما بررسی و برای تیم درمان ارسال می‌شود.</p>`;
    }
    return `<div class="e-top"><button data-go="home" aria-label="بازگشت">${icon('back')}</button><h1>ثبت وضعیت روزانه</h1><button aria-hidden="true" tabindex="-1" style="visibility:hidden">${icon('heart')}</button></div>
      <div class="stepper">${[1, 2, 3].map((s, i) => `${i ? `<span class="bar ${step > s - 1 ? 'done' : ''}"></span>` : ''}<span class="st ${step > s ? 'done' : step === s ? 'cur' : ''}">${step > s ? icon('check') : n(s)}</span>`).join('')}</div>
      <div class="step-title">مرحله ${n(step)} از ۳: ${titles[step]}</div>
      <div class="p-wrap">${body}
        <div class="e-foot">${step > 1 ? `<button class="btn ghost" data-step-go="-1">قبلی</button>` : ''}
          ${step < 3 ? `<button class="btn primary block" data-step-go="1">مرحله بعد</button>` : `<button class="btn primary block lg" data-submit>${icon('chart')} تحلیل هوشمند وضعیت و ثبت نهایی</button>`}</div>
      </div>`;
  }

  function submit() {
    app.innerHTML = `<div class="analyzing"><div class="spin"></div><b>در حال تحلیل وضعیت شما…</b><p class="muted small">مقایسه با روند ۷ روز گذشته و پروتکل نارسایی قلبی</p></div>`;
    setTimeout(() => {
      const p = patient();
      const prev = p.history.find((e) => e.date === TODAY);
      const now = new Date();
      const entry = Object.assign({}, draft, { time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
        medsTaken: medLog(p).length === p.meds.length || (prev ? prev.medsTaken : true), source: 'patient' });
      ['weight', 'sbp', 'dbp', 'hr', 'glucose'].forEach((k) => { if (entry[k] != null) entry[k] = +entry[k]; });
      const updated = HF.upsertEntry(PID, entry);
      const r = HF.evaluate(updated);
      // اعلام به داشبورد پزشک (تب‌های باز دیگر)
      localStorage.setItem('hf-last-event', JSON.stringify({ id: PID, zone: r.zone.key, at: Date.now() }));
      view = 'result'; render(r);
    }, 1100);
  }

  function result(r) {
    const sk = { green: 'shield', yellow: 'warn', red: 'siren' }[r.zone.key];
    const edus = HF.educationFor(r).slice(0, 2);
    return `<div class="e-top"><button data-go="home" aria-label="بازگشت">${icon('back')}</button><h1>نتیجه ثبت امروز</h1><span style="width:40px"></span></div>
      <div class="p-wrap" style="padding-top:1rem">
        <section class="status ${r.zone.key}"><div class="s-ic">${icon(sk)}</div><div><h2>وضعیت: <b>${r.zone.label}</b></h2><p>${esc(r.advice)}</p></div></section>
        ${r.zone.key === 'red' ? `<a class="call115" href="tel:115">${icon('phone')} تماس فوری با اورژانس ۱۱۵</a><p class="small muted" style="text-align:center;margin-top:-.5rem">هشدار اولویت‌دار برای پرستار پیگیری شما ارسال شد.</p>` : ''}
        ${r.zone.key === 'yellow' ? `<a class="btn ghost block" href="tel:02100000000" style="margin-bottom:1rem">${icon('phone')} تماس با کلینیک نارسایی قلب</a>` : ''}
        ${r.triggers.length ? `<div class="card"><h3>${icon('clip')} علت این وضعیت</h3>${r.triggers.map((t) => `<div class="review-row"><span>${esc(t.text)}</span>${HF.zoneBadge(HF.ZONE[t.level])}</div>`).join('')}</div>` : ''}
        <div class="card"><h3>${icon('cap')} برای امروز بخوانید</h3>${edus.map((e) => HF.eduCard(e)).join('')}</div>
        <button class="btn primary block" data-go="home">بازگشت به خانه</button>
      </div>`;
  }

  // ---------- گزارش‌ها ----------
  function reports() {
    const p = patient();
    const h = p.history.slice(-14);
    const labels = h.map((e) => HF.faShort.format(HF.day(e.date)));
    let chart;
    if (reportTab === 'weight') chart = HF.trendChart({ labels, width: 420, height: 230, series: [{ name: 'وزن (کیلوگرم)', axis: 'left', color: '#2bb38a', values: h.map((e) => e.weight) }], thresholdLeft: +(p.dryWeight + 2).toFixed(1) });
    else if (reportTab === 'bp') chart = HF.trendChart({ labels, width: 420, height: 230, series: [{ name: 'سیستولیک', axis: 'left', color: '#d9466a', values: h.map((e) => e.sbp) }, { name: 'دیاستولیک', axis: 'left', color: '#f09bb0', values: h.map((e) => e.dbp) }] });
    else if (reportTab === 'hr') chart = HF.trendChart({ labels, width: 420, height: 230, series: [{ name: 'ضربان قلب', axis: 'left', color: '#2f72d6', values: h.map((e) => e.hr) }] });
    else chart = HF.trendChart({ labels, width: 420, height: 230, series: [{ name: 'قند خون', axis: 'left', color: '#b3762f', values: h.map((e) => e.glucose) }] });
    const adh = Math.round((100 * h.slice(-7).filter((e) => e.medsTaken).length) / Math.max(1, h.slice(-7).length));
    return `<header class="p-head"><h1>گزارش‌های من</h1><span class="logo">${icon('chart')}</span></header>
    <div class="p-wrap">
      <div class="tabs-mini">${[['weight', 'وزن'], ['bp', 'فشار خون'], ['hr', 'ضربان'], ...(p.diabetic ? [['glu', 'قند خون']] : [])].map(([k, l]) => `<button class="${reportTab === k ? 'on' : ''}" data-rtab="${k}">${l}</button>`).join('')}</div>
      <div class="rep-grid"><div class="card rep-chart">${chart}<p class="muted small" style="margin:.4rem 0 0">روند ۱۴ روز اخیر${reportTab === 'weight' ? ' · خط قرمز: ۲ کیلوگرم بالاتر از وزن خشک شما (' + n(p.dryWeight, 1) + ')' : ''}</p></div>
      <div class="rep-side"><div class="card"><h3>${icon('pill')} پایبندی دارویی ۷ روز اخیر</h3><div class="prog"><i style="width:${adh}%"></i></div><b>${n(adh)}٪</b></div>
      <div class="card"><h3>${icon('clip')} تاریخچه ثبت‌ها</h3>
        ${p.history.slice().reverse().slice(0, 10).map((e) => { const r = HF.evaluate(Object.assign({}, p, { history: p.history.filter((x) => x.date <= e.date) })); return `<div class="hist-row"><span>${HF.faDate.format(HF.day(e.date))}<br><small class="muted">${n(e.weight, 1)} kg · ${n(e.sbp)}/${n(e.dbp)}</small></span>${HF.zoneBadge(r.zone)}</div>`; }).join('')}
      </div></div></div>
    </div>`;
  }

  // ---------- کتابخانه آموزش ----------
  function library() {
    const r = HF.evaluate(patient());
    const rec = HF.educationFor(r).slice(0, 2).map((e) => e.id);
    return `<header class="p-head"><h1>کتابخانه آموزش</h1><span class="logo">${icon('book')}</span></header>
    <div class="p-wrap">
      <div class="card"><h3>${icon('cap')} مخصوص امروز شما</h3>${HF.EDUCATION.filter((e) => rec.includes(e.id)).map((e) => HF.eduCard(e)).join('')}</div>
      <h3 style="margin:.4rem .2rem .6rem">همه آموزش‌ها</h3>
      <div class="edu-grid">${HF.EDUCATION.filter((e) => !rec.includes(e.id)).map((e) => HF.eduCard(e)).join('')}</div>
    </div>`;
  }

  // ---------- پیام به تیم درمان ----------
  function chat() {
    const msgs = HF.messages(PID);
    const ft = (iso) => HF.faTime.format(new Date(iso));
    return `<header class="p-head"><h1>پیام به تیم درمان</h1><span class="logo">${icon('chat')}</span></header>
    <div class="p-wrap"><div class="card"><div class="chat" id="chat">
      ${msgs.map((m) => `<div class="bubble ${m.from === 'me' ? 'me' : 'team'}">${esc(m.text)}<time>${m.from === 'me' ? 'شما' : 'پرستار پیگیری'} · ${ft(m.at)}</time></div>`).join('')}
    </div>
    <form class="chat-in" id="chatf"><input id="chatt" placeholder="پیام خود را بنویسید…" autocomplete="off"><button class="btn primary" aria-label="ارسال">${icon('send')}</button></form></div>
    <a class="btn ghost block" href="tel:115" style="color:var(--red)">${icon('phone')} در شرایط اورژانسی فقط با ۱۱۵ تماس بگیرید</a></div>`;
  }

  // ---------- تنظیمات ----------
  function settings() {
    const p = patient();
    const big = document.body.classList.contains('big-text');
    return `<header class="p-head"><h1>تنظیمات و پرونده</h1><span class="logo">${icon('gear')}</span></header>
    <div class="p-wrap">
      <div class="card" style="display:flex;gap:.9rem;align-items:center">${HF.avatar(p, 56)}<div><b>${esc(p.name)}</b><div class="muted small">شماره پرونده ${HF.fa(p.fileNo)} · ${n(p.age)} سال</div></div></div>
      <div class="card">
        <div class="set-row" style="border:0"><span>متن درشت‌تر</span><button class="switch ${big ? 'on' : ''}" data-big></button></div>
        <div class="set-row"><span>یادآور ثبت روزانه (۸ صبح)</span><button class="switch on" data-sw></button></div>
        <div class="set-row"><span>یادآور داروها</span><button class="switch on" data-sw></button></div>
      </div>
      <div class="card"><h3>${icon('heart')} اطلاعات بالینی</h3>
        <div class="review-row"><span class="muted">تشخیص</span><b style="font-size:.85rem;max-width:60%;text-align:left">${esc(p.diagnosis)}</b></div>
        <div class="review-row"><span class="muted">کسر جهشی (EF)</span><b>${n(p.ef)}٪</b></div>
        <div class="review-row"><span class="muted">وزن خشک هدف</span><b>${n(p.dryWeight, 1)} کیلوگرم</b></div>
        <div class="review-row"><span class="muted">تاریخ ترخیص</span><b>${HF.faDate.format(HF.day(p.dischargeDate))}</b></div>
      </div>
      <div class="card"><h3>${icon('users')} نمایش به‌عنوان بیمار دیگر (دمو)</h3>
        <select id="sw" class="btn ghost block" style="text-align:right">${HF.load().patients.map((x) => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
    </div>`;
  }

  function nav() {
    const items = [['home', 'home', 'خانه'], ['reports', 'chart', 'گزارش‌ها'], ['library', 'book', 'آموزش'], ['chat', 'chat', 'پیام'], ['settings', 'gear', 'تنظیمات']];
    return `<nav class="bnav"><div class="bnav-brand">${icon('heart')}<b>پایش قلب</b><small>پنل بیمار</small></div>${items.map(([k, ic, l]) => `<button class="${view === k ? 'on' : ''}" data-go="${k}">${icon(ic)}${l}</button>`).join('')}</nav>`;
  }

  function render(arg) {
    let html;
    if (view === 'entry') html = entry();
    else if (view === 'result') html = result(arg);
    else html = ({ home, reports, library, chat, settings }[view] || home)() + nav();
    app.innerHTML = html;
    document.body.dataset.view = view;
    app.scrollTop = 0;
    if (view === 'chat') { const c = document.getElementById('chat'); c.lastElementChild && c.lastElementChild.scrollIntoView(); }
  }

  // ---------- رویدادها ----------
  app.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-med], [data-edu]');
    if (!t) return;
    if (t.dataset.go) { if (t.dataset.go === 'entry') return startEntry(); view = t.dataset.go; return render(); }
    if (t.dataset.med) return toggleMed(t.dataset.med);
    if (t.dataset.edu) return HF.openEdu(t.dataset.edu);
    if (t.dataset.inc) { syncInputs(); const k = t.dataset.inc; const s = +t.dataset.step; draft[k] = +(+draft[k] + s).toFixed(k === 'weight' ? 1 : 0); return render(); }
    if (t.dataset.stepGo) { syncInputs(); step = Math.min(3, Math.max(1, step + +t.dataset.stepGo)); return render(); }
    if (t.dataset.dys) { draft.dyspnea = t.dataset.dys; return render(); }
    if (t.dataset.yn) { draft[t.dataset.yn] = t.dataset.v === '1'; return render(); }
    if (t.dataset.tg) { draft[t.dataset.tg] = !draft[t.dataset.tg]; return render(); }
    if (t.hasAttribute('data-submit')) return submit();
    if (t.dataset.rtab) { reportTab = t.dataset.rtab; return render(); }
    if (t.hasAttribute('data-big')) { document.body.classList.toggle('big-text'); localStorage.setItem('hf-bigtext', document.body.classList.contains('big-text') ? '1' : '0'); return render(); }
    if (t.hasAttribute('data-sw')) { t.classList.toggle('on'); }
  });
  app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.med) { e.preventDefault(); toggleMed(e.target.dataset.med); } });
  app.addEventListener('change', (e) => { if (e.target.id === 'sw') location.search = '?id=' + e.target.value; });
  app.addEventListener('submit', (e) => {
    if (e.target.id !== 'chatf') return;
    e.preventDefault();
    const v = document.getElementById('chatt').value.trim(); if (!v) return;
    HF.addMessage(PID, { from: 'me', text: v, at: new Date().toISOString() });
    render();
    setTimeout(() => { HF.addMessage(PID, { from: 'team', text: 'پیام شما دریافت شد. پرستار پیگیری در ساعات کاری (۸ تا ۱۶) پاسخ می‌دهد. در شرایط اورژانسی با ۱۱۵ تماس بگیرید.', at: new Date().toISOString() }); if (view === 'chat') render(); }, 1500);
  });
  function syncInputs() {
    app.querySelectorAll('input[data-key]').forEach((i) => {
      const raw = i.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,]/g, '.');
      const v = parseFloat(raw); if (!isNaN(v)) draft[i.dataset.key] = v;
    });
  }
  window.addEventListener('storage', (e) => { if (e.key === HF.STORE_KEY && view !== 'entry') render(); });

  render();
})();
