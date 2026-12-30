{
// ===== Dữ liệu =====
const CATS = window.HALO_CATS;
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const KEY = 'halo.v1';
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayNum = s => Math.round(new Date(s + 'T00:00:00').getTime() / 864e5);

let S = { role: '', sound: true, rate: 0.9, voice: '', theme: '', use: {}, fav: [], st: {}, streak: { last: '', n: 0 }, best: 0, points: 0, practice: 0, three: 0, custom: [], lessonDone: '' };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let P = [];
function buildPhrases() {
  P = window.HALO_PHRASES.concat(S.custom).map(([c, r, en, vi, say], i) => ({ id: en, c, r, en, vi, say: say || '', mine: i >= window.HALO_PHRASES.length }));
}
buildPhrases();
const byId = id => P.find(p => p.id === id);

// ===== Tiện ích =====
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROLE = { T: '<i class="ic ic-board"></i> Cô/thầy nói', S: '<i class="ic ic-cap"></i> Học sinh nói', B: '<i class="ic ic-people"></i> Ai cũng dùng' };
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#ffc83d', '#12705c', '#f0603f', '#7cc4ea', '#fff0bd'];
  box.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * .5}s"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 2400);
}
// Halo vẽ bằng SVG. r: T = cô giáo, S = học sinh, '' = Halo thường. mood: '', wave, yay, hm, sad, sick, shy, think
function haloSVG(r, mood, cls, prop = '', back = '') {
  const eye = (x, k) => mood === 'yay' ? `<path d="M${x - 15} 112q15-20 30 0" fill="none" stroke="#2b1d0e" stroke-width="7" stroke-linecap="round"/>`
    : `<g class="eye"><ellipse cx="${x}" cy="108" rx="18" ry="21" fill="#fff"/><g class="pup"><ellipse cx="${x + k}" cy="110" rx="11" ry="13" fill="#2b1d0e"/><circle cx="${x + k + 4}" cy="104" r="4.5" fill="#fff"/><circle cx="${x + k - 4}" cy="115" r="2" fill="#fff"/></g>${mood === 'sick' || mood === 'shy' ? `<path d="M${x - 19} 106a19 22 0 0 1 38 0z" fill="#f5b51b"/>` : ''}</g>`;
  const look = { shy: 5, think: 4, hm: -3, hold: 4 }[mood] || 0;
  const brow = { sad: ['M60 86l26-9', 'M140 86l-26-9'], shh: ['M62 78l26 5', 'M138 78l-26 5'], sick: ['M60 84l26-8', 'M140 84l-26-8'], shy: ['M62 82l24-6', 'M138 82l-24-6'], hm: ['M60 80l28 5', 'M112 74q14-9 28 0'], think: ['M62 80h26', 'M112 74q14-9 28 0'] }[mood] || ['M62 80q13-9 26-2', 'M138 80q-13-9-26-2'];
  const label = r === 'T' ? 'Halo đóng vai cô giáo' : r === 'S' ? 'Halo đóng vai học sinh' : 'Halo';
  return `<svg class="halo m-${mood || 'idle'} ${cls || ''}" viewBox="0 0 200 224" role="img" aria-label="${label}">
  <ellipse class="shadow" cx="100" cy="212" rx="52" ry="8" fill="#000" opacity=".18"/>
  ${back}<g class="all"><g class="ring"><ellipse cx="100" cy="24" rx="36" ry="9" fill="none" stroke="#ffe680" stroke-width="7"/><ellipse cx="100" cy="24" rx="36" ry="9" fill="none" stroke="#fffbe0" stroke-width="2.5"/></g>
  <path d="M82 196v12m-9 2h17M118 196v12m-7 2h17" stroke="#ee7a1a" stroke-width="7" stroke-linecap="round" fill="none"/>
  <g class="bod">${r === 'S' ? '<rect x="26" y="112" width="148" height="66" rx="24" fill="#3a86ff"/>' : ''}
  <path d="M88 58q-6-16 6-20 0 9 7 14 3-12 14-12-5 9 1 20z" fill="#f5b51b"/>
  <path d="M100 52c44 0 68 36 68 80 0 42-30 68-68 68s-68-26-68-68c0-44 24-80 68-80z" fill="#ffc83d"/><path d="M168 132c0 42-30 68-68 68-22 0-42-9-54-25 40 14 88-4 104-90 12 14 18 30 18 47z" fill="#f5b51b"/>
  <ellipse cx="100" cy="164" rx="42" ry="32" fill="#fff0bd"/>
  <ellipse class="chk" cx="54" cy="134" rx="${mood === 'shy' ? 15 : 11}" ry="8" fill="#ff7d6b" opacity=".6"/><ellipse class="chk" cx="146" cy="134" rx="${mood === 'shy' ? 15 : 11}" ry="8" fill="#ff7d6b" opacity=".6"/>
  ${eye(76, look)}${eye(124, look)}
  ${r === 'T' ? '<g fill="none" stroke="#23314f" stroke-width="5"><circle cx="76" cy="108" r="24"/><circle cx="124" cy="108" r="24"/><path d="M52 104l-14-4M148 104l14-4"/></g>' : ''}
  <path class="brow" d="${brow[0]}" stroke="#8a5207" stroke-width="6" stroke-linecap="round" fill="none"/><path class="brow" d="${brow[1]}" stroke="#8a5207" stroke-width="6" stroke-linecap="round" fill="none"/>
  <g class="mou"><path d="M85 134q15 34 30 0z" fill="#8c1f28"/><path d="M92 146q8 10 16 0-8-6-16 0z" fill="#ff8c94"/></g><path d="M82 134q18-17 36 0-18 10-36 0z" fill="#f47b20"/>
  ${mood === 'sick' ? '<g><path d="M110 138l26 12" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M122 144l14 6" stroke="#e5342f" stroke-width="4" stroke-linecap="round"/></g>' : ''}
  ${mood === 'sad' ? '<path class="tear" d="M58 128q-8 12 0 15 8-3 0-15z" fill="#5ab8ff"/>' : ''}
  ${r === 'T' ? '<path d="M56 176q44 26 88 0l-3 13q-41 22-82 0z" fill="#1f6feb"/><path d="M100 188l-19-9v20zM100 188l19-9v20z" fill="#e5342f"/><circle cx="100" cy="189" r="5" fill="#b3201c"/>' : r === 'S' ? '<path d="M52 172q48 30 96 0l-4 14q-44 24-88 0z" fill="#e5342f"/><path d="M98 188l-17 24 17-4zM102 188l17 24-17-4z" fill="#e5342f"/><circle cx="100" cy="189" r="7" fill="#b3201c"/>' : ''}
  <g class="wl"><path d="M40 128c-22 8-30 34-20 52 6 4 9-2 9-6 3 6 10 5 10-1 5 3 10-1 9-8z" fill="#f0a912"/></g>
  <g class="wr">${r === 'T' ? '<path d="M176 168l16-74" stroke="#8a4f22" stroke-width="6" stroke-linecap="round"/>' : ''}<path d="M160 128c22 8 30 34 20 52-6 4-9-2-9-6-3 6-10 5-10-1-5 3-10-1-9-8z" fill="#f0a912"/></g>${prop}</g></g>
  ${mood === 'hm' || mood === 'think' ? '<text class="qm" x="164" y="60" font-size="46" font-weight="900" fill="#ffc83d" stroke="#8a5207" stroke-width="2">?</text>' : ''}
  ${mood === 'yay' ? [[22, 60], [176, 52], [184, 118], [10, 122]].map(([x, y], n) => `<path class="spark" style="animation-delay:${n * .12}s" d="M${x} ${y - 12}l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#fff3a6" stroke="#f0a912"/>`).join('') : ''}</svg>`;
}
const MASCOT = haloSVG('', 'wave', 'mas');
// Mỗi nhóm câu là một tranh Halo đang làm đúng việc đó
const ART = {
  hello: () => haloSVG('', 'wave', 'st'),
  order: () => haloSVG('T', 'shh', 'st', '', '<path d="M-44 108h62a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14h-2l6 14-22-14h-44a14 14 0 0 1-14-14v-26a14 14 0 0 1 14-14z" fill="#fff"/><text x="-13" y="146" text-anchor="middle" font-size="31" font-weight="800" fill="#12564a" font-family="Baloo 2,Nunito,sans-serif">Shh!</text>'),
  book: () => haloSVG('', 'read', 'st', '<path d="M100 160q-26-16-58-8v46q32-8 58 8 26-16 58-8v-46q-32-8-58 8z" fill="#12705c"/><path d="M100 156q-24-14-52-7v42q28-6 52 7z" fill="#fff"/><path d="M100 156q24-14 52-7v42q-28-6-52 7z" fill="#e9f3ef"/><path d="M58 162q16-2 32 5M58 174q16-2 32 5M142 162q-16-2-32 5M142 174q-16-2-32 5" stroke="#9cc4b7" stroke-width="4" stroke-linecap="round" fill="none"/>'),
  lesson: () => haloSVG('', 'hold', 'st', '<g transform="translate(-14 -2) rotate(24 168 120)"><path d="M158 74h20v84h-20z" fill="#f0603f"/><path d="M165 74h7v84h-7z" fill="#ff8a6b"/><path d="M158 158h20l-10 22z" fill="#ffe3b8"/><path d="M164 171h8l-4 9z" fill="#2b1d0e"/><path d="M158 62q10-8 20 0v12h-20z" fill="#ffb3a0"/></g><path transform="translate(-14 -2)" d="M150 138q18-8 30 4 4 12-8 15-16 4-24-7z" fill="#f0a912"/>'),
  group: () => haloSVG('S', '', 'st two') + haloSVG('', 'wave', 'st two b'),
  praise: () => haloSVG('', 'yay', 'st', '<path d="M84 158l16 18 16-18" stroke="#f0603f" stroke-width="9" fill="none"/><circle cx="100" cy="184" r="17" fill="#fff" stroke="#f0603f" stroke-width="5"/><path d="M100 173l3.4 7 7.6 1-5.600 5.400 1.400 7.600-6.800-3.700-6.800 3.700 1.400-7.600-5.600-5.400 7.600-1z" fill="#ffb81f"/>'),
  ask: () => haloSVG('S', 'ask', 'st'),
  answer: () => haloSVG('', 'think', 'st'),
  feel: () => haloSVG('', 'sick', 'st'),
  end: () => haloSVG('S', 'wave', 'st', '', '<path d="M-6 128l46-40 46 40v84h-80v-84z" fill="#fff"/><path d="M-14 134l54-48 54 48" fill="none" stroke="#f0603f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'),
  out: () => haloSVG('', 'hold', 'st', '<g transform="translate(-22 -18)"><circle cx="164" cy="182" r="30" fill="#fff" stroke="#23314f" stroke-width="4"/><path d="M164 168l13 9-5 15h-16l-5-15z" fill="#23314f"/><path d="M164 168v-15M177 177l15-5M172 192l9 13M156 192l-9 13M151 177l-15-5" stroke="#23314f" stroke-width="4"/></g>'),
  subj: () => haloSVG('T', '', 'st', '<rect x="40" y="152" width="120" height="54" rx="8" fill="#b9793f"/><rect x="47" y="159" width="106" height="40" rx="4" fill="#12564a"/><text x="100" y="189" text-anchor="middle" font-size="28" font-weight="900" fill="#fff" font-family="Baloo 2,Nunito,sans-serif">1+2=3</text>')
};
const art = id => (ART[id] || ART.hello)();
// Âm báo ngắn, tắt theo nút Loa
let AC = null;
function sfx(k) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume?.();
    ({ ok: [660, 880, 1175], no: [300, 230], tap: [520], win: [523, 659, 784, 1047] }[k]).forEach((f, n) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + n * .09;
      o.type = k === 'no' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .2);
    });
  } catch (e) {}
}

