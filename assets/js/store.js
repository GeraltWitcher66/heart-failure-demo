/* ذخیره‌سازی محلی (localStorage) — پنل بیمار و پنل پزشک یک منبع داده مشترک دارند،
   پس ثبت علائم توسط بیمار بلافاصله در داشبورد پزشک دیده می‌شود (حتی در تب دیگر). */
(function () {
  'use strict';
  const HF = window.HF;
  const KEY = 'hf-demo-data-v1';

  function load() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
    // داده‌ها هر روز تازه ساخته می‌شوند تا تاریخ‌ها با امروز هماهنگ باشند
    if (!data || data.builtFor !== HF.dayKey(new Date())) {
      data = { builtFor: HF.dayKey(new Date()), patients: HF.makePatients(), messages: {} };
      save(data);
    }
    return data;
  }
  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }
  function reset() { localStorage.removeItem(KEY); localStorage.removeItem('hf-rules'); }

  function getPatient(data, id) { return data.patients.find((p) => p.id === id); }

  function upsertEntry(id, entry) {
    const data = load();
    const p = getPatient(data, id);
    const i = p.history.findIndex((e) => e.date === entry.date);
    if (i >= 0) p.history[i] = Object.assign(p.history[i], entry); else p.history.push(entry);
    p.history.sort((a, b) => (a.date < b.date ? -1 : 1));
    save(data);
    return p;
  }

  function addNote(id, note) { const d = load(); const p = getPatient(d, id); p.notes.unshift(note); save(d); return p; }
  function addAction(id, act) { const d = load(); const p = getPatient(d, id); p.actions.unshift(act); save(d); return p; }
  function addMessage(id, msg) { const d = load(); (d.messages[id] = d.messages[id] || []).push(msg); save(d); }
  function messages(id) {
    const d = load();
    const base = [{ from: 'team', text: 'سلام، من پرستار پیگیری شما هستم. هر روز صبح علائم و وزن خود را ثبت کنید. اگر سؤالی داشتید همین‌جا بنویسید.', at: HF.addDays(new Date(), -3).toISOString() }];
    return base.concat(d.messages[id] || []);
  }

  Object.assign(HF, { load, save, reset, getPatient, upsertEntry, addNote, addAction, addMessage, messages, STORE_KEY: KEY });
})();
