/* داشبورد پزشک / پرستار پیگیری */
(function () {
  'use strict';
  const HF = window.HF, icon = HF.icon, esc = HF.esc, n = HF.faNum;
  const main = document.getElementById('main'), drawer = document.getElementById('drawer');
  const state = { view: 'dashboard', zone: 'all', q: '', page: 1, per: 8, sel: null, dtab: 'vitals', sort: 'time' };

  // ---------- هدر ----------
  document.getElementById('ctitle').innerHTML = icon('heart') + '<span>سامانه هوشمند پایش و پشتیبان تصمیم نارسایی قلبی</span>';
  function tick() {
    const d = new Date();
    document.getElementById('clock').innerHTML = HF.faLong.format(d) + '<br>' + d.toLocaleTimeString('fa-IR', { hour12: false });
  }
  tick(); setInterval(tick, 1000);

  const SIDE = [['dashboard', 'home', 'داشبورد'], ['patients', 'users', 'بیماران'], ['reports', 'report', 'گزارش‌ها'], ['settings', 'gear', 'پروتکل‌ها'], ['help', 'help', 'راهنما']];
  function side() {
    document.getElementById('side').innerHTML = SIDE.map(([k, ic, l]) => `<button class="${state.view === k ? 'on' : ''}" data-view="${k}">${icon(ic)}${l}</button>`).join('')
      + `<span class="sep"></span><a href="patient.html" target="_blank">${icon('heart')}پنل بیمار</a>`;
  }

  function evaluated() {
    const data = HF.load(), rules = HF.loadRules();
    // مرتب‌سازی: اول منطقه (قرمز ← زرد ← سبز)، سپس داخل هر منطقه جدیدترین ثبت اول (یا امتیاز ریسک)
    const ts = (x) => (x.r.last ? x.r.last.date + ' ' + (x.r.last.time || '00:00') : '');
    const byTime = (a, b) => (ts(b) > ts(a) ? 1 : ts(b) < ts(a) ? -1 : 0);
    return data.patients.map((p) => ({ p, r: HF.evaluate(p, rules) })).sort((a, b) => b.r.zone.rank - a.r.zone.rank
      || (state.sort === 'risk' ? b.r.score - a.r.score || byTime(a, b) : byTime(a, b) || b.r.score - a.r.score));
  }

  function bell(list) {
    const reds = list.filter((x) => x.r.zone.key === 'red');
    const b = document.getElementById('bell');
    b.innerHTML = icon('bell') + (reds.length ? `<span>${n(reds.length)}</span>` : '');
    b.onclick = () => {
      const m = HF.modal(`<h3>آلارم‌های وضعیت قرمز</h3><p class="lead">بیمارانی که نیاز به اقدام فوری دارند</p>
        ${reds.map((x) => `<div class="review-row" style="cursor:pointer" data-open="${x.p.id}"><span><b>${esc(x.p.name)}</b><br><small class="muted">${esc(x.r.triggers.filter((t) => t.level === 'red').map((t) => t.text).join('، '))}</small></span>${HF.zoneBadge(x.r.zone)}</div>`).join('') || '<p>آلارم فعالی نیست.</p>'}`);
      m.el.addEventListener('click', (e) => { const o = e.target.closest('[data-open]'); if (o) { m.close(); openPatient(o.dataset.open); } });
    };
  }

  // ---------- داشبورد ----------
  function kpis(list) {
    const c = { all: list.length, red: 0, yellow: 0, green: 0 };
    list.forEach((x) => c[x.r.zone.key]++);
    // روند ۱۴ روزه تعداد هر منطقه (محاسبه واقعی روی تاریخچه)
    const days = [...Array(14)].map((_, i) => HF.dayKey(HF.addDays(new Date(), i - 13)));
    const trend = { all: [], red: [], yellow: [], green: [] };
    const rules = HF.loadRules();
    days.forEach((d) => {
      const t = { red: 0, yellow: 0, green: 0 };
      list.forEach(({ p }) => { const h = p.history.filter((e) => e.date <= d); if (!h.length) return; const z = HF.evaluate(Object.assign({}, p, { history: h }), rules).zone.key; t[z]++; });
      trend.red.push(t.red); trend.yellow.push(t.yellow); trend.green.push(t.green); trend.all.push(list.length);
    });
    const card = (k, title, ic, color) => `<button class="kpi ${k} ${state.zone === k ? 'sel' : ''}" data-zone="${k}"><div><b>${title}</b><div class="kv">${n(c[k])}</div></div><span class="kic">${icon(ic)}</span><div class="ksp">${HF.sparkline(trend[k], color, 240, 34)}</div></button>`;
    return `<section class="kpis">${card('all', 'بیماران تحت پایش', 'users', '#5b8fd6')}${card('red', 'وضعیت بحرانی (قرمز)', 'siren', '#dc3b3b')}${card('yellow', 'نیازمند پیگیری (زرد)', 'warn', '#d9a21b')}${card('green', 'پایدار (سبز)', 'shield', '#1f9d55')}</section>`;
  }

  function table(list, withKpi) {
    let rows = list;
    if (state.zone !== 'all') rows = rows.filter((x) => x.r.zone.key === state.zone);
    if (state.q) { const q = state.q.trim(); rows = rows.filter((x) => x.p.name.includes(q) || x.p.fileNo.includes(q.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))); }
    const pages = Math.max(1, Math.ceil(rows.length / state.per));
    state.page = Math.min(state.page, pages);
    const slice = rows.slice((state.page - 1) * state.per, state.page * state.per);
    const zc = { green: '#1f9d55', yellow: '#d9a21b', red: '#dc3b3b' };
    return `${withKpi ? kpis(list) : ''}
    <section class="panel">
      <div class="toolbar">
        <span class="ib" style="border:0;padding:0">${icon('filter')}</span>
        <select id="zsel"><option value="all">همه وضعیت‌ها</option><option value="red" ${state.zone === 'red' ? 'selected' : ''}>قرمز</option><option value="yellow" ${state.zone === 'yellow' ? 'selected' : ''}>زرد</option><option value="green" ${state.zone === 'green' ? 'selected' : ''}>سبز</option></select>
        <label class="srch">${icon('search')}<input id="q" value="${esc(state.q)}" placeholder="جستجو بر اساس نام یا شماره پرونده…"></label>
        <span class="sp"></span>
        <label class="muted small" style="display:flex;align-items:center;gap:.4rem">مرتب‌سازی داخل هر وضعیت:<select id="ssel"><option value="time" ${state.sort === 'time' ? 'selected' : ''}>جدیدترین ثبت اول</option><option value="risk" ${state.sort === 'risk' ? 'selected' : ''}>بیشترین امتیاز ریسک</option></select></label>
        <button class="ib" id="refresh">${icon('refresh')} به‌روزرسانی</button>
      </div>
      <table class="tri">
        <thead><tr><th>وضعیت خطر</th><th>نام بیمار</th><th>علامت محرک</th><th>روند ۱۴ روزه وزن</th><th>آخرین وزن<br><small>(کیلوگرم)</small></th><th>آخرین فشار خون</th><th>تاریخ آخرین ثبت</th><th>شماره پرونده</th><th>عملیات</th></tr></thead>
        <tbody>${slice.map(({ p, r }) => {
          const last = r.last;
          const trig = r.triggers.length ? r.triggers.slice().sort((a, b) => (a.level === 'red' ? -1 : 1) - (b.level === 'red' ? -1 : 1)).slice(0, 2).map((t) => esc(t.text)).join('<br>') : '<span class="muted">—</span>';
          return `<tr class="row-${r.zone.key} ${state.sel === p.id ? 'sel' : ''}" data-open="${p.id}">
            <td>${HF.zoneBadge(r.zone)}</td>
            <td class="name">${esc(p.name)}<small>${n(p.age)} ساله · روز ${n(r.sinceDischarge)} پس از ترخیص${p.actions.length ? ' · <span style="color:var(--blue)">پیگیری شد</span>' : ''}</small></td>
            <td class="trig">${trig}</td>
            <td class="spk">${HF.sparkline(p.history.slice(-14).map((e) => e.weight), zc[r.zone.key], 110, 30)}</td>
            <td><b>${last ? n(last.weight, 1) : '—'}</b></td>
            <td>${last ? n(last.sbp) + '/' + n(last.dbp) : '—'}</td>
            <td>${last ? HF.faDate.format(HF.day(last.date)) + '<br><small class="muted">' + HF.fa(last.time) + '</small>' : '—'}</td>
            <td>${HF.fa(p.fileNo)}</td>
            <td><button class="act-btn" data-open="${p.id}">مشاهده پرونده و اقدام ›</button></td></tr>`;
        }).join('') || `<tr><td colspan="9" class="muted" style="padding:2rem">بیماری با این فیلتر پیدا نشد.</td></tr>`}</tbody>
      </table>
      <div class="pager">
        <span>نمایش <select id="per">${[8, 12, 24].map((v) => `<option ${state.per === v ? 'selected' : ''} value="${v}">${n(v)}</option>`).join('')}</select> مورد در صفحه · ${n(rows.length)} بیمار</span>
        <span>صفحه ${n(state.page)} از ${n(pages)}</span>
        <div class="pg">${[...Array(pages)].map((_, i) => `<button class="${state.page === i + 1 ? 'on' : ''}" data-page="${i + 1}">${n(i + 1)}</button>`).join('')}</div>
      </div>
    </section>`;
  }

  // ---------- پنل کشویی بیمار ----------
  function drawerHtml(id) {
    const data = HF.load(); const p = HF.getPatient(data, id); const r = HF.evaluate(p);
    const h = p.history.slice(-14);
    const labels = h.map((e) => HF.faShort.format(HF.day(e.date)));
    const zc = { green: 'var(--green)', yellow: 'var(--yellow)', red: 'var(--red)' };
    let body = '';
    if (state.dtab === 'vitals') {
      body = `<div class="box"><h4>روند ۱۴ روزه وزن و فشار خون</h4>
        ${HF.trendChart({ labels, width: 430, height: 220, thresholdLeft: +(p.dryWeight + 2).toFixed(1), series: [
          { name: 'وزن (kg)', axis: 'left', color: '#3b7fe0', values: h.map((e) => e.weight) },
          { name: 'فشار سیستولیک (mmHg)', axis: 'right', color: '#f0913a', values: h.map((e) => e.sbp), marker: 'square' }] })}</div>
        ${cdssBox(r)}
        <h4 style="margin:.6rem 0 .5rem;color:var(--navy2)">اقدامات سریع</h4>
        <div class="qa">
          <button style="background:#6b4fc4" data-qa="lab">${icon('lab')}درخواست آزمایش</button>
          <button style="background:#2b7fc9" data-qa="visit">${icon('cal')}زمان‌بندی ویزیت</button>
          <button style="background:#1a9c84" data-qa="sms">${icon('sms')}ارسال پیامک</button>
          <button style="background:#8e6bb8" data-qa="rx">${icon('rx')}تجویز / تغییر دارو</button>
        </div>`;
    } else if (state.dtab === 'clinical') {
      const last = r.last || {};
      body = `<div class="box"><h4>اطلاعات بالینی</h4><div class="kv-grid">
          <span>تشخیص</span><b>${esc(p.diagnosis)}</b><span>کسر جهشی (EF)</span><b>${n(p.ef)}٪</b>
          <span>کلاس عملکردی</span><b>NYHA ${p.nyha}</b><span>بیماری‌های همراه</span><b>${esc(p.comorbid.join('، ') || 'ندارد')}</b>
          <span>تاریخ ترخیص</span><b>${HF.faDate.format(HF.day(p.dischargeDate))}</b><span>وزن خشک هدف</span><b>${n(p.dryWeight, 1)} kg</b>
          <span>تلفن</span><b style="direction:ltr;text-align:right">${p.phone}</b><span>شماره پرونده</span><b>${HF.fa(p.fileNo)}</b></div></div>
        <div class="box"><h4>آخرین ثبت بیمار</h4><div class="kv-grid">
          <span>وزن</span><b>${n(last.weight, 1)} kg</b><span>فشار / ضربان</span><b>${n(last.sbp)}/${n(last.dbp)} · ${n(last.hr)}</b>
          ${last.glucose != null ? `<span>قند خون</span><b>${n(last.glucose)} mg/dL</b>` : ''}
          <span>تنگی نفس</span><b>${HF.DYSPNEA[last.dyspnea] || '—'}</b><span>ادم</span><b>${last.edema ? 'دارد' : 'ندارد'}</b>
          <span>داروهای امروز</span><b>${last.medsTaken ? 'مصرف شد' : 'ناقص'}</b></div></div>
        <div class="box"><h4>داروهای زمان ترخیص (GDMT)</h4>${p.meds.map((m) => `<div class="review-row"><span>${esc(m.name)} <small class="muted">${esc(m.cls)}</small></span><b>${esc(m.dose)} · ${esc(m.time)}</b></div>`).join('')}</div>`;
    } else {
      body = `${cdssBox(r, true)}
        <div class="box"><h4>یادداشت تریاژ و شرح پیگیری</h4>
          <textarea class="note-in" id="note" placeholder="مثلاً: تماس تلفنی انجام شد؛ بیمار ۲ بالش برای خواب نیاز دارد…"></textarea>
          <button class="btn primary" style="margin-top:.5rem;padding:.5rem 1rem" id="saveNote">ثبت یادداشت</button>
          <ul class="log">${p.notes.map((x) => `<li><time>${HF.faDate.format(new Date(x.at))} · ${HF.faTime.format(new Date(x.at))} · ${esc(x.by)}</time>${esc(x.text)}</li>`).join('')}</ul></div>
        <div class="box"><h4>اقدامات ثبت‌شده</h4><ul class="log">${p.actions.map((x) => `<li><time>${HF.faDate.format(new Date(x.at))} · ${HF.faTime.format(new Date(x.at))}</time>${esc(x.text)}</li>`).join('') || '<li class="muted">هنوز اقدامی ثبت نشده</li>'}</ul></div>`;
    }
    return `<div class="dr-head"><h3>مشخصات بیمار</h3><button id="dclose" aria-label="بستن">${icon('close')}</button></div>
      <div class="dr-body">
        <div class="pt-card">${HF.avatar(p, 64)}<div style="flex:1"><h2>${esc(p.name)}</h2><p>شماره پرونده: ${HF.fa(p.fileNo)}</p><p>سن: ${n(p.age)} سال | جنسیت: ${p.sex === 'm' ? 'مرد' : 'زن'} | روز ${n(r.sinceDischarge)} پس از ترخیص</p></div>
          <span class="zbadge z-${r.zone.key}" style="align-self:flex-start">وضعیت: ${r.zone.key === 'red' ? 'پرخطر' : r.zone.key === 'yellow' ? 'نیازمند پیگیری' : 'پایدار'}</span></div>
        <div class="dtabs">${[['vitals', 'روند علائم حیاتی'], ['clinical', 'اطلاعات بالینی'], ['recs', 'توصیه‌ها و پیگیری']].map(([k, l]) => `<button class="${state.dtab === k ? 'on' : ''}" data-dtab="${k}">${l}</button>`).join('')}</div>
        ${body}
        <a class="btn ghost block" style="margin-top:.8rem" href="patient.html?id=${p.id}" target="_blank">مشاهده از دید بیمار</a>
      </div>`;
  }

  function cdssBox(r, full) {
    const hd = { red: 'پیشنهاد موتور تصمیم‌گیری بالینی (CDSS) · اقدام فوری', yellow: 'پیشنهاد موتور تصمیم‌گیری بالینی (CDSS) · پیگیری', green: 'پیشنهاد موتور تصمیم‌گیری بالینی (CDSS)' }[r.zone.key];
    const dot = { red: '#dc3b3b', yellow: '#d9a21b' };
    return `<div class="cdss ${r.zone.key}"><h4>${icon(r.zone.key === 'green' ? 'shield' : 'warn')}${hd}</h4>
      ${r.triggers.length ? `<ul class="trg-list">${r.triggers.map((t) => `<li><i style="background:${dot[t.level]}"></i>${esc(t.text)}</li>`).join('')}</ul>` : ''}
      <ul>${(full ? r.recs : r.recs.slice(0, 2)).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${full ? '<p class="muted small" style="margin:.4rem 0 0">پیشنهادها بر پایه گایدلاین‌های ESC 2021/2023 و ACC/AHA/HFSA 2022 تنظیم شده‌اند و جایگزین قضاوت بالینی نیستند.</p>' : ''}</div>`;
  }

  function openPatient(id) { state.sel = id; state.dtab = 'vitals'; drawer.innerHTML = drawerHtml(id); drawer.classList.add('open'); render(true); }
  function refreshDrawer() { if (state.sel && drawer.classList.contains('open')) drawer.innerHTML = drawerHtml(state.sel); }

  // ---------- اقدامات سریع ----------
  function quick(kind) {
    const p = HF.getPatient(HF.load(), state.sel); const r = HF.evaluate(p);
    const forms = {
      lab: ['درخواست آزمایش', `<div class="form-row"><label>آزمایش‌ها</label>${['کراتینین و eGFR', 'سدیم و پتاسیم', 'NT-proBNP', 'CBC', 'قند ناشتا و HbA1c', 'TSH'].map((t, i) => `<label style="font-weight:500"><input type="checkbox" ${i < 3 ? 'checked' : ''} value="${t}"> ${t}</label>`).join('')}</div><div class="form-row"><label>فوریت</label><select><option>طی ۴۸ ساعت</option><option>امروز</option><option>تا ویزیت بعدی</option></select></div>`],
      visit: ['زمان‌بندی ویزیت', `<div class="form-row"><label>نوع ویزیت</label><select><option>ویزیت حضوری کلینیک نارسایی قلب</option><option>تماس تلفنی پرستار</option><option>تله‌ویزیت تصویری</option></select></div><div class="form-row"><label>زمان</label><select>${[0, 1, 2, 3, 7].map((d) => `<option>${HF.faLong.format(HF.addDays(new Date(), d))}</option>`).join('')}</select></div>`],
      sms: ['ارسال پیامک به بیمار', `<div class="form-row"><label>متن پیامک (${esc(p.phone)})</label><textarea rows="5">${esc(r.zone.key === 'red' ? `${p.name} عزیز، بر اساس علائم ثبت‌شده لطفاً فوراً با اورژانس ۱۱۵ تماس بگیرید یا به نزدیک‌ترین اورژانس مراجعه کنید. بیمارستان قلب تهران` : r.zone.key === 'yellow' ? `${p.name} عزیز، علائم امروز شما نیاز به بررسی دارد. لطفاً مصرف نمک و مایعات را محدود کنید؛ پرستار پیگیری امروز با شما تماس می‌گیرد. بیمارستان قلب تهران` : `${p.name} عزیز، وضعیت شما پایدار است. ثبت روزانه وزن و مصرف داروها را ادامه دهید. بیمارستان قلب تهران`)}</textarea></div>`],
      rx: ['تجویز / تغییر دارو', `<div class="form-row"><label>دارو</label><select>${p.meds.map((m) => `<option>${esc(m.name)} — ${esc(m.dose)}</option>`).join('')}</select></div><div class="form-row"><label>دستور</label><select><option>افزایش موقت دوز به مدت ۳ روز</option><option>کاهش دوز</option><option>توقف موقت</option><option>ادامه بدون تغییر</option></select></div><div class="form-row"><label>توضیح برای بیمار</label><textarea rows="2">مثلاً: فوروزماید ۴۰ میلی‌گرم صبح و ۴۰ میلی‌گرم ظهر تا ۳ روز</textarea></div>`]
    };
    const [title, html] = forms[kind];
    const m = HF.modal(`<h3>${title}</h3><p class="lead">${esc(p.name)} · پرونده ${HF.fa(p.fileNo)}</p>${html}<button class="btn primary block" id="qaok">ثبت</button>`);
    m.el.querySelector('#qaok').onclick = () => {
      const f = m.el.querySelector('.modal');
      const parts = [...f.querySelectorAll('select')].map((s) => s.value);
      const checks = [...f.querySelectorAll('input[type=checkbox]:checked')].map((c) => c.value);
      const text = { lab: `درخواست آزمایش: ${checks.join('، ')} (${parts[0]})`, visit: `${parts[0]} — ${parts[1]}`, sms: 'پیامک برای بیمار ارسال شد', rx: `دستور دارویی: ${parts[0]} · ${parts[1]}` }[kind];
      HF.addAction(p.id, { text, at: new Date().toISOString() });
      if (kind === 'sms') HF.addMessage(p.id, { from: 'team', text: f.querySelector('textarea').value, at: new Date().toISOString() });
      m.close(); HF.toast('ثبت شد: ' + title, 'ok'); refreshDrawer(); render(true);
    };
  }

  // ---------- گزارش‌ها ----------
  function reports(list) {
    const c = { red: 0, yellow: 0, green: 0 }; list.forEach((x) => c[x.r.zone.key]++);
    const LBL = { W: 'افزایش وزن', DYS: 'تنگی نفس (هر نوع)', EDEMA: 'ورم مچ یا ساق پا', CHEST: 'درد قفسه سینه', SYNCOPE: 'سنکوپ', BP: 'فشار خون خارج از محدوده', HR: 'ضربان خارج از محدوده', GLU: 'قند خون خارج از محدوده', DIZZY: 'سرگیجه', FATIGUE: 'خستگی مفرط', COUGH: 'سرفه شبانه', MISSING: 'عدم ثبت روزانه', ADHERENCE: 'پایبندی دارویی پایین', NO: 'بدون داده' };
    const trig = {}; list.forEach((x) => { const seen = new Set(); x.r.triggers.forEach((t) => { const k = t.code.split('_')[0]; if (seen.has(k)) return; seen.add(k); trig[k] = trig[k] || { n: 0, text: LBL[k] || t.text }; trig[k].n++; }); });
    const tr = Object.values(trig).sort((a, b) => b.n - a.n).slice(0, 8);
    const max = Math.max(1, ...tr.map((t) => t.n));
    const adh = Math.round(list.reduce((s, x) => { const h = x.p.history.slice(-7); return s + (h.length ? h.filter((e) => e.medsTaken).length / h.length : 1); }, 0) / list.length * 100);
    const entryRate = Math.round(100 * list.filter((x) => x.r.last && HF.daysBetween(x.r.last.date, HF.dayKey(new Date())) <= 1).length / list.length);
    const early = list.filter((x) => x.r.sinceDischarge <= 30).length;
    const tot = list.length;
    return `<div class="page-h"><h2>گزارش‌های جمعیتی</h2><span class="muted">بر اساس ${n(tot)} بیمار فعال</span></div>
      <div class="kpis">
        <div class="kpi all"><div><b>پایبندی دارویی میانگین (۷ روز)</b><div class="kv">${n(adh)}٪</div></div></div>
        <div class="kpi green"><div><b>نرخ ثبت روزانه</b><div class="kv">${n(entryRate)}٪</div></div></div>
        <div class="kpi yellow"><div><b>در ۳۰ روز اول پس از ترخیص</b><div class="kv">${n(early)}</div></div></div>
        <div class="kpi red"><div><b>نیازمند اقدام امروز</b><div class="kv">${n(c.red + c.yellow)}</div></div></div>
      </div>
      <div class="rep-grid">
        <div class="panel" style="padding:1rem"><h3 style="margin-top:0">توزیع وضعیت بیماران</h3>
          <div class="bars">${[['red', 'قرمز', '#dc3b3b'], ['yellow', 'زرد', '#d9a21b'], ['green', 'سبز', '#1f9d55']].map(([k, l, col]) => `<div class="b"><span>${l}</span><div><i style="width:${(100 * c[k]) / tot}%;background:${col}"></i></div><b>${n(c[k])}</b></div>`).join('')}</div></div>
        <div class="panel" style="padding:1rem"><h3 style="margin-top:0">شایع‌ترین علائم محرک</h3>
          <div class="bars">${tr.map((t) => `<div class="b"><span>${esc(t.text)}</span><div><i style="width:${(100 * t.n) / max}%;background:#145a7a"></i></div><b>${n(t.n)}</b></div>`).join('')}</div></div>
      </div>`;
  }

  // ---------- تنظیمات پروتکل ----------
  function settings() {
    const r = HF.loadRules();
    const f = (k, l, unit) => `<label>${l}<span><input type="number" step="0.1" data-rule="${k}" value="${r[k]}"> <small class="muted">${unit}</small></span></label>`;
    return `<div class="page-h"><h2>پروتکل و آستانه‌های موتور تریاژ</h2><div style="display:flex;gap:.5rem"><button class="btn ghost" id="rdef">بازگشت به پیش‌فرض</button><button class="btn primary" id="rsave">ذخیره و اعمال</button></div></div>
      <p class="muted">تغییر آستانه‌ها بلافاصله روی تریاژ همه بیماران اعمال می‌شود. مقادیر پیش‌فرض بر اساس ابزارهای منطقه‌بندی (Zone Tool) و گایدلاین‌های نارسایی قلبی تنظیم شده‌اند.</p>
      <div class="rules-grid">
        <div class="box" style="background:#fff"><h4>وزن</h4>${f('wDayYellow', 'زرد: افزایش در ۲۴ ساعت ≥', 'kg')}${f('wWeekYellow', 'زرد: افزایش در ۷ روز ≥', 'kg')}${f('wRed', 'قرمز: افزایش در ۳ روز ≥', 'kg')}</div>
        <div class="box" style="background:#fff"><h4>فشار خون سیستولیک / دیاستولیک</h4>${f('sbpLowYellow', 'زرد: سیستولیک کمتر از', 'mmHg')}${f('sbpLowRed', 'قرمز: سیستولیک کمتر از', 'mmHg')}${f('sbpHighYellow', 'زرد: سیستولیک ≥', 'mmHg')}${f('sbpHighRed', 'قرمز: سیستولیک ≥', 'mmHg')}${f('dbpHighRed', 'قرمز: دیاستولیک ≥', 'mmHg')}</div>
        <div class="box" style="background:#fff"><h4>ضربان قلب</h4>${f('hrLowYellow', 'زرد: کمتر از', 'bpm')}${f('hrLowRed', 'قرمز: کمتر از', 'bpm')}${f('hrHighYellow', 'زرد: بیشتر از', 'bpm')}${f('hrHighRed', 'قرمز: ≥', 'bpm')}</div>
        <div class="box" style="background:#fff"><h4>قند خون (بیماران دیابتی)</h4>${f('gluLowYellow', 'زرد: کمتر از', 'mg/dL')}${f('gluLowRed', 'قرمز: کمتر از', 'mg/dL')}${f('gluHighYellow', 'زرد: بیشتر از', 'mg/dL')}${f('gluHighRed', 'قرمز: بیشتر از', 'mg/dL')}</div>
        <div class="box" style="background:#fff"><h4>پایبندی و ثبت</h4>${f('missingDays', 'زرد: روزهای بدون ثبت ≥', 'روز')}${f('adherenceMin', 'زرد: پایبندی ۷ روزه کمتر از', '٪')}</div>
        <div class="box" style="background:#fff"><h4>علائم (ثابت)</h4><ul class="small" style="margin:0;padding-inline-start:1rem">
          <li><b style="color:var(--red)">قرمز:</b> تنگی نفس در استراحت، درد قفسه سینه، سنکوپ</li>
          <li><b style="color:var(--yellow)">زرد:</b> ارتوپنه، تنگی نفس فعالیتی، ادم اندام تحتانی، خستگی مفرط، سرفه شبانه، سرگیجه</li></ul></div>
      </div>`;
  }

  function help() {
    return `<div class="page-h"><h2>راهنمای سامانه</h2></div>
      <div class="rep-grid">
        <div class="panel" style="padding:1.2rem"><h3 style="margin-top:0">منطق سه‌رنگ (Stoplight)</h3>
          <p>${HF.zoneBadge(HF.ZONE.green)} علائم در محدوده هدف → فیدبک تشویقی به بیمار و ادامه رژیم دارویی و غذایی.</p>
          <p>${HF.zoneBadge(HF.ZONE.yellow)} افزایش وزن خفیف، تنگی نفس مختصر، ادم → هشدار به بیمار برای محدودیت نمک و مایعات، تماس با کلینیک؛ تغییر دوز فقط با دستور پزشک.</p>
          <p>${HF.zoneBadge(HF.ZONE.red)} تنگی نفس شدید، درد قفسه سینه، افزایش وزن ناگهانی شدید → دستور فوری تماس با ۱۱۵ و آلارم اولویت‌دار در این داشبورد.</p></div>
        <div class="panel" style="padding:1.2rem"><h3 style="margin-top:0">امتیاز ریسک و ترتیب جدول</h3>
          <p>هر محرک قرمز ۱۰۰ و هر محرک زرد ۲۰ امتیاز دارد. ۳۰ روز اول پس از ترخیص (+۱۰)، NYHA III (+۸)، EF ≤ ۳۰٪ (+۵) و سن ≥ ۷۵ (+۵) به امتیاز اضافه می‌شوند. جدول تریاژ همیشه از پرخطرترین بیمار مرتب است.</p>
          <p class="muted small">این نسخه نمایشی است؛ بیماران ساختگی‌اند و داده‌ها فقط در مرورگر ذخیره می‌شوند. برای دیدن جریان زنده، پنل بیمار را در تب دیگری باز کنید و علائم را ثبت کنید.</p>
          <button class="btn ghost" id="resetAll">بازنشانی کامل داده‌های دمو</button></div>
      </div>`;
  }

  // ---------- رندر ----------
  function render(keepDrawer) {
    side();
    const list = evaluated();
    bell(list);
    if (state.view === 'dashboard') main.innerHTML = table(list, true);
    else if (state.view === 'patients') main.innerHTML = `<div class="page-h"><h2>همه بیماران تحت پایش</h2></div>` + table(list, false);
    else if (state.view === 'reports') main.innerHTML = reports(list);
    else if (state.view === 'settings') main.innerHTML = settings();
    else main.innerHTML = help();
    if (!keepDrawer) refreshDrawer();
  }

  // ---------- رویدادها ----------
  document.addEventListener('click', (e) => {
    const t = e.target;
    const v = t.closest('[data-view]'); if (v) { state.view = v.dataset.view; drawer.classList.remove('open'); state.sel = null; return render(); }
    const z = t.closest('[data-zone]'); if (z) { state.zone = state.zone === z.dataset.zone ? 'all' : z.dataset.zone; state.page = 1; return render(true); }
    const pg = t.closest('[data-page]'); if (pg) { state.page = +pg.dataset.page; return render(true); }
    if (t.closest('.modal-wrap')) return;
    const o = t.closest('[data-open]'); if (o && main.contains(o)) return openPatient(o.dataset.open);
    if (t.closest('#dclose')) { drawer.classList.remove('open'); state.sel = null; return render(true); }
    const dt = t.closest('[data-dtab]'); if (dt) { state.dtab = dt.dataset.dtab; return refreshDrawer(); }
    const qa = t.closest('[data-qa]'); if (qa) return quick(qa.dataset.qa);
    if (t.closest('#saveNote')) { const v2 = document.getElementById('note').value.trim(); if (!v2) return; HF.addNote(state.sel, { text: v2, by: 'دکتر سارا مهدوی', at: new Date().toISOString() }); HF.toast('یادداشت ثبت شد', 'ok'); return refreshDrawer(); }
    if (t.closest('#refresh')) { render(); return HF.toast('داده‌ها به‌روز شد'); }
    if (t.closest('#rsave')) { const r = HF.loadRules(); document.querySelectorAll('[data-rule]').forEach((i) => { r[i.dataset.rule] = parseFloat(i.value); }); HF.saveRules(r); HF.toast('پروتکل ذخیره و روی همه بیماران اعمال شد', 'ok'); return render(); }
    if (t.closest('#rdef')) { localStorage.removeItem('hf-rules'); HF.toast('آستانه‌ها به پیش‌فرض برگشت'); return render(); }
    if (t.closest('#resetAll')) { HF.reset(); HF.toast('داده‌های دمو بازنشانی شد', 'ok'); return render(); }
    if (t.closest('#alarm')) { const a = document.getElementById('alarm'); a.classList.remove('show'); if (a.dataset.id) openPatient(a.dataset.id); }
  });
  main.addEventListener('input', (e) => { if (e.target.id === 'q') { state.q = e.target.value; state.page = 1; const pos = e.target.selectionStart; render(true); const q = document.getElementById('q'); q.focus(); q.setSelectionRange(pos, pos); } });
  main.addEventListener('change', (e) => {
    if (e.target.id === 'zsel') { state.zone = e.target.value; state.page = 1; render(true); }
    if (e.target.id === 'ssel') { state.sort = e.target.value; state.page = 1; render(true); }
    if (e.target.id === 'per') { state.per = +e.target.value; state.page = 1; render(true); }
  });

  // ثبت زنده از پنل بیمار (تب دیگر)
  window.addEventListener('storage', (e) => {
    if (e.key === 'hf-last-event' && e.newValue) {
      const ev = JSON.parse(e.newValue); const p = HF.getPatient(HF.load(), ev.id);
      const a = document.getElementById('alarm');
      const txt = { red: 'آلارم قرمز', yellow: 'هشدار زرد', green: 'ثبت جدید (سبز)' }[ev.zone];
      a.style.background = { red: 'var(--red)', yellow: '#c98a12', green: 'var(--green)' }[ev.zone];
      a.innerHTML = `${icon(ev.zone === 'green' ? 'check' : 'siren')} ${txt}: ${esc(p.name)} همین حالا علائم خود را ثبت کرد — مشاهده پرونده`;
      a.dataset.id = ev.id; a.classList.add('show');
      setTimeout(() => a.classList.remove('show'), 9000);
    }
    if (e.key === HF.STORE_KEY || e.key === 'hf-rules') render();
  });

  render();
  // باز کردن خودکار پرخطرترین بیمار در اولین نمایش (مانند وایرفریم)
})();