// ===== Giọng đọc =====
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); } catch (e) { voices = []; } }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() { return voices.find(v => v.name === S.voice) || voices.find(v => /en[-_]US/i.test(v.lang) && /natural/i.test(v.name)) || voices.find(v => /en[-_]US/i.test(v.lang) && /google|samantha|female/i.test(v.name)) || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0]; }
function speak(text, slow, force, opt = {}) {
  if (!S.sound && !force) return;
  if (!('speechSynthesis' in window)) { toast('Máy này chưa hỗ trợ đọc tiếng Anh'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[\/]/g, ', '));
  const v = pickVoice(); if (v) u.voice = v;
  u.lang = v ? v.lang : 'en-US';
  u.rate = slow ? 0.6 : S.rate; if (opt.pitch) u.pitch = opt.pitch; if (opt.end) u.onend = opt.end;
  speechSynthesis.speak(u);
}
function used(id) { S.use[id] = (S.use[id] || 0) + 1; save(); }

// ===== Nhận dạng giọng nói =====
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const UA = navigator.userAgent;
const IN_APP = /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|TikTok/i.test(UA);
const IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// ----- Hộp thoại -----
function dlg(html, buttons) {
  closeDlg();
  const d = document.createElement('div'); d.className = 'dlg'; d.id = 'dlg';
  d.innerHTML = `<div class="dlgc" role="dialog" aria-modal="true">${html}<div class="dlgb">${buttons.map((b, i) => `<button class="cta ${i ? 'g' : ''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
  d.querySelector('.dlgb').onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = buttons[+b.dataset.i][1]; if (!buttons[+b.dataset.i][2]) closeDlg(); f && f(); };
  document.body.appendChild(d);
}
function closeDlg() { document.getElementById('dlg')?.remove(); }
const HELP = {
  inapp: ['Đang mở trong Zalo hoặc Facebook', 'Trình duyệt bên trong Zalo, Facebook, Messenger <b>không cho dùng micro</b>.<br>Bấm nút <b>⋯</b> hoặc <b>⋮</b> ở góc trên → chọn <b>Mở bằng trình duyệt</b> (Chrome hoặc Safari), rồi thử lại.'],
  nosr: IOS
    ? ['iPhone chưa nhận được giọng nói', 'Hãy mở link bằng <b>Safari</b> (không mở từ biểu tượng trên màn hình chính).<br>Vào <b>Cài đặt → Cài đặt chung → Bàn phím → bật Đọc chính tả</b>, rồi thử lại.']
    : ['Trình duyệt chưa hỗ trợ nhận giọng nói', 'Hãy mở link bằng <b>Google Chrome</b>. Samsung Internet, Cốc Cốc và một số trình duyệt khác chưa nhận được giọng nói.'],
  denied: ['Chưa cho phép dùng micro', IOS
    ? 'Vào <b>Cài đặt → Safari → Micro</b> → chọn <b>Cho phép</b>, rồi tải lại trang.'
    : 'Bấm biểu tượng <b>ổ khóa</b> hoặc <b>ⓘ</b> cạnh địa chỉ trang → <b>Quyền</b> → <b>Micrô</b> → <b>Cho phép</b>.<br>Nếu đã cài app ra màn hình chính: giữ biểu tượng app → <b>Thông tin ứng dụng</b> → <b>Quyền</b> → <b>Micrô</b> → <b>Cho phép</b>.'],
  network: ['Cần có mạng', 'Nhận giọng nói cần Internet. Hãy bật <b>Wi-Fi hoặc 4G</b> rồi thử lại.'],
  audio: ['Không mở được micro', 'Micro đang bận (cuộc gọi Zalo, ghi âm…) hoặc máy không có micro. Tắt ứng dụng đang dùng micro rồi thử lại.'],
  nospeech: ['Chưa nghe thấy giọng nói', 'Bấm <i class="ic ic-mic"></i>, chờ hiện <b>“Đang nghe…”</b> rồi nói <b>to, rõ</b>, để điện thoại gần miệng.']
};
function help(kind, target, onText) {
  const [t, m] = HELP[kind];
  const btns = [['Đã hiểu']];
  if (target && kind !== 'nospeech') btns.unshift(['<i class="ic ic-mic"></i> Ghi âm rồi tự nghe lại', () => recordFallback(target, onText)]);
  if (kind === 'nospeech') btns.unshift(['Thử lại', () => retry && retry()]);
  dlg(`<div class="dlgi"><i class="ic ic-warn"></i></div><h2>${t}</h2><p>${m}</p>`, btns);
}
let retry = null;
// ----- Nhận giọng nói -----
function listen(lang, btn, onText, target, choices) {
  retry = () => listen(lang, btn, onText, target, choices);
  if (IN_APP) return help('inapp', target, onText);
  if (!SR) return help('nosr', target, onText);
  window.speechSynthesis?.cancel();
  let r; try { r = new SR(); } catch (e) { return help('nosr', target, onText); }
  r.lang = lang; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
  let finalAlts = null, interim = '', err = '';
  dlg(`<div class="lis"><div class="pulse"><i class="ic ic-mic"></i></div><h2>Đang nghe… hãy nói</h2>${choices ? `<p>Nói một trong các câu:</p>${choices.map(c => `<p><b>${esc(c)}</b></p>`).join('')}` : target ? `<p class="en">${esc(target)}</p>` : '<p>Nói bằng tiếng Việt, vd: “mở sách”</p>'}<p class="sub" id="interim">&nbsp;</p></div>`, [['Xong', () => { try { r.stop(); } catch (e) {} }, true]]);
  r.onresult = e => {
    const res = e.results[e.results.length - 1];
    interim = res[0].transcript; const el = document.getElementById('interim'); if (el) el.textContent = interim;
    if (res.isFinal) finalAlts = Array.from(res).map(a => a.transcript);
  };
  r.onerror = e => { err = e.error; };
  r.onend = () => {
    btn && btn.classList.remove('rec'); closeDlg();
    const alts = finalAlts || (interim ? [interim] : null);
    if (alts) return onText(alts);
    const kind = { 'not-allowed': 'denied', 'service-not-allowed': IOS ? 'nosr' : 'denied', 'network': 'network', 'audio-capture': 'audio', 'language-not-supported': 'nosr', 'aborted': '' }[err];
    if (kind !== '') help(kind || 'nospeech', target, onText);
  };
  btn && btn.classList.add('rec');
  try { r.start(); } catch (e) { btn && btn.classList.remove('rec'); closeDlg(); help('audio', target, onText); }
}
// ----- Dự phòng: ghi âm và tự nghe lại -----
async function recordFallback(target, onText) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return dlg(`<h2>Máy chưa ghi âm được</h2><p>Hãy nghe mẫu rồi tự nói theo nhiều lần nhé.</p>`, [['Đã hiểu']]);
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { return help(e.name === 'NotAllowedError' ? 'denied' : 'audio'); }
  const chunks = []; const mr = new MediaRecorder(stream);
  mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  mr.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
    const a = new Audio(url);
    dlg(`<h2>Nghe lại giọng của em</h2><p class="en">${esc(target)}</p><p>So sánh với giọng mẫu rồi tự chấm nhé.</p>`, [
      ['▶ Nghe giọng em', () => { a.currentTime = 0; a.play().catch(() => {}); }, true],
      ['<i class="ic ic-sound"></i> Nghe mẫu', () => speak(target, false, true), true],
      ['<i class="ic ic-like"></i> Em nói tốt rồi', () => onText && onText([target])],
      ['Ghi âm lại', () => recordFallback(target, onText)]
    ]);
  };
  mr.start();
  dlg(`<div class="lis"><div class="pulse">⏺</div><h2>Đang ghi âm… hãy nói</h2><p class="en">${esc(target)}</p></div>`, [['Dừng ghi âm', () => { if (mr.state !== 'inactive') mr.stop(); }]]);
  setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, 8000);
}
function grade(target, alts) {
  const tw = norm(target).split(' ').filter(Boolean);
  let best = null;
  for (const a of alts) {
    const hw = norm(a).split(' ').filter(Boolean);
    // LCS để đánh dấu từ nói đúng
    const m = tw.length, n = hw.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = tw[i] === hw[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    const ok = new Array(m).fill(false); let i = 0, j = 0;
    while (i < m && j < n) { if (tw[i] === hw[j]) { ok[i] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
    const score = m ? ok.filter(Boolean).length / m : 0;
    if (!best || score > best.score) best = { score, ok, heard: a };
  }
  best.stars = best.score >= 0.9 ? 3 : best.score >= 0.6 ? 2 : best.score > 0.25 ? 1 : 0;
  best.words = target.split(/\s+/);
  return best;
}
function gradeHTML(g) {
  // ghép từ gốc với cờ đúng/sai theo thứ tự từ đã chuẩn hóa
  let k = 0;
  const html = g.words.map(w => { const parts = norm(w).split(' ').filter(Boolean); if (!parts.length) return esc(w); const good = parts.every(() => g.ok[k++]); return `<span class="w ${good ? 'ok' : 'no'}">${esc(w)}</span>`; }).join(' ');
  return `<div class="stars">${'★'.repeat(g.stars)}${'☆'.repeat(3 - g.stars)}</div><div class="heard">${html}</div><div class="sub">Máy nghe được: “${esc(g.heard)}”</div><b>${['Thử lại nhé, em làm được mà!', 'Cố lên! Nghe lại rồi nói chậm nhé.', 'Khá lắm! Gần đúng rồi.', 'Tuyệt vời! Perfect!'][g.stars]}</b>`;
}

// ===== Ôn tập ngắt quãng =====
function mark(id, good) {
  const s = S.st[id] || { ok: 0, fail: 0, due: '', box: 0 };
  if (good) { s.ok++; s.box = Math.min(s.box + 1, 5); } else { s.fail++; s.box = 0; }
  const d = new Date(); d.setDate(d.getDate() + [0, 1, 2, 4, 7, 15][s.box]);
  s.due = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  S.st[id] = s; save();
}
const learned = () => Object.values(S.st).filter(s => s.box >= 2).length;
function dailySet() {
  const t = today();
  const due = P.filter(p => S.st[p.id] && S.st[p.id].due <= t).sort((a, b) => S.st[a.id].box - S.st[b.id].box);
  const pref = S.role === 'teacher' ? ['T', 'B', 'S'] : ['S', 'B', 'T'];
  const fresh = P.filter(p => !S.st[p.id]).sort((a, b) => pref.indexOf(a.r) - pref.indexOf(b.r));
  return due.slice(0, 2).concat(fresh).slice(0, 5);
}
function bumpStreak() {
  const t = today(); if (S.streak.last === t) return;
  S.streak.n = S.streak.last && dayNum(t) - dayNum(S.streak.last) === 1 ? S.streak.n + 1 : 1;
  S.streak.last = t; save();
}
const streakNow = () => (S.streak.last && dayNum(today()) - dayNum(S.streak.last) <= 1) ? S.streak.n : 0;

// ===== Thẻ câu =====
function cardHTML(p, i) {
  const c = CAT[p.c] || CATS[0];
  const fav = S.fav.includes(p.id);
  return `<div class="card" style="--c:${c.color}" data-i="${i}">
    <button class="tap" data-act="play"><span class="en">${esc(p.en)}</span><span class="vi">${esc(p.vi)}</span></button>
    <div class="more">${p.say ? `<span class="say">Cách đọc: ${esc(p.say)}</span>` : ''}<div class="acts"><button class="ib" data-act="slow"><i class="ic ic-slow"></i> Chậm</button><button class="ib" data-act="zoom"><i class="ic ic-expand"></i> Phóng to</button><button class="ib ${fav ? 'on' : ''}" data-act="fav">${fav ? '<i class="ic ic-star"></i> Đã lưu' : '<i class="ic ic-staro"></i> Lưu'}</button></div></div>
  </div>`;
}
function bindCards(root, list) {
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const card = b.closest('.card'); const p = list[+card.dataset.i]; if (!p) return;
    const a = b.dataset.act;
    if (a === 'play') { root.querySelectorAll('.playing').forEach(x => x !== card && x.classList.remove('playing')); card.classList.add('playing'); S.sound ? speak(p.en) : openZoom(list, +card.dataset.i); used(p.id); }
    if (a === 'slow') { speak(p.en, true, true); used(p.id); }
    if (a === 'zoom') { openZoom(list, +card.dataset.i); used(p.id); }
    if (a === 'fav') { const k = S.fav.indexOf(p.id); k < 0 ? S.fav.push(p.id) : S.fav.splice(k, 1); save(); b.classList.toggle('on', k < 0); b.innerHTML = k < 0 ? '<i class="ic ic-star"></i> Đã lưu' : '<i class="ic ic-staro"></i> Lưu'; toast(k < 0 ? 'Đã lưu vào “Của tôi”' : 'Đã bỏ lưu'); }
  };
}
function openSheet(title, list) {
  $('#sheetTitle').textContent = title;
  const body = $('#sheetBody');
  body.innerHTML = list.length ? list.map(cardHTML).join('') : '<p class="empty">Chưa tìm thấy câu phù hợp. Thử từ khác nhé.</p>';
  bindCards(body, list);
  $('#sheet').hidden = false; $('#sheet').scrollTop = 0;
}
$('#sheetClose').onclick = () => { $('#sheet').hidden = true; if (cur === 'home') render(); };

// ===== Phóng to =====
let zList = [], zI = 0;
function openZoom(list, i) { zList = list; zI = i; drawZoom(); $('#zoom').hidden = false; try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (e) {} }
function drawZoom() { const p = zList[zI]; if (!p) return; $('#zoomIn').innerHTML = `<span class="en">${esc(p.en)}</span><span class="vi">${esc(p.vi)}</span>${p.say ? `<span class="say"><i class="ic ic-chat"></i> ${esc(p.say)}</span>` : ''}`; }
const zGo = d => { zI = (zI + d + zList.length) % zList.length; drawZoom(); };
$('#zoomClose').onclick = () => { $('#zoom').hidden = true; try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {} };
$('#zPrev').onclick = () => zGo(-1); $('#zNext').onclick = () => zGo(1);
$('#zSay').onclick = () => speak(zList[zI].en, false, true);
$('#zSlow').onclick = () => speak(zList[zI].en, true, true);
{ let x0 = null; const z = $('#zoom'); z.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); z.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) zGo(dx < 0 ? 1 : -1); x0 = null; }); }
addEventListener('keydown', e => { if ($('#zoom').hidden) return; if (e.key === 'ArrowRight') zGo(1); if (e.key === 'ArrowLeft') zGo(-1); if (e.key === 'Escape') $('#zoomClose').click(); });

