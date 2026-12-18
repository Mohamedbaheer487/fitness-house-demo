/* Fitness House demo: shared data for website + studio dashboard (demo: saved in this browser). */
const FH = (() => {
  const AR = document.documentElement.lang === 'ar';
  const KEY = 'fh_trials', MKEY = 'fh_members', VKEY = 'fh_v', VER = '1';
  const PROGRAMS = [
    { id: 'functional', en: 'Functional training group', ar: 'مجموعات التدريب الوظيفي' },
    { id: 'private', en: 'Private training', ar: 'تدريب خاص' },
    { id: 'rehab', en: 'Rehabilitation', ar: 'إعادة التأهيل' },
    { id: 'kickboxing', en: 'Kickboxing', ar: 'كيك بوكسينج' },
    { id: 'kids', en: 'Kids boxing', ar: 'بوكسينج للأطفال' },
    { id: 'camp', en: 'Fitness camp', ar: 'معسكر لياقة' }
  ];
  const PLANS = [
    { id: 'm1', en: '1 month', ar: 'شهر', days: 30 },
    { id: 'm3', en: '3 months', ar: '3 شهور', days: 90 },
    { id: 'p12', en: '12 private sessions', ar: '12 جلسة خاصة', days: 60, sessions: 12 }
  ];
  const STAGES = {
    New: { en: 'New', ar: 'جديد', c: '#b7791f' },
    Booked: { en: 'Trial booked', ar: 'تجربة محجوزة', c: '#2563eb' },
    Came: { en: 'Came to trial', ar: 'حضر التجربة', c: '#7c3aed' },
    Joined: { en: 'Joined', ar: 'اشترك', c: '#3f8f2a' },
    Lost: { en: 'Not now', ar: 'ليس الآن', c: '#9aa0a6' }
  };
  const L = o => (o ? (AR ? o.ar : o.en) : '');
  const pg = id => PROGRAMS.find(p => p.id === id);
  const pl = id => PLANS.find(p => p.id === id);
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const day = n => iso(new Date(Date.now() + n * 864e5));
  const addDays = (d, n) => iso(new Date(new Date(d + 'T12:00').getTime() + n * 864e5));
  const SLOTS = ['08:00', '09:00', '10:00', '11:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];
  const t12 = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${AR ? (h >= 12 ? 'م' : 'ص') : (h >= 12 ? 'PM' : 'AM')}`; };
  const niceDay = d => new Date(d + 'T12:00').toLocaleDateString(AR ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const waNum = p => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('0')) d = '20' + d.slice(1); return d; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const daysTo = d => Math.round((new Date(d + 'T12:00') - new Date(day(0) + 'T12:00')) / 864e5);
  function seed() {
    let id = 1;
    const T = [
      ['Nada Mahmoud', '01002223344', 'functional', 0, '18:00', 'Booked', 'Lose weight', 'Instagram'],
      ['Yasmin Tarek', '01223334455', 'private', 1, '10:00', 'New', 'Back pain, needs guidance', 'Website'],
      ['Mariam Hany', '01114445566', 'kickboxing', 2, '19:00', 'Booked', 'Get fit and strong', 'Facebook'],
      ['Omar Wael', '01095556677', 'kids', -1, '17:00', 'Came', 'For my son (9)', 'WhatsApp'],
      ['Laila Fouad', '01276667788', 'functional', -5, '08:00', 'Joined', 'HYROX prep', 'Instagram'],
      ['Hoda Samy', '01067778899', 'rehab', -8, '11:00', 'Lost', 'Knee injury', 'Facebook']
    ];
    localStorage.setItem(KEY, JSON.stringify(T.map(r => ({ id: id++, name: r[0], phone: r[1], program: r[2], date: day(r[3]), time: r[4], stage: r[5], goal: r[6], src: r[7], created: new Date().toISOString() }))));
    const M = [
      ['Laila Fouad', '01276667788', 'functional', 'm3', -5, 0, 14],
      ['Rana Khaled', '01158889900', 'functional', 'm1', -26, 0, 11],
      ['Sara Nabil', '01106778899', 'private', 'p12', -30, 3, 9],
      ['Dina Ashraf', '01008765432', 'kickboxing', 'm1', -33, 0, 8],
      ['Aya Hussein', '01287654321', 'functional', 'm3', -40, 0, 22],
      ['Youssef Amr', '01099887766', 'kids', 'm1', -10, 0, 4],
      ['Mona Gamal', '01155443322', 'rehab', 'p12', -12, 8, 4]
    ];
    localStorage.setItem(MKEY, JSON.stringify(M.map(r => { const p = pl(r[3]); const start = day(r[4]); return { id: id++, name: r[0], phone: r[1], program: r[2], plan: r[3], start, end: addDays(start, p.days), sessionsLeft: p.sessions ? r[5] : null, visits: r[6], lastVisit: day(-1 - (id % 4)), notes: '' }; })));
    localStorage.setItem(VKEY, VER);
  }
  if (localStorage.getItem(VKEY) !== VER) seed();
  const trials = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const saveTrials = A => localStorage.setItem(KEY, JSON.stringify(A));
  const members = () => JSON.parse(localStorage.getItem(MKEY) || '[]');
  const saveMembers = A => localStorage.setItem(MKEY, JSON.stringify(A));
  function addTrial(b) { const A = trials(); b.id = Date.now(); b.created = new Date().toISOString(); b.stage = b.stage || 'New'; A.push(b); saveTrials(A); return b; }
  const taken = (date, time) => trials().filter(a => a.date === date && a.time === time && a.stage !== 'Lost').length;
  return { AR, PROGRAMS, PLANS, STAGES, SLOTS, CAP: 3, L, pg, pl, iso, day, addDays, t12, niceDay, waNum, esc, daysTo, trials, saveTrials, members, saveMembers, addTrial, taken };
})();
