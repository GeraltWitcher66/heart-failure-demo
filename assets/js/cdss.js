/* موتور قانون‌محور پشتیبان تصمیم بالینی (CDSS) و تریاژ
   منطق سه‌رنگ (Stoplight / Zone) نارسایی قلبی.
   آستانه‌ها از تنظیمات قابل تغییرند. */
(function () {
  'use strict';
  const HF = window.HF;

  const DEFAULT_RULES = {
    wDayYellow: 1.0,   // کیلوگرم در ۲۴ ساعت
    wWeekYellow: 2.0,  // کیلوگرم در ۷ روز
    wRed: 3.0,         // کیلوگرم در ۳ روز (افزایش ناگهانی شدید)
    sbpLowYellow: 90, sbpLowRed: 80,
    sbpHighYellow: 160, sbpHighRed: 180, dbpHighRed: 110,
    hrLowYellow: 50, hrLowRed: 40, hrHighYellow: 110, hrHighRed: 130,
    gluLowYellow: 70, gluLowRed: 54, gluHighYellow: 250, gluHighRed: 400,
    missingDays: 2,    // روز بدون ثبت
    adherenceMin: 80   // درصد پایبندی ۷ روزه
  };

  const ZONE = {
    green: { key: 'green', fa: 'سبز', label: 'پایدار و ایمن', rank: 0 },
    yellow: { key: 'yellow', fa: 'زرد', label: 'نیازمند توجه', rank: 1 },
    red: { key: 'red', fa: 'قرمز', label: 'نیاز به اقدام فوری', rank: 2 }
  };

  const DYSPNEA = { none: 'طبیعی', exertion: 'در فعالیت سبک', orthopnea: 'هنگام خواب / درازکشیده', rest: 'در حال استراحت' };

  // پیشنهادهای بالینی برای پنل پزشک/پرستار (مبتنی بر رویکرد گایدلاین‌های ESC 2021/2023 و ACC/AHA/HFSA 2022)
  const CLIN = {
    W_RED: 'احتمال احتقان حاد: تماس تلفنی فوری و ارزیابی نیاز به ویزیت اورژانسی یا بستری. در صورت پایدار بودن، طبق دستور متخصص دوز دیورتیک لوپ تشدید و ظرف ۲۴ ساعت پایش مجدد شود.',
    W_YEL: 'تماس تلفنی ظرف ۲۴ ساعت؛ مرور مصرف نمک، مایعات و پایبندی دارویی. با تأیید پزشک، افزایش موقت دیورتیک (مثلاً دوز اضافه فوروزماید برای ۲–۳ روز) و کنترل کراتینین، سدیم و پتاسیم طی ۴۸–۷۲ ساعت.',
    DYS_REST: 'تنگی نفس در استراحت: ارجاع فوری به اورژانس (۱۱۵). ارزیابی ادم ریه، اشباع اکسیژن و علت تشدید (ایسکمی، آریتمی، عفونت، عدم پایبندی).',
    DYS_ORTHO: 'ارتوپنه: نشانه احتقان. ویزیت حضوری یا تله‌ویزیت ظرف ۲۴–۴۸ ساعت و بررسی تنظیم دیورتیک.',
    DYS_EX: 'تنگی نفس فعالیتی جدید: مقایسه با کلاس عملکردی پایه (NYHA) و پیگیری تلفنی.',
    EDEMA: 'ادم اندام تحتانی: همراه با روند وزن ارزیابی شود؛ در صورت افزایش وزن هم‌زمان، تنظیم دیورتیک طبق پروتکل.',
    CHEST: 'درد قفسه سینه: ارجاع فوری به اورژانس و انجام ECG و تروپونین برای رد سندرم حاد کرونری.',
    SYNCOPE: 'سنکوپ: ارجاع فوری؛ رد آریتمی بطنی و بررسی عملکرد ICD/CRT در صورت وجود.',
    BP_LOW_RED: 'فشار سیستولیک بسیار پایین: ارزیابی فوری پرفیوژن و حجم داخل عروقی؛ نگه‌داشتن موقت داروهای کاهنده فشار تنها با دستور پزشک.',
    BP_LOW: 'افت فشار: مرور دوز دیورتیک، ARNI/ACEI/ARB و بتابلاکر؛ بررسی کم‌آبی. ترجیحاً به‌جای قطع GDMT، ابتدا دیورتیک کاهش یابد.',
    BP_HIGH: 'فشار خون بالا: کنترل پایبندی، مصرف نمک و مسکن‌های NSAID؛ بررسی تیتراسیون داروهای GDMT.',
    BP_CRISIS: 'فشار خون ≥۱۸۰/۱۱۰: در صورت علائم عصبی، درد سینه یا تنگی نفس، ارجاع فوری؛ در غیر این صورت تماس و تنظیم درمان همان روز.',
    HR_HIGH: 'تاکی‌کاردی: ECG برای بررسی فیبریلاسیون دهلیزی با پاسخ سریع؛ ارزیابی عفونت، کم‌خونی و تیروئید.',
    HR_LOW: 'برادی‌کاردی: مرور دوز بتابلاکر و داروهای کندکننده (دیگوکسین، آمیودارون)؛ ECG برای بررسی بلوک قلبی.',
    GLU_LOW: 'هیپوگلیسمی: آموزش قانون ۱۵-۱۵ و مرور داروهای قند؛ اطلاع به پزشک.',
    GLU_HIGH: 'هیپرگلیسمی: بررسی عفونت، رژیم و داروها؛ در قند بسیار بالا یا علائم، ارزیابی کتواسیدوز (به‌ویژه با SGLT2i).',
    FATIGUE: 'خستگی مفرط: در کنار سایر علائم بررسی شود (کم‌خونی، افت فشار، برادی‌کاردی، تشدید HF).',
    COUGH: 'سرفه شبانه: احتمال احتقان ریوی؛ در صورت مصرف ACEI، سرفه دارویی نیز مطرح است.',
    DIZZY: 'سرگیجه: ارتباط با فشار و ضربان بررسی و خطر سقوط ارزیابی شود.',
    MISSING: 'عدم ثبت داده: تماس تلفنی برای اطمینان از وضعیت بیمار و رفع مشکل استفاده از سامانه.',
    ADHERENCE: 'پایبندی دارویی پایین: بررسی علت (عوارض، هزینه، فراموشی، درک نادرست) و آموزش مجدد؛ در صورت نیاز درگیر کردن همراه بیمار.',
    STABLE: 'وضعیت پایدار: ادامه پایش روزانه و بررسی فرصت تیتراسیون GDMT تا دوز هدف در ویزیت بعدی.'
  };

  function loadRules() {
    try { return Object.assign({}, DEFAULT_RULES, JSON.parse(localStorage.getItem('hf-rules') || '{}')); } catch (e) { return Object.assign({}, DEFAULT_RULES); }
  }
  function saveRules(r) { localStorage.setItem('hf-rules', JSON.stringify(r)); }

  function weightAt(history, daysBack, lastDate) {
    const target = HF.dayKey(HF.addDays(HF.day(lastDate), -daysBack));
    // نزدیک‌ترین ثبت در همان روز یا قبل از آن
    let best = null;
    for (const e of history) { if (e.date <= target) best = e; }
    return best;
  }

  function daysBetween(a, b) { return Math.round((HF.day(b) - HF.day(a)) / HF.DAY); }

  /* ارزیابی یک بیمار. خروجی: zone، فهرست محرک‌ها، امتیاز ریسک، پیشنهادها */
  function evaluate(p, rules) {
    rules = rules || loadRules();
    const h = p.history || [];
    const last = h[h.length - 1];
    const triggers = [];
    const add = (level, code, text, clin, tag) => triggers.push({ level, code, text, clin: CLIN[clin] || '', tag });
    const fmt = (n) => HF.faNum(Math.abs(n), 1);

    if (!last) {
      add('yellow', 'NO_DATA', 'هنوز داده‌ای ثبت نشده', 'MISSING', 'missing');
    } else {
      const today = HF.dayKey(new Date());
      const gap = daysBetween(last.date, today);
      if (gap >= rules.missingDays) add('yellow', 'MISSING', `${HF.faNum(gap)} روز بدون ثبت علائم`, 'MISSING', 'missing');

      // وزن
      const w1 = weightAt(h.slice(0, -1), 1, last.date), w3 = weightAt(h.slice(0, -1), 3, last.date), w7 = weightAt(h.slice(0, -1), 7, last.date);
      const d1 = w1 ? last.weight - w1.weight : 0, d3 = w3 ? last.weight - w3.weight : 0, d7 = w7 ? last.weight - w7.weight : 0;
      if (d3 >= rules.wRed) add('red', 'W_RED', `افزایش وزن ناگهانی ${fmt(d3)} کیلوگرم در ۳ روز`, 'W_RED', 'weight');
      else if (d1 >= rules.wDayYellow) add('yellow', 'W_DAY', `افزایش وزن ${fmt(d1)} کیلوگرم در ۲۴ ساعت`, 'W_YEL', 'weight');
      else if (d7 >= rules.wWeekYellow) add('yellow', 'W_WEEK', `افزایش وزن ${fmt(d7)} کیلوگرم در ۷ روز`, 'W_YEL', 'weight');

      // تنگی نفس
      if (last.dyspnea === 'rest') add('red', 'DYS_REST', 'تنگی نفس در حال استراحت', 'DYS_REST', 'dyspnea');
      else if (last.dyspnea === 'orthopnea') add('yellow', 'DYS_ORTHO', 'تنگی نفس هنگام درازکشیدن (ارتوپنه)', 'DYS_ORTHO', 'dyspnea');
      else if (last.dyspnea === 'exertion') add('yellow', 'DYS_EX', 'تنگی نفس با فعالیت سبک', 'DYS_EX', 'dyspnea');

      if (last.chestPain) add('red', 'CHEST', 'درد قفسه سینه', 'CHEST', 'chest');
      if (last.syncope) add('red', 'SYNCOPE', 'غش / از دست دادن هوشیاری', 'SYNCOPE', 'chest');
      if (last.edema) add('yellow', 'EDEMA', 'ورم مچ یا ساق پا', 'EDEMA', 'edema');

      // فشار خون
      if (last.sbp < rules.sbpLowRed) add('red', 'BP_LOW_RED', `فشار سیستولیک بسیار پایین (${HF.faNum(last.sbp)})`, 'BP_LOW_RED', 'hypo');
      else if (last.sbp < rules.sbpLowYellow) add('yellow', 'BP_LOW', `افت فشار خون (${HF.faNum(last.sbp)}/${HF.faNum(last.dbp)})`, 'BP_LOW', 'hypo');
      else if (last.sbp >= rules.sbpHighRed || last.dbp >= rules.dbpHighRed) add('red', 'BP_CRISIS', `فشار خون بسیار بالا (${HF.faNum(last.sbp)}/${HF.faNum(last.dbp)})`, 'BP_CRISIS', 'htn');
      else if (last.sbp >= rules.sbpHighYellow) add('yellow', 'BP_HIGH', `فشار خون بالا (${HF.faNum(last.sbp)}/${HF.faNum(last.dbp)})`, 'BP_HIGH', 'htn');

      // ضربان
      if (last.hr >= rules.hrHighRed) add('red', 'HR_HIGH_RED', `ضربان بسیار بالا (${HF.faNum(last.hr)})`, 'HR_HIGH', 'tachy');
      else if (last.hr > rules.hrHighYellow) add('yellow', 'HR_HIGH', `ضربان بالا (${HF.faNum(last.hr)})`, 'HR_HIGH', 'tachy');
      else if (last.hr < rules.hrLowRed) add('red', 'HR_LOW_RED', `ضربان بسیار پایین (${HF.faNum(last.hr)})`, 'HR_LOW', 'brady');
      else if (last.hr < rules.hrLowYellow) add('yellow', 'HR_LOW', `ضربان پایین (${HF.faNum(last.hr)})`, 'HR_LOW', 'brady');

      // قند خون
      if (last.glucose != null && last.glucose !== '') {
        const g = +last.glucose;
        if (g < rules.gluLowRed) add('red', 'GLU_LOW_RED', `افت شدید قند خون (${HF.faNum(g)})`, 'GLU_LOW', 'gluc');
        else if (g < rules.gluLowYellow) add('yellow', 'GLU_LOW', `قند خون پایین (${HF.faNum(g)})`, 'GLU_LOW', 'gluc');
        else if (g > rules.gluHighRed) add('red', 'GLU_HIGH_RED', `قند خون بسیار بالا (${HF.faNum(g)})`, 'GLU_HIGH', 'gluc');
        else if (g > rules.gluHighYellow) add('yellow', 'GLU_HIGH', `قند خون بالا (${HF.faNum(g)})`, 'GLU_HIGH', 'gluc');
      }

      if (last.dizziness) add('yellow', 'DIZZY', 'سرگیجه', 'DIZZY', 'hypo');
      if (last.fatigue) add('yellow', 'FATIGUE', 'خستگی مفرط', 'FATIGUE', 'general');
      if (last.cough) add('yellow', 'COUGH', 'سرفه شبانه', 'COUGH', 'cough');

      // پایبندی دارویی ۷ روز اخیر
      const recent = h.slice(-7);
      const adh = recent.length ? Math.round(100 * recent.filter((e) => e.medsTaken).length / recent.length) : 100;
      if (adh < rules.adherenceMin) add('yellow', 'ADHERENCE', `پایبندی دارویی ${HF.faNum(adh)}٪ در ۷ روز`, 'ADHERENCE', 'adherence');
    }

    const hasRed = triggers.some((t) => t.level === 'red');
    const hasYellow = triggers.some((t) => t.level === 'yellow');
    const zone = hasRed ? ZONE.red : hasYellow ? ZONE.yellow : ZONE.green;

    // امتیاز ریسک برای مرتب‌سازی تریاژ
    const sinceDischarge = daysBetween(p.dischargeDate, HF.dayKey(new Date()));
    let score = triggers.reduce((s, t) => s + (t.level === 'red' ? 100 : 20), 0);
    if (sinceDischarge <= 30) score += 10; // دوره آسیب‌پذیر پس از ترخیص
    if (p.nyha === 'III') score += 8;
    if (p.ef <= 30) score += 5;
    if (p.age >= 75) score += 5;

    // پیام به بیمار
    let advice;
    if (zone.key === 'red') advice = 'همین حالا با اورژانس ۱۱۵ تماس بگیرید. تیم درمان هم مطلع شد. تا رسیدن کمک بنشینید، دراز نکشید و لیست داروهایتان را آماده کنید.';
    else if (zone.key === 'yellow') advice = 'وضعیت شما نیاز به توجه دارد. امروز مصرف نمک و مایعات را محدود کنید، داروها را طبق برنامه بخورید و با کلینیک تماس بگیرید. تغییر دوز دارو فقط با دستور پزشک.';
    else advice = 'آفرین! علائم شما در محدوده هدف است. رژیم کم‌نمک و داروهایتان را مثل همیشه ادامه دهید.';

    const tags = triggers.map((t) => t.tag);
    if (!tags.length) tags.push('stable', 'general');
    const recs = triggers.length ? [...new Set(triggers.map((t) => t.clin).filter(Boolean))] : [CLIN.STABLE];

    return { zone, triggers, score, advice, tags, recs, last, sinceDischarge };
  }

  function educationFor(result) {
    const set = new Set(result.tags);
    const scored = HF.EDUCATION.map((e) => ({ e, s: e.tags.filter((t) => set.has(t)).length })).filter((x) => x.s > 0 || x.e.tags.includes('general'));
    scored.sort((a, b) => b.s - a.s);
    return scored.map((x) => x.e);
  }

  Object.assign(HF, { DEFAULT_RULES, ZONE, DYSPNEA, evaluate, educationFor, loadRules, saveRules, daysBetween });
})();