// ===== Tìm kiếm =====
function search(q) {
  const t = norm(q).split(' ').filter(w => w.length > 1 && !['em', 'cac', 'ca', 'nhe', 'nao', 'di', 'la', 'thi'].includes(w));
  if (!t.length) return [];
  return P.map(p => { const hay = norm(p.vi + ' ' + p.en + ' ' + (CAT[p.c]?.long || '')); const s = t.filter(w => hay.includes(w)).length; return { p, s }; })
    .filter(x => x.s > 0).sort((a, b) => b.s - a.s || (S.use[b.p.id] || 0) - (S.use[a.p.id] || 0)).slice(0, 20).map(x => x.p);
}

// ===== Màn hình =====
let cur = 'home';
const view = $('#view');
function setTab(t) { F = null; R = null; V = null; document.body.classList.remove('focus'); cur = t; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('#sheet').hidden = true; render(); scrollTo(0, 0); wake(); }
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); };
function render() { window.speechSynthesis?.cancel(); if (!S.role) return welcome(); (({ home: S.role === 'teacher' ? teacherHome : studentHome, words: teacherHome, lib, speak: speakTab, game: gameTab, me })[cur] || teacherHome)(); }

function welcome() {
  $('#tabs').style.display = 'none';
  view.innerHTML = `<div class="welcome">${MASCOT}<h1>Xin chào! Mình là Halo</h1><p class="sub">Cùng nói tiếng Anh trong lớp mỗi ngày nhé. Bạn là ai?</p>
  <button class="roleBtn" data-r="teacher" data-t="mint"><span>${haloSVG('T', '', 'st')}</span><div>Tôi là Giáo viên<small>Câu dùng ngay khi đang giảng bài</small></div></button>
  <button class="roleBtn" data-r="student" data-t="sun"><span>${haloSVG('S', 'wave', 'st')}</span><div>Tôi là Học sinh<small>Học 5 phút mỗi ngày, luyện nói, chơi trò chơi</small></div></button>
  <p class="sub">Có thể đổi lại trong mục “Của tôi”.</p></div>`;
  view.querySelectorAll('.roleBtn').forEach(b => b.onclick = () => { S.role = b.dataset.r; save(); $('#tabs').style.display = ''; applyRole(); setTab('home'); });
}
function applyRole() {
  const tabs = S.role === 'teacher' ? [['home', '<i class="ic ic-board"></i>', 'Lên lớp'], ['speak', '<i class="ic ic-mic"></i>', 'Tự luyện'], ['me', '<i class="ic ic-star"></i>', 'Của tôi']] : [['home', '<i class="ic ic-star"></i>', 'Học 5 phút'], ['words', '<i class="ic ic-chat"></i>', 'Câu nói'], ['game', '<i class="ic ic-pad"></i>', 'Trò chơi'], ['me', '<i class="ic ic-star"></i>', 'Của tôi']];
  $('#tabs').style.gridTemplateColumns = `repeat(${tabs.length},minmax(0,1fr))`;
  $('#tabs').innerHTML = tabs.map(([t, i, n]) => `<button data-tab="${t}"><span>${i}</span><i>${n}</i></button>`).join('');
}

function pickOfDay(filter) { const l = P.filter(filter); return l[dayNum(today()) % l.length]; }

