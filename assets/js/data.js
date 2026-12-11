/* داده‌های نمایشی سامانه پایش نارسایی قلبی
   همه بیماران ساختگی‌اند، اما مقادیر، داروها و الگوهای بالینی واقعی و قابل‌استناد هستند.
   تاریخ‌ها نسبت به «امروز» ساخته می‌شوند تا دمو همیشه به‌روز بماند. */
(function () {
  'use strict';

  // ---------- ابزار تاریخ ----------
  const DAY = 86400000;
  function dayKey(d) { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function day(k) { const [y, m, dd] = k.split('-').map(Number); return new Date(y, m - 1, dd, 12); }
  function addDays(d, n) { return new Date(new Date(d).getTime() + n * DAY); }
  const faDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const faShort = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: '2-digit', day: '2-digit' });
  const faLong = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const faTime = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false });
  const fa = (s) => String(s).replace(/\d/g, (c) => '۰۱۲۳۴۵۶۷۸۹'[c]);
  const faNum = (n, d) => Number(n).toLocaleString('fa-IR', d == null ? { useGrouping: false } : { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });

  // ---------- مولد تصادفی قطعی ----------
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // ---------- داروها (درمان دارویی هدایت‌شده با گایدلاین GDMT) ----------
  const DRUGS = {
    furosemide40: { name: 'فوروزماید (لازیکس)', dose: '۴۰ میلی‌گرم', time: 'صبح', cls: 'دیورتیک لوپ' },
    furosemide20: { name: 'فوروزماید (لازیکس)', dose: '۲۰ میلی‌گرم', time: 'صبح', cls: 'دیورتیک لوپ' },
    metoprolol50: { name: 'متوپرولول سوکسینات', dose: '۵۰ میلی‌گرم', time: 'صبح', cls: 'بتابلاکر' },
    carvedilol625: { name: 'کارودیلول', dose: '۶٫۲۵ میلی‌گرم', time: 'صبح و شب', cls: 'بتابلاکر' },
    bisoprolol5: { name: 'بیزوپرولول', dose: '۵ میلی‌گرم', time: 'صبح', cls: 'بتابلاکر' },
    entresto: { name: 'ساکوبیتریل/والسارتان (اینترستو)', dose: '۴۹/۵۱ میلی‌گرم', time: 'دو بار در روز', cls: 'ARNI' },
    losartan50: { name: 'لوزارتان', dose: '۵۰ میلی‌گرم', time: 'شب', cls: 'ARB' },
    enalapril5: { name: 'انالاپریل', dose: '۵ میلی‌گرم', time: 'دو بار در روز', cls: 'ACEI' },
    spiro25: { name: 'اسپیرونولاکتون', dose: '۲۵ میلی‌گرم', time: 'ظهر', cls: 'MRA' },
    empa10: { name: 'امپاگلیفلوزین (جاردیانس)', dose: '۱۰ میلی‌گرم', time: 'صبح', cls: 'SGLT2i' },
    dapa10: { name: 'داپاگلیفلوزین (فورزیگا)', dose: '۱۰ میلی‌گرم', time: 'صبح', cls: 'SGLT2i' },
    metformin500: { name: 'متفورمین', dose: '۵۰۰ میلی‌گرم', time: 'با شام', cls: 'ضد دیابت' },
    atorva40: { name: 'آتورواستاتین', dose: '۴۰ میلی‌گرم', time: 'شب', cls: 'استاتین' },
    asa80: { name: 'آسپرین', dose: '۸۰ میلی‌گرم', time: 'بعد از ناهار', cls: 'ضدپلاکت' },
    apixaban5: { name: 'آپیکسابان (الیکوئیس)', dose: '۵ میلی‌گرم', time: 'دو بار در روز', cls: 'ضدانعقاد' }
  };

  // ---------- بیماران ساختگی ----------
  // scenario: stable | creep (افزایش تدریجی وزن) | acute (احتقان حاد) | hypo (افت فشار) | tachy | brady | gluc | silent (عدم ثبت) | edema
  const PEOPLE = [
    ['p1', 'حسین رضایی', 'm', 64, 12, 78.2, 125, 80, 74, 35, 'II', false, 'stable', ['furosemide40', 'metoprolol50', 'entresto', 'spiro25', 'empa10']],
    ['p2', 'علیرضا کریمی', 'm', 68, 9, 79.0, 132, 84, 82, 30, 'III', true, 'acute', ['furosemide40', 'carvedilol625', 'entresto', 'spiro25', 'empa10', 'metformin500']],
    ['p3', 'مریم اصمدی', 'f', 71, 21, 76.6, 128, 80, 78, 40, 'II', false, 'creep', ['furosemide20', 'bisoprolol5', 'losartan50', 'spiro25', 'dapa10']],
    ['p4', 'فاطمه نظری', 'f', 59, 17, 77.4, 122, 78, 80, 38, 'II', true, 'edema', ['furosemide40', 'metoprolol50', 'entresto', 'empa10', 'metformin500']],
    ['p5', 'محمد رضوی', 'm', 73, 6, 66.0, 104, 66, 76, 25, 'III', false, 'hypo', ['furosemide40', 'carvedilol625', 'entresto', 'spiro25', 'dapa10']],
    ['p6', 'علی محمدی', 'm', 55, 30, 73.9, 120, 75, 68, 45, 'I', false, 'stable', ['furosemide20', 'bisoprolol5', 'entresto', 'empa10', 'atorva40']],
    ['p7', 'زهرا حسینی', 'f', 66, 14, 69.5, 118, 74, 72, 33, 'II', false, 'stable', ['furosemide20', 'metoprolol50', 'entresto', 'spiro25', 'empa10']],
    ['p8', 'رضا احمدی', 'm', 77, 4, 82.3, 138, 86, 88, 28, 'III', true, 'acute2', ['furosemide40', 'carvedilol625', 'losartan50', 'spiro25', 'empa10', 'apixaban5']],
    ['p9', 'سکینه موسوی', 'f', 80, 25, 64.1, 130, 76, 70, 50, 'II', false, 'silent', ['furosemide20', 'bisoprolol5', 'enalapril5', 'dapa10']],
    ['p10', 'مهدی جعفری', 'm', 52, 40, 88.4, 126, 82, 72, 35, 'I', true, 'stable', ['furosemide20', 'metoprolol50', 'entresto', 'empa10', 'metformin500', 'atorva40']],
    ['p11', 'پروین قاسمی', 'f', 74, 11, 71.2, 116, 70, 96, 30, 'III', false, 'tachy', ['furosemide40', 'bisoprolol5', 'entresto', 'spiro25', 'apixaban5']],
    ['p12', 'عباس کاظمی', 'm', 69, 19, 80.7, 124, 76, 58, 32, 'II', false, 'brady', ['furosemide20', 'carvedilol625', 'entresto', 'spiro25', 'dapa10']],
    ['p13', 'نرگس صادقی', 'f', 61, 8, 72.8, 120, 78, 76, 36, 'II', true, 'gluc', ['furosemide20', 'metoprolol50', 'entresto', 'empa10', 'metformin500']],
    ['p14', 'حمید رحیمی', 'm', 63, 27, 84.0, 122, 80, 70, 40, 'II', false, 'stable', ['furosemide20', 'bisoprolol5', 'entresto', 'spiro25', 'dapa10']],
    ['p15', 'اکرم ابراهیمی', 'f', 70, 15, 67.9, 126, 78, 74, 42, 'II', false, 'creep2', ['furosemide20', 'metoprolol50', 'losartan50', 'empa10']],
    ['p16', 'ابوالفضل نوری', 'm', 58, 35, 90.2, 128, 84, 70, 38, 'I', true, 'stable', ['furosemide20', 'metoprolol50', 'entresto', 'empa10', 'metformin500']],
    ['p17', 'معصومه یوسفی', 'f', 76, 10, 62.5, 112, 70, 78, 30, 'III', false, 'orthopnea', ['furosemide40', 'carvedilol625', 'entresto', 'spiro25', 'dapa10']],
    ['p18', 'جواد کریمیان', 'm', 66, 22, 77.0, 124, 78, 72, 35, 'II', false, 'stable', ['furosemide20', 'bisoprolol5', 'entresto', 'spiro25', 'empa10']],
    ['p19', 'طاهره بهرامی', 'f', 72, 5, 70.4, 130, 80, 80, 33, 'III', true, 'adherence', ['furosemide40', 'metoprolol50', 'entresto', 'spiro25', 'empa10', 'metformin500']],
    ['p20', 'منصور شریفی', 'm', 79, 28, 75.6, 120, 72, 66, 45, 'II', false, 'stable', ['furosemide20', 'bisoprolol5', 'enalapril5', 'dapa10', 'apixaban5']],
    ['p21', 'لیلا فرهادی', 'f', 57, 33, 68.3, 118, 76, 70, 40, 'I', false, 'stable', ['furosemide20', 'metoprolol50', 'entresto', 'empa10']],
    ['p22', 'غلامرضا امینی', 'm', 81, 13, 71.9, 150, 90, 74, 38, 'II', false, 'htn', ['furosemide20', 'carvedilol625', 'losartan50', 'spiro25', 'dapa10']],
    ['p23', 'شهلا نجفی', 'f', 65, 18, 66.7, 116, 72, 72, 35, 'II', false, 'stable', ['furosemide20', 'bisoprolol5', 'entresto', 'spiro25', 'empa10']],
    ['p24', 'یوسف طاهری', 'm', 60, 24, 86.5, 126, 80, 74, 30, 'II', true, 'stable', ['furosemide40', 'metoprolol50', 'entresto', 'spiro25', 'empa10', 'metformin500']]
  ];

  function blank(date, base) {
    return { date: dayKey(date), time: '08:' + String(10 + Math.floor(Math.random() * 40)).padStart(2, '0'), weight: base.w, sbp: base.sbp, dbp: base.dbp, hr: base.hr, glucose: null,
      dyspnea: 'none', edema: false, fatigue: false, cough: false, chestPain: false, syncope: false, dizziness: false, medsTaken: true };
  }

  function buildHistory(p, seed) {
    const r = rng(seed);
    const today = new Date();
    const days = 14;
    const out = [];
    const base = { w: p.dryWeight, sbp: p.sbp, dbp: p.dbp, hr: p.hr };
    for (let i = days - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const e = blank(d, base);
      const t = days - 1 - i; // 0..13
      const jitter = (a) => (r() - 0.5) * 2 * a;
      e.weight = +(base.w + jitter(0.3)).toFixed(1);
      e.sbp = Math.round(base.sbp + jitter(5));
      e.dbp = Math.round(base.dbp + jitter(4));
      e.hr = Math.round(base.hr + jitter(4));
      if (p.diabetic) e.glucose = Math.round(125 + jitter(25));
      e.medsTaken = r() > 0.08;
      switch (p.scenario) {
        case 'creep': e.weight = +(base.w + Math.max(0, t - 6) * 0.32 + jitter(0.15)).toFixed(1); if (t >= 11) e.dyspnea = 'exertion'; break;
        case 'creep2': e.weight = +(base.w + Math.max(0, t - 8) * 0.28 + jitter(0.1)).toFixed(1); if (t >= 12) e.fatigue = true; break;
        case 'acute':
          e.weight = +(base.w + (t >= 10 ? (t - 9) * 0.9 : 0) + jitter(0.15)).toFixed(1);
          e.sbp = Math.round(base.sbp + (t >= 10 ? (t - 9) * 2.5 : 0) + jitter(3));
          if (t >= 10) e.dyspnea = 'orthopnea';
          if (t === 13) { e.dyspnea = 'rest'; e.edema = true; e.cough = true; e.hr = 104; }
          break;
        case 'acute2':
          e.weight = +(base.w + (t >= 11 ? (t - 10) * 1.1 : 0) + jitter(0.1)).toFixed(1);
          if (t >= 11) { e.edema = true; e.dyspnea = 'orthopnea'; }
          if (t === 13) { e.chestPain = true; e.hr = 112; }
          break;
        case 'edema': if (t >= 10) e.edema = true; if (t >= 12) { e.weight = +(base.w + 0.9 + jitter(0.1)).toFixed(1); e.cough = true; } break;
        case 'hypo': if (t >= 11) { e.sbp = Math.round(92 - (t - 11) * 4 + jitter(2)); e.dbp = Math.round(60 - (t - 11) * 2); e.dizziness = true; } break;
        case 'tachy': if (t >= 11) { e.hr = Math.round(104 + (t - 11) * 6 + jitter(2)); e.fatigue = true; } break;
        case 'brady': if (t >= 11) { e.hr = Math.round(52 - (t - 11) * 3); e.fatigue = true; e.dizziness = t === 13; } break;
        case 'gluc': if (t >= 12) e.glucose = t === 13 ? 286 : 214; break;
        case 'orthopnea': if (t >= 11) e.dyspnea = 'orthopnea'; if (t >= 12) e.cough = true; e.weight = +(base.w + (t >= 11 ? 0.6 : 0) + jitter(0.1)).toFixed(1); break;
        case 'adherence': if (t >= 7) e.medsTaken = r() > 0.55; break;
        case 'htn': if (t >= 12) { e.sbp = 168 + Math.round(jitter(3)); e.dbp = 96; } break;
      }
      out.push(e);
    }
    if (p.scenario === 'silent') out.splice(out.length - 3, 3); // سه روز بدون ثبت
    // داده آخرین ثبت، گام ساعت
    const last = out[out.length - 1];
    if (last) last.time = String(7 + Math.floor(r() * 5)).padStart(2, '0') + ':' + String(Math.floor(r() * 60)).padStart(2, '0');
    return out;
  }

  function makePatients() {
    return PEOPLE.map((row, i) => {
      const [id, name, sex, age, daysSince, w, sbp, dbp, hr, ef, nyha, diabetic, scenario, meds] = row;
      const p = { id, fileNo: String(258731 - i), name, sex, age, dischargeDate: dayKey(addDays(new Date(), -daysSince)), dryWeight: w, sbp, dbp, hr, ef, nyha, diabetic, scenario,
        phone: '۰۹۱۲' + String(1000000 + Math.floor(rng(i + 7)() * 8999999)).replace(/\d/g, (c) => '۰۱۲۳۴۵۶۷۸۹'[c]),
        diagnosis: ef <= 40 ? 'نارسایی قلبی با کسر جهشی کاهش‌یافته (HFrEF)' : 'نارسایی قلبی با کسر جهشی نسبتاً کاهش‌یافته (HFmrEF)',
        comorbid: [diabetic ? 'دیابت نوع ۲' : null, age > 70 ? 'فشار خون بالا' : null, (meds.includes('apixaban5')) ? 'فیبریلاسیون دهلیزی' : null].filter(Boolean),
        meds: meds.map((k) => Object.assign({ key: k }, DRUGS[k])),
        notes: [], actions: [] };
      p.history = buildHistory(p, (i + 1) * 9973);
      if (id === 'p1') { p.history.pop(); p.history.forEach((e) => { e.medsTaken = true; }); } // بیمار نمونه پورتال: ثبت امروز هنوز انجام نشده
      return p;
    });
  }

  // ---------- کتابخانه آموزش (خردآموزی) ----------
  const EDUCATION = [
    { id: 'salt', type: 'video', dur: '۳ دقیقه', tags: ['weight', 'edema', 'htn', 'general'], color: '#0f8f8a',
      title: 'مدیریت مصرف سدیم و نمک در نارسایی قلبی',
      summary: 'نمک بدن را وادار به نگه‌داشتن آب می‌کند؛ همین آب اضافه یعنی ورم پا، تنگی نفس و بالا رفتن وزن.',
      points: ['حداکثر حدود ۲ گرم سدیم در روز؛ یعنی کمتر از یک قاشق چای‌خوری نمک برای کل روز، با احتساب نمک غذاهای آماده.',
        'سر سفره نمکدان نگذارید؛ به‌جای آن از لیمو، سبزی معطر، سیر، زیره و ادویه‌های بدون نمک استفاده کنید.',
        'پرنمک‌های پنهان: سوسیس و کالباس، کنسرو، ترشی و شور، چیپس و پفک، پنیر شور، سس‌ها، عصاره گوشت و مرغ، نان‌های حاوی جوش‌شیرین.',
        'روی برچسب غذا عدد «سدیم» را بخوانید؛ بیش از ۴۰۰ میلی‌گرم در هر وعده یعنی پرنمک.',
        'غذای رستوران و فست‌فود معمولاً در یک وعده بیش از سهم کل روز نمک دارد.'] },
    { id: 'fluid', type: 'infographic', dur: '۲ دقیقه', tags: ['weight', 'edema', 'dyspnea'], color: '#2a7fd4',
      title: 'مدیریت مایعات: چقدر بنوشم؟',
      summary: 'اگر پزشک محدودیت مایعات داده، معمولاً روزانه ۱٫۵ تا ۲ لیتر است؛ همه نوشیدنی‌ها و غذاهای آبکی حساب می‌شوند.',
      points: ['چای، آب، شیر، دوغ، سوپ، آش، بستنی و ژله همه جزء مایعات روزانه‌اند.',
        'برای کنترل، صبح در یک بطری به اندازه سهم روزانه آب بریزید و هر لیوان نوشیدنی دیگر را از آن کم کنید.',
        'برای تشنگی: لیوان کوچک، جرعه‌جرعه نوشیدن، مکیدن تکه یخ یا برش لیموی خنک، آدامس بدون قند.',
        'محدودیت مایعات برای همه بیماران لازم نیست؛ مقدار آن را فقط پزشک تعیین می‌کند.',
        'در گرمای شدید، تب یا اسهال، درباره تنظیم مایعات و دیورتیک با تیم درمان تماس بگیرید.'] },
    { id: 'weigh', type: 'infographic', dur: '۱ دقیقه', tags: ['weight', 'missing', 'general'], color: '#7a5cd6',
      title: 'وزن کردن درست روزانه',
      summary: 'وزن روزانه زودترین نشانه جمع شدن آب در بدن است؛ معمولاً چند روز زودتر از تنگی نفس.',
      points: ['هر روز صبح، بعد از دستشویی و پیش از صبحانه وزن کنید.',
        'با لباس مشابه و روی همان ترازو، روی سطح صاف و سفت (نه فرش).',
        'عدد را همان لحظه در برنامه ثبت کنید.',
        'افزایش ۱ کیلوگرم در یک روز یا ۲ کیلوگرم در یک هفته یعنی باید با تیم درمان تماس بگیرید.'] },
    { id: 'warning', type: 'podcast', dur: '۴ دقیقه', tags: ['dyspnea', 'chest', 'general'], color: '#d64545',
      title: 'علائم هشدار: کی باید فوراً کمک بگیرم؟',
      summary: 'شناختن مناطق سبز، زرد و قرمز به شما کمک می‌کند به‌موقع اقدام کنید.',
      points: ['منطقه قرمز (فوراً با ۱۱۵ تماس بگیرید): تنگی نفس در حال استراحت، درد یا فشار قفسه سینه بیش از ۱۵ دقیقه، غش کردن، گیجی ناگهانی، خلط کف‌آلود صورتی.',
        'منطقه زرد (همان روز با کلینیک تماس بگیرید): افزایش وزن ۱ کیلو در روز یا ۲ کیلو در هفته، تنگی نفس با فعالیت سبک، ورم پا یا شکم، نیاز به بالش بیشتر برای خواب، سرفه خشک شبانه، سرگیجه.',
        'منطقه سبز: نفس راحت، بدون ورم جدید، وزن ثابت؛ داروها را طبق برنامه ادامه دهید.',
        'هنگام تماس با اورژانس، لیست داروهایتان را کنار دست داشته باشید.'] },
    { id: 'meds', type: 'video', dur: '۴ دقیقه', tags: ['adherence', 'hypo', 'brady', 'general'], color: '#e08a1e',
      title: 'داروهای قلب: چرا هر روز و سر ساعت؟',
      summary: 'چهار گروه دارویی اصلی نارسایی قلبی، بستری مجدد و مرگ‌ومیر را به‌طور معنی‌داری کم می‌کنند؛ حتی وقتی حالتان خوب است.',
      points: ['بتابلاکرها (متوپرولول، کارودیلول، بیزوپرولول) قلب را از فشار مداوم محافظت می‌کنند.',
        'اینترستو یا ARB/ACEI، اسپیرونولاکتون، و امپاگلیفلوزین/داپاگلیفلوزین چهار ستون درمان‌اند.',
        'دیورتیک (لازیکس) آب اضافه را دفع می‌کند؛ زمان مصرف را صبح نگه دارید تا خواب شبانه به‌هم نریزد.',
        'هیچ دارویی را خودسرانه قطع نکنید؛ اگر سرگیجه یا ضعف دارید، با تیم درمان تماس بگیرید.',
        'از مسکن‌های ضدالتهاب مثل ایبوپروفن، ناپروکسن و دیکلوفناک بدون مشورت پزشک استفاده نکنید؛ باعث احتباس آب می‌شوند.'] },
    { id: 'lowbp', type: 'podcast', dur: '۲ دقیقه', tags: ['hypo', 'brady'], color: '#c0567b',
      title: 'سرگیجه و افت فشار: چه کنم؟',
      summary: 'بعضی داروهای قلب فشار را پایین می‌آورند؛ چند عادت ساده خطر زمین خوردن را کم می‌کند.',
      points: ['آهسته بلند شوید: اول بنشینید، چند ثانیه صبر کنید، بعد بایستید.',
        'اگر فشار سیستولیک زیر ۹۰ است یا سرگیجه دارید، پیش از مصرف دوز بعدی با کلینیک تماس بگیرید.',
        'از ایستادن طولانی و حمام خیلی داغ پرهیز کنید.',
        'غش کردن یا افتادن، منطقه قرمز است.'] },
    { id: 'sleep', type: 'podcast', dur: '۳ دقیقه', tags: ['dyspnea', 'cough'], color: '#3d6bb3',
      title: 'تنگی نفس شبانه و خواب راحت',
      summary: 'اگر برای نفس کشیدن به بالش‌های بیشتری نیاز دارید یا شب با سرفه بیدار می‌شوید، ممکن است آب در ریه جمع شده باشد.',
      points: ['تعداد بالش‌هایی که برای خواب لازم دارید را یادداشت و گزارش کنید.',
        'سرفه خشک شبانه جدید را جدی بگیرید و همان روز به کلینیک خبر دهید.',
        'وعده شام را سبک و کم‌نمک و دست‌کم ۲ ساعت پیش از خواب بخورید.',
        'نفس‌تنگی در حال استراحت یا هنگام نشستن، منطقه قرمز است: ۱۱۵.'] },
    { id: 'walk', type: 'video', dur: '۵ دقیقه', tags: ['general', 'stable'], color: '#2b9a5c',
      title: 'فعالیت بدنی امن بعد از ترخیص',
      summary: 'ورزش منظم و سبک، توان قلب را بالا می‌برد؛ توانبخشی قلبی بخشی از درمان است.',
      points: ['از ۵ تا ۱۰ دقیقه پیاده‌روی آرام در روز شروع کنید و هر هفته کمی اضافه کنید تا به ۳۰ دقیقه برسید.',
        'قانون صحبت: هنگام راه رفتن باید بتوانید راحت حرف بزنید.',
        'در هوای خیلی گرم یا سرد و بلافاصله بعد از غذا ورزش نکنید.',
        'اگر درد سینه، سرگیجه یا تنگی نفس غیرعادی داشتید، فوراً متوقف شوید.',
        'درباره برنامه توانبخشی قلبی بیمارستان از تیم درمان بپرسید.'] },
    { id: 'diabetes', type: 'infographic', dur: '۲ دقیقه', tags: ['gluc'], color: '#b3762f',
      title: 'قند خون و قلب',
      summary: 'کنترل قند، فشار روی قلب و عروق را کم می‌کند.',
      points: ['قند ناشتا معمولاً بین ۸۰ تا ۱۳۰ میلی‌گرم در دسی‌لیتر هدف است.',
        'قند زیر ۷۰: ۱۵ گرم قند سریع‌الجذب (نصف لیوان آبمیوه یا ۳ حبه قند) و ۱۵ دقیقه بعد اندازه‌گیری مجدد.',
        'قند بالای ۲۵۰ به‌صورت مکرر را همان روز گزارش کنید.',
        'امپاگلیفلوزین/داپاگلیفلوزین هم قند را پایین می‌آورند و هم از قلب محافظت می‌کنند؛ در روزهای بیماری حاد و ناتوانی در خوردن با پزشک مشورت کنید.'] }
  ];

  window.HF = window.HF || {};
  Object.assign(window.HF, { day, fa, DAY, dayKey, addDays, faDate, faShort, faLong, faTime, faNum, makePatients, EDUCATION, DRUGS });
})();