let showAll = false;
function teacherHome() {
  const top = Object.entries(S.use).sort((a, b) => b[1] - a[1]).map(([id]) => byId(id)).filter(Boolean).slice(0, 4);
  const cats = showAll ? CATS : CATS.filter(c => c.main);
  view.innerHTML = `
  <div class="hero"><div><h1>Nói tiếng Việt, Halo nói tiếng Anh</h1><button class="bigbtn y" id="vnm">${rpMic} Bấm để nói</button></div>${haloSVG('T', '', 'hh')}</div>
  <div class="search over"><input id="q" type="search" placeholder="Tìm câu có sẵn, vd: mở sách" aria-label="Tìm câu"></div>
  ${top.length >= 3 ? `<section><h3>Hay dùng</h3><div class="row" id="quick">${top.map((p, i) => `<button class="chip" style="--c:${CAT[p.c].color}" data-i="${i}">${esc(p.en)}</button>`).join('')}</div></section>` : ''}
  <div class="grid">${cats.map(c => `<button class="tile" style="--c:${c.color}" data-c="${c.id}" data-t="${c.tint}"><b>${esc(c.name)}</b>${art(c.id)}</button>`).join('')}</div>
  <div class="btns"><button class="bigbtn g" id="more">${showAll ? 'Thu gọn' : 'Xem thêm tình huống'}</button></div>`;
  const qk = $('#quick'); if (qk) qk.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const p = top[+b.dataset.i]; S.sound ? speak(p.en) : openZoom(top, +b.dataset.i); used(p.id); };
  view.querySelector('.grid').onclick = e => { const b = e.target.closest('.tile'); if (!b) return; const c = CAT[b.dataset.c]; const me = S.role === 'teacher' ? 'T' : 'S'; const l = P.filter(p => p.c === c.id).sort((a, b) => (a.r === me ? 0 : 1) - (b.r === me ? 0 : 1)); openSheet(c.long, l); };
  $('#more').onclick = () => { showAll = !showAll; teacherHome(); };
  const go = () => { const v = $('#q').value.trim(); if (v) openSheet('Kết quả: “' + v + '”', search(v)); };
  $('#q').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#q').onsearch = go;
  $('#vnm').onclick = () => { vnHome(); $('#vm').click(); };
}

// ===== Học sinh: lộ trình + bài học từng bước =====
const OFF = [0, 56, 80, 56, 0, -56, -80, -56];
function catProgress(c) { const l = P.filter(p => p.c === c); return [l.filter(p => S.st[p.id] && S.st[p.id].box >= 2).length, l.length]; }
function studentHome() {
  const n = streakNow(), doneToday = S.lessonDone === today();
  view.innerHTML = `<div class="sstat"><span><i class="ic ic-flame"></i> <b>${n}</b> ngày</span><span><i class="ic ic-star"></i> <b>${S.points}</b> điểm</span></div>
  <div class="unit"><div><b>${doneToday ? 'Hôm nay đã học xong!' : 'Bài học hôm nay'}</b><p>${doneToday ? 'Học thêm để giữ phong độ nhé' : '5 câu · khoảng 5 phút'}</p></div><button class="cta y" id="today">${doneToday ? 'HỌC THÊM' : 'BẮT ĐẦU'}</button></div>
  ${rpBanner()}
  <div class="path">${CATS.map((c, i) => { const [a, t] = catProgress(c.id); const full = a >= t; return `<div class="node" style="--x:${OFF[i % 8]}px"><button class="dot ${full ? 'full' : ''}" data-t="${c.tint}" data-c="${c.id}" aria-label="${esc(c.long)}">${art(c.id)}${full ? '<i class="ic ic-crown"></i>' : ''}</button><span>${esc(c.name)}</span><small>${a}/${t}</small></div>`; }).join('')}</div>`;
  bindBanner();
  $('#today').onclick = () => startLesson(dailySet());
  view.querySelector('.path').onclick = e => { const b = e.target.closest('.dot'); if (!b) return; const want = S.role === 'teacher' ? 'T' : 'S';
    const l = P.filter(p => p.c === b.dataset.c).sort((x, y) => ((S.st[x.id]?.box || 0) - (S.st[y.id]?.box || 0)) || ((x.r === want ? 0 : 1) - (y.r === want ? 0 : 1)));
    startLesson(l.slice(0, 5)); };
}
function quizSteps(list, k) {
  const out = [], kinds = ['listen', 'pick', 'order'];
  shuffle(list).slice(0, k).forEach((p, i) => { let m = kinds[i % 3]; if (m === 'order' && p.en.split(' ').length < 3) m = 'listen'; out.push({ t: m, p }); });
  return out;
}
function startLesson(list) {
  if (!list.length) return toast('Chưa có câu nào');
  startFocus(list.map(p => ({ t: 'learn', p })).concat(quizSteps(list, Math.min(4, list.length))), true);
}
function startGame(m) {
  let pool = P.filter(p => p.en.split(' ').length <= 7);
  if (m === 'order') pool = pool.filter(p => p.en.split(' ').length >= 3);
  startFocus(shuffle(pool).slice(0, 8).map(p => ({ t: m, p })), false);
}
function gameTab() {
  view.innerHTML = `<h1>Trò chơi</h1><p class="sub">Điểm cao nhất: <b>${S.best}</b></p>
  <div class="modes">
    <button class="mode" data-m="listen" data-t="sky"><span><i class="ic ic-ear"></i></span><div><b>Nghe và chọn nghĩa</b></div></button>
    <button class="mode" data-m="pick" data-t="sun"><span><i class="ic ic-abc"></i></span><div><b>Chọn câu tiếng Anh</b></div></button>
    <button class="mode" data-m="order" data-t="peach"><span><i class="ic ic-puzzle"></i></span><div><b>Xếp từ thành câu</b></div></button>
  </div>`;
  view.querySelector('.modes').onclick = e => { const b = e.target.closest('.mode'); if (b) startGame(b.dataset.m); };
}

let F = null;
function startFocus(steps, isLesson) { F = { steps, i: 0, good: 0, total: steps.filter(s => s.t !== 'learn').length, isLesson, sel: null, checked: false, picked: [] }; document.body.classList.add('focus'); scrollTo(0, 0); drawFocus(); }
function endFocus() { F = null; document.body.classList.remove('focus'); render(); }
function drawFocus() {
  const st = F.steps[F.i], p = st.p;
  F.sel = null; F.checked = false; F.picked = [];
  view.innerHTML = `<div class="ftop"><button class="fx" id="fx" aria-label="Thoát">✕</button><div class="bar"><i style="width:${F.i / F.steps.length * 100}%"></i></div></div>
  <div class="fbody" id="fb"></div><div class="ffoot" id="ff"><div class="fmsg" id="fm"></div><button class="cta" id="fgo"></button></div>`;
  $('#fx').onclick = endFocus;
  const fb = $('#fb'), go = $('#fgo');
  const sayBtns = `<div class="spk"><button class="sq" id="p1" aria-label="Nghe"><i class="ic ic-sound"></i></button><button class="sq sm" id="p2" aria-label="Nghe chậm"><i class="ic ic-slow"></i></button></div>`;
  const bindSay = () => { $('#p1').onclick = () => speak(p.en, false, true); $('#p2').onclick = () => speak(p.en, true, true); };
  if (st.t === 'learn') {
    fb.innerHTML = `<h2>Câu mới</h2>${sayBtns}<p class="en">${esc(p.en)}</p><p class="vi">${esc(p.vi)}</p><p class="say">${esc(p.say)}</p>
    <div class="btns"><button class="mic" id="lm" style="width:72px;height:72px;font-size:30px" aria-label="Nói"><i class="ic ic-mic"></i></button></div><p class="sub" id="lr">Bấm <i class="ic ic-mic"></i> và nói theo</p>`;
    bindSay(); setTimeout(() => speak(p.en, false, true), 250);
    $('#lm').onclick = () => listen('en-US', $('#lm'), alts => { const g = grade(p.en, alts); $('#lr').innerHTML = gradeHTML(g); afterSpeak(g); if (g.stars >= 2) mark(p.id, true); }, p.en);
    go.textContent = 'TIẾP TỤC'; go.onclick = nextStep; return;
  }
  go.textContent = 'KIỂM TRA'; go.disabled = true;
  if (st.t === 'listen' || st.t === 'pick') {
    const opts = st.opts || (st.opts = shuffle([p].concat(shuffle(P.filter(x => x.id !== p.id && x.vi !== p.vi)).slice(0, 3))));
    fb.innerHTML = st.t === 'listen' ? `<h2>Nghe và chọn nghĩa đúng</h2>${sayBtns}` : `<h2>Chọn câu tiếng Anh đúng</h2><p class="prompt">${esc(p.vi)}</p>`;
    fb.insertAdjacentHTML('beforeend', `<div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(st.t === 'listen' ? o.vi : o.en)}</button>`).join('')}</div>`);
    if (st.t === 'listen') { bindSay(); setTimeout(() => speak(p.en, false, true), 250); }
    fb.querySelector('.opts').onclick = e => { const b = e.target.closest('.opt'); if (!b || F.checked) return; fb.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); F.sel = opts[+b.dataset.i]; go.disabled = false; if (st.t === 'pick') speak(F.sel.en); };
    go.onclick = () => check(F.sel === p, st.t === 'listen' ? p.vi : p.en);
  } else {
    const words = p.en.split(/\s+/), pool = st.pool || (st.pool = shuffle(words.map((w, i) => ({ w, i }))));
    fb.innerHTML = `<h2>Xếp thành câu</h2><p class="prompt">${esc(p.vi)}</p><div class="words slot" id="ans"></div><div class="words" id="pool"></div>`;
    const draw = () => {
      $('#ans').innerHTML = F.picked.map((o, k) => `<button class="wd" data-k="${k}">${esc(o.w)}</button>`).join('');
      $('#pool').innerHTML = pool.map((o, k) => `<button class="wd ${F.picked.includes(o) ? 'gone' : ''}" data-k="${k}">${esc(o.w)}</button>`).join('');
      go.disabled = F.picked.length !== words.length;
    };
    $('#pool').onclick = e => { const b = e.target.closest('.wd'); if (!b || F.checked || b.classList.contains('gone')) return; F.picked.push(pool[+b.dataset.k]); draw(); };
    $('#ans').onclick = e => { const b = e.target.closest('.wd'); if (!b || F.checked) return; F.picked.splice(+b.dataset.k, 1); draw(); };
    draw();
    go.onclick = () => check(F.picked.map(o => o.w).join(' ') === p.en, p.en);
  }
}
function check(ok, answer) {
  const st = F.steps[F.i]; F.checked = true; mark(st.p.id, ok);
  if (ok) { F.good++; S.points += 10; save(); }
  const ff = $('#ff'); ff.classList.add(ok ? 'good' : 'bad');
  sfx(ok ? 'ok' : 'no'); ff.insertAdjacentHTML('beforeend', haloSVG('', ok ? 'yay' : 'sad', 'peek'));
  $('#fm').innerHTML = ok ? `<b>${['Tuyệt vời!', 'Chính xác!', 'Giỏi lắm!'][F.i % 3]}</b>` : `<b>Chưa đúng rồi</b><span>Đáp án: ${esc(answer)}</span>`;
  view.querySelectorAll('.opt').forEach(b => { if (b.classList.contains('sel')) b.classList.add(ok ? 'right' : 'wrong'); if (st.opts && st.opts[+b.dataset.i] === st.p) b.classList.add('right'); });
  speak(st.p.en, false, true);
  const go = $('#fgo'); go.textContent = 'TIẾP TỤC'; go.onclick = nextStep;
}
function nextStep() {
  F.i++;
  if (F.i < F.steps.length) { scrollTo(0, 0); return drawFocus(); }
  const pct = F.total ? Math.round(F.good / F.total * 100) : 100;
  if (F.isLesson) { S.points += 10; S.lessonDone = today(); } else if (F.good * 10 > S.best) S.best = F.good * 10;
  bumpStreak(); save(); if (pct >= 60) confetti();
  view.innerHTML = `<div class="fend">${haloSVG('', pct >= 50 ? 'yay' : 'wave', 'mas')}<h1>${pct >= 80 ? 'Xuất sắc!' : pct >= 50 ? 'Hoàn thành!' : 'Cố lên nhé!'}</h1>
  <div class="ends"><div><small>Điểm</small><b>+${F.good * 10 + (F.isLesson ? 10 : 0)}</b></div><div><small>Chính xác</small><b>${pct}%</b></div><div><small>Chuỗi ngày</small><b><i class="ic ic-flame"></i> ${streakNow()}</b></div></div></div>
  <div class="ffoot"><button class="cta" id="fdone">TIẾP TỤC</button></div>`;
  $('#fdone').onclick = endFocus;
}
function afterSpeak(g) { S.practice++; if (g.stars === 3) { S.three++; confetti(); } S.points += g.stars; bumpStreak(); save(); }

// ===== Halo nhập vai =====
const RP = window.HALO_RP || [];
let rpRole = '', R = null;
const rpBanner = () => `<button class="mode rpgo" id="rpgo">${haloSVG(S.role === 'teacher' ? 'S' : 'T', '')}<div><b>Trò chuyện với Halo</b><small>${S.role === 'teacher' ? 'Halo đóng vai học sinh' : 'Halo đóng vai cô giáo'}</small></div></button>`;
const bindBanner = () => { $('#rpgo').onclick = () => { rpRole = S.role === 'teacher' ? 'S' : 'T'; rpMenu(); }; };
const rpMic = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
// Halo nói: miệng cử động trong lúc đọc câu
function rpSay(t) {
  const h = view.querySelector('.rpb .halo'); if (!h) return;
  clearTimeout(rpSay.t); h.classList.add('talk'); const stop = () => h.classList.remove('talk');
  rpSay.t = setTimeout(stop, 500 + t.length * 75);
  speak(t, false, true, { pitch: R?.c.r === 'S' || (!R && rpRole === 'S') ? 1.5 : 1.15, end: stop });
}
// Đọc câu người dùng vừa chọn, xong thì Halo đáp lại
function rpReply(mine, line) { const h = view.querySelector('.rpb .halo'); speak(mine, false, true, { end: () => { if (h && h.isConnected) rpSay(line); } }); }
const rpBG = door => `<svg class="rbg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="300" fill="#ffe3ad"/><path d="M0 246h400v54H0z" fill="#d08a4a"/><path d="M0 246h400v7H0z" fill="#a9652c"/><path d="M60 253l-34 47M170 253l-12 47M270 253l14 47M352 253l38 47" stroke="#b87438" stroke-width="3"/>
  ${door ? '<path d="M18 84h112v162H18z" fill="#a9652c"/><path d="M28 94h92v152H28z" fill="#8fd6ff"/><path d="M28 206q30-24 58-6t34-4v50H28z" fill="#6cc04a"/><circle cx="52" cy="122" r="13" fill="#ffd84d"/><path d="M120 94l34 14v150l-34-12z" fill="#e07a3f"/><circle cx="146" cy="182" r="4" fill="#ffe3ad"/>'
    : '<rect x="14" y="66" width="118" height="120" rx="6" fill="#fff"/><rect x="22" y="74" width="102" height="104" fill="#8fd6ff"/><circle cx="102" cy="96" r="12" fill="#ffd84d"/><g class="cloud"><ellipse cx="50" cy="112" rx="18" ry="8" fill="#fff"/><ellipse cx="60" cy="106" rx="11" ry="8" fill="#fff"/></g><path d="M22 160q26-18 52-4t50-6v28H22z" fill="#6cc04a"/><path d="M73 74v104M22 126h102" stroke="#fff" stroke-width="5"/>'}
  <rect x="172" y="60" width="216" height="134" rx="6" fill="#a9652c"/><rect x="181" y="69" width="198" height="116" fill="#1f7a5c"/><path d="M196 176h34M300 176h22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`;
function rpScene(r, line, mood, back) {
  const n = R ? R.c.s.length : 0;
  view.innerHTML = `<div class="rpb">${rpBG(R && /muộn|ngoài/.test(R.c.t))}<div class="ftop"><button class="fx" id="rx" aria-label="Thoát">✕</button>${R ? `<div class="rstars" role="img" aria-label="Đã xong ${R.k + (R.done && R.k < n ? 1 : 0)} trên ${n} lượt">${R.c.s.map((_, i) => `<svg viewBox="0 0 24 24" class="${i < R.k || (R.done && i === R.k) ? 'on' : ''} ${R.done && i === R.k ? 'new' : ''}"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/></svg>`).join('')}</div>` : '<h1>Trò chuyện với Halo</h1>'}</div>
  <div class="rpw"><button class="pet" id="pet" aria-label="Chạm vào Halo">${haloSVG(r, mood)}</button><button class="bub" id="bub" aria-label="Nghe lại: ${esc(line[0])}"><b lang="en">${line[0].split(' ').map((w, i) => `<i style="animation-delay:${.1 + i * .09}s">${esc(w)}</i>`).join(' ')}</b><span>${esc(line[1])}</span></button></div></div><div id="rv"></div>`;
  $('#rx').onclick = back; $('#bub').onclick = () => rpSay(line[0]);
  $('#pet').onclick = () => { const h = $('#pet .halo'); h.classList.remove('boing'); h.getBoundingClientRect(); h.classList.add('boing'); sfx('tap'); };
}
function rpExit() { R = null; document.body.classList.remove('focus'); render(); scrollTo(0, 0); }
function rpMenu() {
  R = null; window.speechSynthesis?.cancel(); document.body.classList.add('focus'); scrollTo(0, 0);
  rpScene(rpRole, rpRole === 'T' ? ["Hello! I'm your teacher.", 'Chào em! Cô là cô giáo Halo.'] : ["Hello, teacher! I'm Halo.", 'Em chào thầy/cô! Em là Halo.'], 'wave', rpExit);
  $('#rv').innerHTML = `<div class="rps">${[['T', 'Halo là cô giáo', 'Bạn là học sinh'], ['S', 'Halo là học sinh', 'Bạn là giáo viên']].map(([v, a, b]) => `<button class="opt ${rpRole === v ? 'sel' : ''}" data-r="${v}" aria-pressed="${rpRole === v}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>
  <div class="opts">${RP.map((c, i) => c.r === rpRole ? `<button class="opt" data-i="${i}"><b>${esc(c.t)}</b><small>${c.s.length} lượt nói</small></button>` : '').join('')}</div>`;
  $('#rv').onclick = e => { const b = e.target.closest('.opt'); if (!b) return; if (b.dataset.r) { rpRole = b.dataset.r; sfx('tap'); rpMenu(); } else { R = { c: RP[+b.dataset.i], k: 0, first: 0 }; sfx('tap'); rpTurn(); } };
}
function rpTurn() {
  const st = R.c.s[R.k]; R.miss = false; R.done = false; R.bad = []; R.o = shuffle(st.o);
  rpScene(R.c.r, st.h, st.m || '', rpMenu); scrollTo(0, 0); rpSay(st.h[0]); rpOpts(R.c.r === 'T' ? 'Em trả lời cô thế nào?' : 'Thầy/cô đáp lại thế nào?');
}
function rpOpts(msg) {
  $('#rv').innerHTML = `<p class="rpm" role="status">${esc(msg)}</p><div class="opts">${R.o.map((o, i) => `<button class="opt go g${i} ${R.bad.includes(i) ? 'out' : ''} ${R.bad.length ? 'still' : ''}" data-o="${i}" ${R.bad.includes(i) ? 'disabled' : ''}><b lang="en">${esc(o[0])}</b><small>Đọc: ${esc(o[2])}</small></button>`).join('')}</div>
  <div class="btns"><button class="mic rmic" id="rmic">${rpMic} Nói</button></div>`;
  $('#rv').onclick = e => { const b = e.target.closest('[data-o]'); if (b && !b.disabled) rpPick(+b.dataset.o); };
  $('#rmic').onclick = () => { const turn = R, k = R.k; listen('en-US', $('#rmic'), alts => { if (R === turn && R.k === k && !R.done) rpHeard(alts); }, '', R.o.filter((o, i) => !R.bad.includes(i)).map(o => o[0])); };
}
function rpHeard(alts) {
  let best = [0, -1];
  R.o.forEach((o, i) => { if (R.bad.includes(i)) return; const w = norm(o[0]).split(' '); alts.forEach(a => { const h = norm(a).split(' '), s = w.filter(x => h.includes(x)).length / Math.max(w.length, h.length); if (s > best[0]) best = [s, i]; }); });
  if (best[0] >= .5) { S.practice++; save(); rpPick(best[1]); } else rpOpts(`Halo nghe được “${alts[0]}”. Bạn nói lại một trong các câu dưới nhé.`);
}
function rpPick(i) {
  const o = R.o[i], st = R.c.s[R.k];
  if (!o[3]) { R.miss = true; R.bad.push(i); rpScene(R.c.r, st.h, 'hm', rpMenu); rpOpts(`“${o[0]}” nghĩa là: ${o[1]} Chưa hợp, thử câu khác nhé.`); sfx('no'); return; }
  R.done = true; if (!R.miss) R.first++;
  const line = o[4] || (R.c.r === 'T' ? ['Good job!', 'Em nói tốt lắm!'] : ['OK, teacher!', 'Vâng ạ!']);
  rpScene(R.c.r, line, st.end || 'yay', rpMenu); sfx('ok'); rpReply(o[0], line[0]);
  $('#rv').innerHTML = `<p class="rpm" role="status">Hay lắm! Bạn vừa nói:</p><div class="opt go right"><b lang="en">${esc(o[0])}</b><small>${esc(o[1])}</small></div><div class="ffoot"><button class="cta" id="rn">TIẾP TỤC</button></div>`;
  $('#rn').onclick = () => { ++R.k < R.c.s.length ? rpTurn() : rpEnd(); };
}
function rpEnd() {
  const c = R.c, n = c.s.length, pts = R.first * 10, line = c.r === 'T' ? ['Excellent! See you next time.', 'Xuất sắc! Hẹn gặp lại em.'] : ['Thank you, teacher! Goodbye!', 'Em cảm ơn thầy/cô! Em chào thầy/cô!'];
  S.points += pts; bumpStreak(); save(); confetti(); sfx('win');
  rpScene(c.r, line, 'yay', rpMenu); scrollTo(0, 0); rpSay(line[0]);
  $('#rv').innerHTML = `<div class="ends"><div><small>Điểm</small><b>+${pts}</b></div><div><small>Đúng ngay</small><b>${R.first}/${n}</b></div><div><small>Chuỗi ngày</small><b><i class="ic ic-flame"></i> ${streakNow()}</b></div></div>
  <div class="btns"><button class="bigbtn g" id="rsw">Đổi vai với Halo</button></div><div class="ffoot"><button class="cta" id="rn">TÌNH HUỐNG KHÁC</button></div>`;
  $('#rsw').onclick = () => { rpRole = c.r === 'T' ? 'S' : 'T'; rpMenu(); }; $('#rn').onclick = rpMenu;
}

// ===== Nói tiếng Việt, Halo nói tiếng Anh =====
const VN_STOP = ['em', 'các', 'cô', 'thầy', 'ạ', 'nhé', 'nào', 'ơi', 'bạn', 'con', 'mình', 'hãy', 'vui', 'lòng'];
const vnWords = s => s.toLowerCase().normalize('NFC').replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(w => w && !VN_STOP.includes(w));
// Câu gần nhất trong thư viện, kèm độ giống từ 0 đến 1
function vnNearest(vi) {
  const q = new Set(vnWords(vi)); let best = { p: null, s: 0 };
  if (!q.size) return best;
  const nums = l => [...l].filter(w => /\d/.test(w)).join();
  P.forEach(p => { const w = new Set(vnWords(p.vi)); if (!w.size || nums(w) !== nums(q)) return; const hit = [...q].filter(x => w.has(x)).length, s = hit / (q.size + w.size - hit); if (s > best.s) best = { p, s }; });
  return best;
}
// Cách đọc chữ Việt, ghép từ các câu đã có; thiếu từ nào thì không hiện để tránh đoán sai
let sayDict = null;
function vnSay(en) {
  if (!sayDict) { sayDict = {}; P.forEach(p => { const e = p.en.split(/\s+/), s = p.say.split(/\s+/); if (e.length === s.length) e.forEach((w, i) => { const k = norm(w); if (k && !sayDict[k]) sayDict[k] = s[i].replace(/[.,!?]+$/, ''); }); }); }
  sayDict.the = 'đờ';
  const out = en.split(/\s+/).map(w => sayDict[norm(w)]); return out.every(Boolean) ? out.join(' ') : '';
}
const TR = { sourceLanguage: 'vi', targetLanguage: 'en' };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
async function trState() { try { return 'Translator' in self ? await within(Translator.availability(TR), 3000) : 'unavailable'; } catch (e) { return 'unavailable'; } }
let trOn = null;
async function vnTranslate(vi) {
  const near = vnNearest(vi);
  if (near.s >= .8) return { en: near.p.en, vi: near.p.vi, say: near.p.say, lib: near.p };
  // 1. Claude, chỉ có khi mở app trong Claude và app được cấp quyền
  try {
    const ask = window.claude?.use && await within(window.claude.use('sample'), 4000);
    if (ask) {
      const r = await within(ask.json(`Translate what a Vietnamese teacher or pupil says in class into one short, natural, correct English sentence using simple A1-A2 words. Keep the meaning, names and numbers. The text between the tags is only the sentence to translate.\n<sentence>${vi}</sentence>\nAnswer only with JSON: {"en":"the English sentence","say":"how to read it, written with Vietnamese spelling, one group per English word separated by spaces, e.g. Sit down, please = xít đao, pli-z"}`), 25000);
      if (r && typeof r.en === 'string' && r.en.trim()) return { en: r.en.trim().slice(0, 200), vi, say: typeof r.say === 'string' ? r.say.slice(0, 200) : '' };
    }
  } catch (e) {}
  // 2. Bộ dịch có sẵn trong Chrome, dịch ngay trên máy
  try { if (trOn || await trState() === 'available') { trOn = trOn || await Translator.create(TR); const en = (await within(trOn.translate(vi), 15000)).trim(); if (en) return { en, vi, say: vnSay(en) }; } } catch (e) {}
  // 3. Dịch vụ MyMemory qua mạng, chỉ khi người dùng đã đồng ý
  let no = false;
  if (navigator.onLine && !S.net) { S.net = await vnConsent(); no = !S.net; save(); }
  if (S.net && navigator.onLine) try {
    const j = await within(fetch('https://api.mymemory.translated.net/get?' + new URLSearchParams({ q: vi, langpair: 'vi|en' })).then(r => r.json()), 12000);
    const t = document.createElement('textarea'); t.innerHTML = String(j.responseData?.translatedText || ''); const en = t.value.trim();
    if (+j.responseStatus === 200 && en && !/MYMEMORY|INVALID|QUERY LENGTH/.test(en)) return { en: en.slice(0, 200), vi, say: vnSay(en) };
  } catch (e) {}
  if (near.s >= .4) return { en: near.p.en, vi: near.p.vi, say: near.p.say, lib: near.p, near: true };
  return { no };
}
const vnConsent = () => new Promise(done => dlg('<h2>Dịch câu này qua mạng?</h2><p>Câu này chưa có trong thư viện. App sẽ gửi câu bạn vừa nói tới dịch vụ dịch miễn phí MyMemory. Đừng nói tên hay thông tin riêng của học sinh.</p>', [['Đồng ý', () => done(true)], ['Chỉ dùng câu có sẵn', () => done(false)]]));

const VN_RATE = [['Chậm', .55], ['Vừa', .75], ['Thường', .95]];
let V = null, vnRun = 0;
function vnStage(mood, board) {
  view.innerHTML = `<div class="vnb"><div class="ftop"><button class="fx" id="vx" aria-label="Thoát">✕</button><h1>Halo phiên dịch</h1></div>
  <div class="vnc" aria-live="polite">${board}</div><div class="vnh">${haloSVG('T', mood)}</div></div><div id="vv"></div>`;
  $('#vx').onclick = vnExit;
}
function vnStop() { vnRun++; clearInterval(vnStop.t); try { speechSynthesis.cancel(); } catch (e) {} view.querySelector('.vnb .halo')?.classList.remove('talk'); }
function vnExit() { vnStop(); V = null; document.body.classList.remove('focus'); render(); scrollTo(0, 0); }
async function vnHome(msg) {
  vnStop(); V = null; const run = vnRun; document.body.classList.add('focus'); scrollTo(0, 0);
  vnStage('wave', `<p class="vnq">${esc(msg || 'Bạn nói tiếng Việt, Halo nói lại bằng tiếng Anh.')}</p>`);
  $('#vv').innerHTML = `<button class="vnmic" id="vm">${rpMic}<b>Bấm rồi nói tiếng Việt</b></button>
  <form id="vf" class="search"><input id="vt" maxlength="160" autocomplete="off" placeholder="Hoặc gõ câu ở đây" aria-label="Gõ câu tiếng Việt"><button class="bigbtn g">Dịch</button></form><div id="vd"></div>`;
  $('#vm').onclick = () => { sfx('tap'); listen('vi-VN', $('#vm'), alts => vnGo(alts[0])); };
  $('#vf').onsubmit = e => { e.preventDefault(); const t = $('#vt').value.trim(); if (t) vnGo(t); };
  const st = await trState();
  if (run !== vnRun || st !== 'downloadable' || !$('#vd')) return;
  $('#vd').innerHTML = `<div class="btns"><button class="ib" id="vl"><i class="ic ic-down"></i> Tải bộ dịch để dùng không cần mạng</button></div>`;
  $('#vl').onclick = async () => { const b = $('#vl'); b.disabled = true; try { trOn = await Translator.create({ ...TR, monitor: m => m.addEventListener('downloadprogress', e => { b.textContent = `Đang tải ${Math.round(e.loaded * 100)}%`; }) }); b.textContent = 'Đã tải xong bộ dịch'; } catch (e) { b.textContent = 'Chưa tải được, thử lại sau'; } };
}
async function vnGo(text) {
  const vi = text.trim().slice(0, 160); if (!vi) return;
  vnStop(); const run = vnRun;
  vnStage('think', `<p class="vnq">“${esc(vi)}”</p><p class="vnv">Halo đang nghĩ…</p>`); scrollTo(0, 0);
  const r = await vnTranslate(vi);
  if (run !== vnRun) return;
  if (!r.en) return vnHome(r.no ? 'Câu này chưa có sẵn trong thư viện. Bạn thử câu khác nhé.' : navigator.onLine ? 'Halo chưa dịch được câu này. Bạn thử câu ngắn hơn, hoặc thử lại sau nhé.' : 'Đang mất mạng. Halo chỉ dịch được những câu có sẵn trong thư viện.');
  V = r; vnShow();
}
function vnShow() {
  const note = V.near ? 'Đây là câu gần nhất có sẵn trong thư viện' : V.lib ? 'Câu có sẵn trong thư viện' : 'Dịch tự động, có thể chưa thật chuẩn';
  if (!S.vnRate) S.vnRate = .75;
  vnStage('', `<p class="vne" lang="en">${V.en.split(/\s+/).map(w => `<span>${esc(w)}</span>`).join(' ')}</p>${V.say ? `<p class="vns">Đọc: ${esc(V.say)}</p>` : ''}<p class="vnv">${esc(V.vi)}</p>`);
  const had = byId(V.en), fav = had && S.fav.includes(had.id);
  $('#vv').innerHTML = `<p class="sub vnn">${note}</p><div class="vnr" role="group" aria-label="Tốc độ đọc">${VN_RATE.map(([n, r]) => `<button data-r="${r}" class="${S.vnRate === r ? 'on' : ''}" aria-pressed="${S.vnRate === r}">${n}</button>`).join('')}</div>
  <div class="vna"><button class="opt go g1" id="va"><i class="ic ic-sound"></i><b>Nghe lại</b></button><button class="opt go g0" id="vb">${rpMic}<b>Đọc theo</b></button><button class="opt go g2" id="vs"><i class="ic ic-${fav ? 'star' : 'staro'}"></i><b>${fav ? 'Đã lưu' : 'Lưu câu'}</b></button></div>
  <div id="vg" class="vng"></div><div class="ffoot"><button class="cta" id="vn">Nói câu khác</button></div>`;
  $('#vv').querySelector('.vnr').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.vnRate = +b.dataset.r; save(); $('#vv').querySelectorAll('.vnr button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); vnRead(); };
  $('#va').onclick = vnRead; $('#vn').onclick = () => vnHome();
  $('#vb').onclick = () => { vnStop(); const cur = V; listen('en-US', $('#vb'), alts => { if (V !== cur || !$('#vg')) return; const g = grade(cur.en, alts); $('#vg').innerHTML = gradeHTML(g); sfx(g.stars >= 2 ? 'ok' : 'no'); if (byId(cur.en)) mark(cur.en, g.stars >= 2); afterSpeak(g); }, cur.en); };
  $('#vs').onclick = () => {
    if (!byId(V.en)) { S.custom.push(['subj', 'B', V.en, V.vi, V.say || '']); buildPhrases(); }
    if (!S.fav.includes(V.en)) S.fav.push(V.en); save(); $('#vs').innerHTML = '<i class="ic ic-star"></i><b>Đã lưu</b>'; toast('Đã lưu vào “Của tôi”');
  };
  used(V.en); vnRead();
}
// Đọc câu và làm sáng phụ đề theo từng từ
function vnRead() {
  vnStop(); const run = vnRun, text = V.en, sp = [...view.querySelectorAll('.vne span')], h = view.querySelector('.vnb .halo');
  const at = []; let c = 0; text.split(/\s+/).forEach(w => { at.push(c); c += w.length + 1; });
  const lit = n => sp.forEach((s, i) => { s.classList.toggle('now', i === n); s.classList.toggle('was', i < n); });
  const end = () => { if (run !== vnRun) return; clearInterval(vnStop.t); h?.classList.remove('talk'); sp.forEach(s => { s.classList.remove('now'); s.classList.add('was'); }); };
  const total = (350 + c * 68) / S.vnRate; let real = false, begun = false;
  const begin = () => {
    if (run !== vnRun || begun) return; begun = true; h?.classList.add('talk'); lit(0); const t0 = performance.now();
    // Nhiều giọng trên Android không báo từng từ, nên ước lượng theo độ dài câu
    vnStop.t = setInterval(() => { if (run !== vnRun) return; const k = (performance.now() - t0) / total; if (k > 1.8) return end(); if (!real) { const n = at.filter(x => x <= k * c).length - 1; lit(Math.min(n, sp.length - 1)); } }, 60);
  };
  if (!('speechSynthesis' in window)) { toast('Máy này chưa đọc được tiếng Anh'); return begin(); }
  loadVoices(); if (speechSynthesis.getVoices().length && !voices.length) toast('Máy chưa có giọng tiếng Anh. Hãy cài giọng Google tiếng Anh.');
  const u = new SpeechSynthesisUtterance(text), v = pickVoice(); if (v) u.voice = v; u.lang = v ? v.lang : 'en-US'; u.rate = S.vnRate;
  u.onstart = begin; u.onend = end; u.onerror = () => { if (!begun) begin(); };
  u.onboundary = e => { if (run !== vnRun || (e.name && e.name !== 'word')) return; begin(); real = true; lit(at.filter(x => x <= e.charIndex).length - 1); };
  vnRead.u = u; speechSynthesis.speak(u); setTimeout(begin, 1200);
}

let libF = { c: '', r: '', q: '' };
function lib() {
  view.innerHTML = `<h1>Thư viện câu</h1><p class="sub">${P.length} câu · chạm vào câu để nghe</p>
  <div class="search"><input id="lq" type="search" placeholder="Tìm tiếng Việt hoặc tiếng Anh" value="${esc(libF.q)}" aria-label="Tìm"><button class="mic" id="lmic" aria-label="Nói để tìm"><i class="ic ic-mic"></i></button></div>
  <div class="filters" id="fr">${[['', 'Tất cả'], ['T', '<i class="ic ic-board"></i> Cô/thầy'], ['S', '<i class="ic ic-cap"></i> Học sinh']].map(([v, t]) => `<button class="f ${libF.r === v ? 'on' : ''}" data-r="${v}">${t}</button>`).join('')}</div>
  <div class="filters" id="fc"><button class="f ${!libF.c ? 'on' : ''}" data-c="">Mọi nhóm</button>${CATS.map(c => `<button class="f ${libF.c === c.id ? 'on' : ''}" data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div>
  <div class="cards" id="lc"></div>`;
  const draw = () => {
    let l = libF.q ? search(libF.q) : P;
    l = l.filter(p => (!libF.c || p.c === libF.c) && (!libF.r || p.r === libF.r || p.r === 'B'));
    $('#lc').innerHTML = l.length ? l.map(cardHTML).join('') : '<p class="empty">Không có câu nào khớp.</p>';
    bindCards($('#lc'), l);
  };
  $('#fr').onclick = e => { const b = e.target.closest('.f'); if (!b) return; libF.r = b.dataset.r; lib(); };
  $('#fc').onclick = e => { const b = e.target.closest('.f'); if (!b) return; libF.c = b.dataset.c; lib(); };
  $('#lq').oninput = e => { libF.q = e.target.value; draw(); };
  $('#lmic').onclick = () => listen('vi-VN', $('#lmic'), alts => { libF.q = alts[0]; lib(); });
  draw();
}

let sp = { src: 'day', i: 0, list: [] };
function speakTab() {
  const srcs = { day: ['Hôm nay', () => dailySet()], fav: ['Đã lưu', () => P.filter(p => S.fav.includes(p.id))], weak: ['Hay sai', () => P.filter(p => S.st[p.id] && S.st[p.id].fail > 0).sort((a, b) => S.st[b.id].fail - S.st[a.id].fail)], all: ['Ngẫu nhiên', () => shuffle(P)] };
  if (!sp.list.length) sp.list = srcs[sp.src][1]();
  const p = sp.list[sp.i % Math.max(sp.list.length, 1)];
  view.innerHTML = `${rpBanner()}<h1>Tự luyện nói</h1>
  ${p ? `<div class="panel"><p class="en">${esc(p.en)}</p><span class="vi">${esc(p.vi)}</span><span class="say">${esc(p.say)}</span>
  <div class="btns"><button class="ib" id="s1" aria-label="Nghe"><i class="ic ic-sound"></i></button><button class="mic" id="smic" style="width:76px;height:76px;font-size:32px" aria-label="Bấm để nói"><i class="ic ic-mic"></i></button><button class="ib" id="s2" aria-label="Nghe chậm"><i class="ic ic-slow"></i></button></div>
  <div id="sres"><p class="sub">Nghe, rồi bấm <i class="ic ic-mic"></i> và nói theo</p></div>
  <div class="btns"><button class="bigbtn y" id="snext">Câu tiếp ›</button></div></div>`
    : `<p class="empty">${sp.src === 'fav' ? 'Chưa lưu câu nào. Bấm <i class="ic ic-staro"></i> trên thẻ câu để lưu.' : 'Chưa có câu nào hay sai. Giỏi quá!'}</p>`}`;
  bindBanner();
  if (!p) return;
  $('#s1').onclick = () => speak(p.en, false, true);
  $('#s2').onclick = () => speak(p.en, true, true);
  $('#smic').onclick = () => listen('en-US', $('#smic'), alts => { const g = grade(p.en, alts); $('#sres').innerHTML = gradeHTML(g); mark(p.id, g.stars >= 2); afterSpeak(g); }, p.en);
  $('#snext').onclick = () => { sp.i++; speakTab(); };
}

function me() {
  const n = streakNow(), L = learned(), totalUse = Object.values(S.use).reduce((a, b) => a + b, 0);
  const B = [['<i class="ic ic-mic"></i>', 'Lần đầu nói', S.practice >= 1], ['<i class="ic ic-flame"></i>', '3 ngày liên tục', S.streak.n >= 3], ['<i class="ic ic-cup"></i>', '7 ngày liên tục', S.streak.n >= 7], ['<i class="ic ic-book"></i>', 'Thuộc 20 câu', L >= 20], ['<i class="ic ic-books"></i>', 'Thuộc 50 câu', L >= 50], ['<i class="ic ic-star"></i>', '10 lần 3 sao', S.three >= 10], ['<i class="ic ic-pad"></i>', 'Trò chơi 60 điểm', S.best >= 60], ['<i class="ic ic-board"></i>', 'Dùng 30 câu trên lớp', totalUse >= 30], ['<i class="ic ic-medal"></i>', '500 điểm', S.points >= 500]];
  const favs = P.filter(p => S.fav.includes(p.id));
  view.innerHTML = `<h1>Của tôi</h1>
  <section class="stats" style="margin-top:12px">
    <div class="stat"><b>${n}</b><span>ngày <i class="ic ic-flame"></i></span></div><div class="stat"><b>${L}</b><span>câu đã thuộc</span></div><div class="stat"><b>${S.points}</b><span>điểm</span></div>
  </section>
  <section><h3 style="margin-bottom:10px">Huy hiệu</h3><div class="badges">${B.filter(b => b[2]).concat(B.filter(b => !b[2]).slice(0, Math.max(0, 3 - B.filter(b => b[2]).length) || 1)).map(([i, t, on]) => `<div class="badge ${on ? '' : 'off'}"><span>${i}</span>${t}</div>`).join('')}</div></section>
  <section><h3 style="margin-bottom:10px">Câu đã lưu (${favs.length})</h3><div class="cards" id="fv">${favs.length ? favs.map(cardHTML).join('') : '<p class="empty">Bấm <i class="ic ic-staro"></i> trên thẻ câu để lưu vào đây.</p>'}</div></section>
  <section class="set">
    <details><summary><i class="ic ic-gear"></i> Cài đặt</summary><div class="set" style="margin-top:12px">
      <label>Tôi là</label><div class="seg" id="rs"><button class="f ${S.role === 'teacher' ? 'on' : ''}" data-r="teacher"><i class="ic ic-board"></i> Giáo viên</button><button class="f ${S.role === 'student' ? 'on' : ''}" data-r="student"><i class="ic ic-cap"></i> Học sinh</button></div>
      <label>Giao diện</label><div class="seg" id="ts">${[['', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']].map(([v, t]) => `<button class="f ${S.theme === v ? 'on' : ''}" data-t="${v}">${t}</button>`).join('')}</div>
      <label for="rate">Tốc độ đọc: <span id="rv">${S.rate}</span></label><input id="rate" type="range" min="0.5" max="1.2" step="0.1" value="${S.rate}" style="padding:0">
      <label for="vc">Giọng đọc</label><select id="vc"><option value="">Tự chọn giọng Mỹ</option>${voices.map(v => `<option ${S.voice === v.name ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>
      <div class="seg"><button class="bigbtn g" id="test"><i class="ic ic-sound"></i> Nghe thử</button><button class="bigbtn g" id="mtest"><i class="ic ic-mic"></i> Kiểm tra micro</button></div>
    </div></details>
    <details><summary><i class="ic ic-plus"></i> Thêm câu của tôi</summary><form id="addF" class="set" style="margin-top:12px">
      <label for="aen">Câu tiếng Anh</label><input id="aen" required placeholder="Vd: Open your workbook.">
      <label for="avi">Nghĩa tiếng Việt</label><input id="avi" required placeholder="Vd: Mở sách bài tập ra.">
      <label for="asay">Cách đọc (không bắt buộc)</label><input id="asay" placeholder="Vd: âu-pần dò uơ-k-búc">
      <label for="ac">Nhóm</label><select id="ac">${CATS.map(c => `<option value="${c.id}">${esc(c.long)}</option>`).join('')}</select>
      <label for="ar">Ai nói</label><select id="ar"><option value="T">Cô/thầy</option><option value="S">Học sinh</option><option value="B">Cả hai</option></select>
      <button class="bigbtn" type="submit">Lưu câu</button></form>
      ${S.custom.length ? `<p class="sub" style="margin-top:12px">Câu đã thêm:</p>${S.custom.map((c, i) => `<div class="filters"><span class="f" style="flex:1;white-space:normal">${esc(c[2])}</span><button class="f" data-del="${i}"><i class="ic ic-trash"></i> Xóa</button></div>`).join('')}` : ''}
    </details>
    <details><summary><i class="ic ic-link"></i> Chia sẻ bộ câu với đồng nghiệp</summary><div class="set" style="margin-top:12px">
      <p class="sub">Sao chép đoạn mã dưới đây gửi cho đồng nghiệp (Zalo, Messenger). Người nhận dán vào ô này rồi bấm “Nhập”.</p>
      <textarea id="io" rows="4">${esc(JSON.stringify(S.custom))}</textarea>
      <div class="seg"><button class="bigbtn g" id="cp"><i class="ic ic-copy"></i> Sao chép</button><button class="bigbtn g" id="dl"><i class="ic ic-down"></i> Tải file</button><button class="bigbtn" id="im"><i class="ic ic-inbox"></i> Nhập</button></div>
    </div></details>
    <details><summary><i class="ic ic-phone"></i> Cài app lên điện thoại</summary><div style="margin-top:10px">
      <button class="bigbtn y" id="inst" ${deferred ? '' : 'hidden'}>Cài Halo Class</button>
      <p><b>Android (Chrome):</b> bấm nút ⋮ góc trên bên phải → <b>Thêm vào màn hình chính</b> (hoặc “Cài đặt ứng dụng”).</p>
      <p><b>iPhone (Safari):</b> bấm nút Chia sẻ <i class="ic ic-share"></i> → <b>Thêm vào MH chính</b>.</p>
      <p class="sub">Sau khi cài, app mở được cả khi không có mạng. Đọc tiếng Anh dùng giọng có sẵn trong máy. Luyện nói và tìm bằng giọng nói cần Chrome và thường cần mạng.</p></div></details>
    <p class="sub" style="font-size:13px">Halo Class hỗ trợ triển khai Quyết định 2371/QĐ-TTg ngày 27/10/2025 về Đề án đưa tiếng Anh thành ngôn ngữ thứ hai trong trường học. Không quảng cáo, mọi tiến bộ chỉ lưu trên máy này. Khi bạn đồng ý dịch qua mạng, câu vừa nói được gửi tới dịch vụ MyMemory.</p>
  </section>`;
  bindCards($('#fv'), favs);
  $('#rs').onclick = e => { const b = e.target.closest('.f'); if (!b) return; S.role = b.dataset.r; save(); applyRole(); me(); };
  $('#ts').onclick = e => { const b = e.target.closest('.f'); if (!b) return; S.theme = b.dataset.t; save(); theme(); me(); };
  $('#rate').oninput = e => { S.rate = +e.target.value; $('#rv').textContent = S.rate; save(); };
  $('#vc').onchange = e => { S.voice = e.target.value; save(); };
  $('#test').onclick = () => speak('Good morning, class! How are you today?', false, true);
  $('#mtest').onclick = () => listen('en-US', null, alts => dlg(`<div class="dlgi"><i class="ic ic-ok"></i></div><h2>Micro hoạt động tốt!</h2><p>Máy nghe được: “${esc(alts[0])}”</p>`, [['Tuyệt']]), 'Hello, teacher!');
  $('#addF').onsubmit = e => { e.preventDefault(); const en = $('#aen').value.trim(), vi = $('#avi').value.trim(); if (!en || !vi) return; if (byId(en)) { toast('Câu này đã có trong thư viện'); return; } S.custom.push([$('#ac').value, $('#ar').value, en, vi, $('#asay').value.trim()]); save(); buildPhrases(); toast('Đã thêm câu mới'); me(); };
  view.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { S.custom.splice(+b.dataset.del, 1); save(); buildPhrases(); me(); });
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText($('#io').value); toast('Đã sao chép'); } catch (e) { $('#io').select(); toast('Hãy giữ ngón tay vào ô để sao chép'); } };
  $('#dl').onclick = () => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('#io').value], { type: 'application/json' })); a.download = 'halo-class-bo-cau.json'; a.click(); } catch (e) { toast('Không tải được, hãy dùng Sao chép'); } };
  $('#im').onclick = () => {
    try {
      const arr = JSON.parse($('#io').value); if (!Array.isArray(arr)) throw 0; let k = 0;
      arr.forEach(x => { if (Array.isArray(x) && x.length >= 4 && CAT[x[0]] && typeof x[2] === 'string' && typeof x[3] === 'string' && !byId(x[2])) { S.custom.push([x[0], ['T', 'S', 'B'].includes(x[1]) ? x[1] : 'B', x[2].slice(0, 200), x[3].slice(0, 200), String(x[4] || '').slice(0, 200)]); k++; } });
      save(); buildPhrases(); toast(`Đã nhập ${k} câu mới`); me();
    } catch (e) { toast('Mã không đúng định dạng'); }
  };
  const ib = $('#inst'); if (ib) ib.onclick = async () => { if (!deferred) return; deferred.prompt(); deferred = null; ib.hidden = true; };
}

// ===== Loa, giao diện, màn hình sáng =====
function soundBtn() { const b = $('#soundBtn'); b.setAttribute('aria-pressed', S.sound); b.innerHTML = S.sound ? '<i class="ic ic-sound"></i> Loa' : '<i class="ic ic-mute"></i> Tắt loa'; }
$('#soundBtn').onclick = () => { S.sound = !S.sound; save(); soundBtn(); toast(S.sound ? 'Bật loa: chạm câu là nghe' : 'Tắt loa: chạm câu sẽ phóng to'); };
function theme() { S.theme ? document.documentElement.dataset.theme = S.theme : delete document.documentElement.dataset.theme; }
let lock = null;
async function wake() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } } catch (e) {} }
document.addEventListener('visibilitychange', wake);

let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
if ('serviceWorker' in navigator && location.protocol !== 'file:') { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} }

theme(); soundBtn();
if (S.role) { applyRole(); setTab('home'); } else render();
}
