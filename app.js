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
const ROLE = { T: '👩‍🏫 Cô/thầy nói', S: '🧑‍🎓 Học sinh nói', B: '👥 Ai cũng dùng' };
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#ffc83d', '#1f6feb', '#22a55b', '#e5484d', '#8e5cf7'];
  box.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * .5}s"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 2400);
}
const MASCOT = `<svg class="mas" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="64" r="44" fill="#ffc83d"/><circle cx="60" cy="64" r="44" fill="none" stroke="#e0a800" stroke-width="3"/><ellipse cx="44" cy="58" rx="7" ry="9" fill="#14213d"/><ellipse cx="76" cy="58" rx="7" ry="9" fill="#14213d"/><circle cx="46" cy="55" r="2.5" fill="#fff"/><circle cx="78" cy="55" r="2.5" fill="#fff"/><path d="M52 74 L60 82 L68 74 Z" fill="#f06d2f"/><circle cx="34" cy="76" r="6" fill="#ff8fa3" opacity=".6"/><circle cx="86" cy="76" r="6" fill="#ff8fa3" opacity=".6"/><path d="M50 20 Q60 4 70 20" fill="none" stroke="#e0a800" stroke-width="5" stroke-linecap="round"/><ellipse cx="60" cy="14" rx="26" ry="6" fill="none" stroke="#fff6c9" stroke-width="4"/></svg>`;

// ===== Giọng đọc =====
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); } catch (e) { voices = []; } }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() { return voices.find(v => v.name === S.voice) || voices.find(v => /en[-_]US/i.test(v.lang) && /google|samantha|female/i.test(v.name)) || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0]; }
function speak(text, slow, force) {
  if (!S.sound && !force) return;
  if (!('speechSynthesis' in window)) { toast('Máy này chưa hỗ trợ đọc tiếng Anh'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[\/]/g, ', '));
  const v = pickVoice(); if (v) u.voice = v;
  u.lang = v ? v.lang : 'en-US';
  u.rate = slow ? 0.6 : S.rate;
  speechSynthesis.speak(u);
}
function used(id) { S.use[id] = (S.use[id] || 0) + 1; save(); }

// ===== Nhận dạng giọng nói =====
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(lang, btn, onText) {
  if (!SR) { toast('Máy này chưa hỗ trợ nhận giọng nói. Hãy mở bằng Chrome.'); return; }
  let r; try { r = new SR(); } catch (e) { toast('Chưa dùng được micro ở đây'); return; }
  r.lang = lang; r.interimResults = false; r.maxAlternatives = 3;
  btn && btn.classList.add('rec');
  r.onresult = e => { const alts = Array.from(e.results[0]).map(a => a.transcript); onText(alts); };
  r.onerror = e => toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Hãy cho phép app dùng micro' : e.error === 'no-speech' ? 'Chưa nghe thấy gì, thử lại nhé' : 'Chưa nghe được, thử lại nhé');
  r.onend = () => btn && btn.classList.remove('rec');
  try { r.start(); } catch (e) { btn && btn.classList.remove('rec'); toast('Chưa dùng được micro ở đây'); }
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
    <div class="more">${p.say ? `<span class="say">Cách đọc: ${esc(p.say)}</span>` : ''}<div class="acts"><button class="ib" data-act="slow">🐢 Chậm</button><button class="ib" data-act="zoom">⛶ Phóng to</button><button class="ib ${fav ? 'on' : ''}" data-act="fav">${fav ? '★ Đã lưu' : '☆ Lưu'}</button></div></div>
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
    if (a === 'fav') { const k = S.fav.indexOf(p.id); k < 0 ? S.fav.push(p.id) : S.fav.splice(k, 1); save(); b.classList.toggle('on', k < 0); b.textContent = k < 0 ? '★ Đã lưu' : '☆ Lưu'; toast(k < 0 ? 'Đã lưu vào “Của tôi”' : 'Đã bỏ lưu'); }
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
function drawZoom() { const p = zList[zI]; if (!p) return; $('#zoomIn').innerHTML = `<span class="en">${esc(p.en)}</span><span class="vi">${esc(p.vi)}</span>${p.say ? `<span class="say">🗣 ${esc(p.say)}</span>` : ''}`; }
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
function setTab(t) { if (F) { F = null; document.body.classList.remove('focus'); } cur = t; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('#sheet').hidden = true; render(); scrollTo(0, 0); wake(); }
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); };
function render() { window.speechSynthesis?.cancel(); if (!S.role) return welcome(); (({ home: S.role === 'teacher' ? teacherHome : studentHome, words: teacherHome, lib, speak: speakTab, game: gameTab, me })[cur] || teacherHome)(); }

function welcome() {
  $('#tabs').style.display = 'none';
  view.innerHTML = `<div class="welcome">${MASCOT}<h1>Xin chào! Mình là Halo</h1><p class="sub">Cùng nói tiếng Anh trong lớp mỗi ngày nhé. Bạn là ai?</p>
  <button class="roleBtn" data-r="teacher"><span>👩‍🏫</span><div>Tôi là Giáo viên<small>Câu dùng ngay khi đang giảng bài</small></div></button>
  <button class="roleBtn" data-r="student"><span>🧑‍🎓</span><div>Tôi là Học sinh<small>Học 5 phút mỗi ngày, luyện nói, chơi trò chơi</small></div></button>
  <p class="sub">Có thể đổi lại trong mục “Của tôi”.</p></div>`;
  view.querySelectorAll('.roleBtn').forEach(b => b.onclick = () => { S.role = b.dataset.r; save(); $('#tabs').style.display = ''; applyRole(); setTab('home'); });
}
function applyRole() {
  const tabs = S.role === 'teacher' ? [['home', '🏫', 'Lên lớp'], ['speak', '🎤', 'Tự luyện'], ['me', '⭐', 'Của tôi']] : [['home', '🌟', 'Học 5 phút'], ['words', '💬', 'Câu nói'], ['game', '🎮', 'Trò chơi'], ['me', '⭐', 'Của tôi']];
  $('#tabs').style.gridTemplateColumns = `repeat(${tabs.length},minmax(0,1fr))`;
  $('#tabs').innerHTML = tabs.map(([t, i, n]) => `<button data-tab="${t}"><span>${i}</span><i>${n}</i></button>`).join('');
}

function pickOfDay(filter) { const l = P.filter(filter); return l[dayNum(today()) % l.length]; }

let showAll = false;
function teacherHome() {
  const top = Object.entries(S.use).sort((a, b) => b[1] - a[1]).map(([id]) => byId(id)).filter(Boolean).slice(0, 4);
  const cats = showAll ? CATS : CATS.filter(c => c.main);
  view.innerHTML = `
  <div class="search"><input id="q" type="search" placeholder="Tìm câu, vd: mở sách" aria-label="Tìm câu"><button class="mic" id="vmic" aria-label="Nói tiếng Việt để tìm">🎤</button></div>
  ${top.length >= 3 ? `<section><h3>Hay dùng</h3><div class="row" id="quick">${top.map((p, i) => `<button class="chip" style="--c:${CAT[p.c].color}" data-i="${i}">${esc(p.en)}</button>`).join('')}</div></section>` : ''}
  <div class="grid">${cats.map(c => `<button class="tile" style="--c:${c.color}" data-c="${c.id}"><span>${c.icon}</span>${esc(c.name)}</button>`).join('')}</div>
  <div class="btns"><button class="bigbtn g" id="more">${showAll ? 'Thu gọn' : 'Thêm tình huống'}</button></div>`;
  const qk = $('#quick'); if (qk) qk.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const p = top[+b.dataset.i]; S.sound ? speak(p.en) : openZoom(top, +b.dataset.i); used(p.id); };
  view.querySelector('.grid').onclick = e => { const b = e.target.closest('.tile'); if (!b) return; const c = CAT[b.dataset.c]; const me = S.role === 'teacher' ? 'T' : 'S'; const l = P.filter(p => p.c === c.id).sort((a, b) => (a.r === me ? 0 : 1) - (b.r === me ? 0 : 1)); openSheet(c.icon + ' ' + c.long, l); };
  $('#more').onclick = () => { showAll = !showAll; teacherHome(); };
  const go = () => { const v = $('#q').value.trim(); if (v) openSheet('Kết quả: “' + v + '”', search(v)); };
  $('#q').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#q').onsearch = go;
  $('#vmic').onclick = () => listen('vi-VN', $('#vmic'), alts => { $('#q').value = alts[0]; go(); });
}

// ===== Học sinh: lộ trình + bài học từng bước =====
const OFF = [0, 56, 80, 56, 0, -56, -80, -56];
function catProgress(c) { const l = P.filter(p => p.c === c); return [l.filter(p => S.st[p.id] && S.st[p.id].box >= 2).length, l.length]; }
function studentHome() {
  const n = streakNow(), doneToday = S.lessonDone === today();
  view.innerHTML = `<div class="sstat"><span>🔥 <b>${n}</b> ngày</span><span>⭐ <b>${S.points}</b> điểm</span></div>
  <div class="unit"><div><b>${doneToday ? 'Hôm nay đã học xong!' : 'Bài học hôm nay'}</b><p>${doneToday ? 'Học thêm để giữ phong độ nhé' : '5 câu · khoảng 5 phút'}</p></div><button class="cta y" id="today">${doneToday ? 'HỌC THÊM' : 'BẮT ĐẦU'}</button></div>
  <div class="path">${CATS.map((c, i) => { const [a, t] = catProgress(c.id); const full = a >= t; return `<div class="node" style="--x:${OFF[i % 8]}px"><button class="dot ${full ? 'full' : ''}" style="--c:${c.color}" data-c="${c.id}" aria-label="${esc(c.long)}">${full ? '👑' : c.icon}</button><span>${esc(c.name)}</span><small>${a}/${t}</small></div>`; }).join('')}</div>`;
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
    <button class="mode" data-m="listen"><span>👂</span><div><b>Nghe và chọn nghĩa</b></div></button>
    <button class="mode" data-m="pick"><span>🔤</span><div><b>Chọn câu tiếng Anh</b></div></button>
    <button class="mode" data-m="order"><span>🧩</span><div><b>Xếp từ thành câu</b></div></button>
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
  const sayBtns = `<div class="spk"><button class="sq" id="p1" aria-label="Nghe">🔊</button><button class="sq sm" id="p2" aria-label="Nghe chậm">🐢</button></div>`;
  const bindSay = () => { $('#p1').onclick = () => speak(p.en, false, true); $('#p2').onclick = () => speak(p.en, true, true); };
  if (st.t === 'learn') {
    fb.innerHTML = `<h2>Câu mới</h2>${sayBtns}<p class="en">${esc(p.en)}</p><p class="vi">${esc(p.vi)}</p><p class="say">${esc(p.say)}</p>
    <div class="btns"><button class="mic" id="lm" style="width:72px;height:72px;font-size:30px" aria-label="Nói">🎤</button></div><p class="sub" id="lr">Bấm 🎤 và nói theo</p>`;
    bindSay(); setTimeout(() => speak(p.en, false, true), 250);
    $('#lm').onclick = () => listen('en-US', $('#lm'), alts => { const g = grade(p.en, alts); $('#lr').innerHTML = gradeHTML(g); afterSpeak(g); if (g.stars >= 2) mark(p.id, true); });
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
  view.innerHTML = `<div class="fend">${MASCOT.replace('class="mas"', 'class="mas" style="width:130px;height:130px"')}<h1>${pct >= 80 ? 'Xuất sắc!' : pct >= 50 ? 'Hoàn thành!' : 'Cố lên nhé!'}</h1>
  <div class="ends"><div><small>Điểm</small><b>+${F.good * 10 + (F.isLesson ? 10 : 0)}</b></div><div><small>Chính xác</small><b>${pct}%</b></div><div><small>Chuỗi ngày</small><b>🔥 ${streakNow()}</b></div></div></div>
  <div class="ffoot"><button class="cta" id="fdone">TIẾP TỤC</button></div>`;
  $('#fdone').onclick = endFocus;
}
function afterSpeak(g) { S.practice++; if (g.stars === 3) { S.three++; confetti(); } S.points += g.stars; bumpStreak(); save(); }

let libF = { c: '', r: '', q: '' };
function lib() {
  view.innerHTML = `<h1>Thư viện câu</h1><p class="sub">${P.length} câu · chạm vào câu để nghe</p>
  <div class="search"><input id="lq" type="search" placeholder="Tìm tiếng Việt hoặc tiếng Anh" value="${esc(libF.q)}" aria-label="Tìm"><button class="mic" id="lmic" aria-label="Nói để tìm">🎤</button></div>
  <div class="filters" id="fr">${[['', 'Tất cả'], ['T', '👩‍🏫 Cô/thầy'], ['S', '🧑‍🎓 Học sinh']].map(([v, t]) => `<button class="f ${libF.r === v ? 'on' : ''}" data-r="${v}">${t}</button>`).join('')}</div>
  <div class="filters" id="fc"><button class="f ${!libF.c ? 'on' : ''}" data-c="">Mọi nhóm</button>${CATS.map(c => `<button class="f ${libF.c === c.id ? 'on' : ''}" data-c="${c.id}">${c.icon} ${esc(c.name)}</button>`).join('')}</div>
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
  view.innerHTML = `<h1>Tự luyện nói</h1>
  ${p ? `<div class="panel"><p class="en">${esc(p.en)}</p><span class="vi">${esc(p.vi)}</span><span class="say">${esc(p.say)}</span>
  <div class="btns"><button class="ib" id="s1" aria-label="Nghe">🔊</button><button class="mic" id="smic" style="width:76px;height:76px;font-size:32px" aria-label="Bấm để nói">🎤</button><button class="ib" id="s2" aria-label="Nghe chậm">🐢</button></div>
  <div id="sres"><p class="sub">Nghe, rồi bấm 🎤 và nói theo</p></div>
  <div class="btns"><button class="bigbtn y" id="snext">Câu tiếp ›</button></div></div>`
    : `<p class="empty">${sp.src === 'fav' ? 'Chưa lưu câu nào. Bấm ☆ trên thẻ câu để lưu.' : 'Chưa có câu nào hay sai. Giỏi quá!'}</p>`}`;
  if (!p) return;
  $('#s1').onclick = () => speak(p.en, false, true);
  $('#s2').onclick = () => speak(p.en, true, true);
  $('#smic').onclick = () => listen('en-US', $('#smic'), alts => { const g = grade(p.en, alts); $('#sres').innerHTML = gradeHTML(g); mark(p.id, g.stars >= 2); afterSpeak(g); });
  $('#snext').onclick = () => { sp.i++; speakTab(); };
}

function me() {
  const n = streakNow(), L = learned(), totalUse = Object.values(S.use).reduce((a, b) => a + b, 0);
  const B = [['🎤', 'Lần đầu nói', S.practice >= 1], ['🔥', '3 ngày liên tục', S.streak.n >= 3], ['🏆', '7 ngày liên tục', S.streak.n >= 7], ['📗', 'Thuộc 20 câu', L >= 20], ['📚', 'Thuộc 50 câu', L >= 50], ['🌟', '10 lần 3 sao', S.three >= 10], ['🎮', 'Trò chơi 60 điểm', S.best >= 60], ['👩‍🏫', 'Dùng 30 câu trên lớp', totalUse >= 30], ['💯', '500 điểm', S.points >= 500]];
  const favs = P.filter(p => S.fav.includes(p.id));
  view.innerHTML = `<h1>Của tôi</h1>
  <section class="stats" style="margin-top:12px">
    <div class="stat"><b>${n}</b><span>ngày 🔥</span></div><div class="stat"><b>${L}</b><span>câu đã thuộc</span></div><div class="stat"><b>${S.points}</b><span>điểm</span></div>
  </section>
  <section><h3 style="margin-bottom:10px">Huy hiệu</h3><div class="badges">${B.filter(b => b[2]).concat(B.filter(b => !b[2]).slice(0, Math.max(0, 3 - B.filter(b => b[2]).length) || 1)).map(([i, t, on]) => `<div class="badge ${on ? '' : 'off'}"><span>${i}</span>${t}</div>`).join('')}</div></section>
  <section><h3 style="margin-bottom:10px">Câu đã lưu (${favs.length})</h3><div class="cards" id="fv">${favs.length ? favs.map(cardHTML).join('') : '<p class="empty">Bấm ☆ trên thẻ câu để lưu vào đây.</p>'}</div></section>
  <section class="set">
    <details><summary>⚙️ Cài đặt</summary><div class="set" style="margin-top:12px">
      <label>Tôi là</label><div class="seg" id="rs"><button class="f ${S.role === 'teacher' ? 'on' : ''}" data-r="teacher">👩‍🏫 Giáo viên</button><button class="f ${S.role === 'student' ? 'on' : ''}" data-r="student">🧑‍🎓 Học sinh</button></div>
      <label>Giao diện</label><div class="seg" id="ts">${[['', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']].map(([v, t]) => `<button class="f ${S.theme === v ? 'on' : ''}" data-t="${v}">${t}</button>`).join('')}</div>
      <label for="rate">Tốc độ đọc: <span id="rv">${S.rate}</span></label><input id="rate" type="range" min="0.5" max="1.2" step="0.1" value="${S.rate}" style="padding:0">
      <label for="vc">Giọng đọc</label><select id="vc"><option value="">Tự chọn giọng Mỹ</option>${voices.map(v => `<option ${S.voice === v.name ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>
      <button class="bigbtn g" id="test">🔊 Nghe thử</button>
    </div></details>
    <details><summary>➕ Thêm câu của tôi</summary><form id="addF" class="set" style="margin-top:12px">
      <label for="aen">Câu tiếng Anh</label><input id="aen" required placeholder="Vd: Open your workbook.">
      <label for="avi">Nghĩa tiếng Việt</label><input id="avi" required placeholder="Vd: Mở sách bài tập ra.">
      <label for="asay">Cách đọc (không bắt buộc)</label><input id="asay" placeholder="Vd: âu-pần dò uơ-k-búc">
      <label for="ac">Nhóm</label><select id="ac">${CATS.map(c => `<option value="${c.id}">${c.icon} ${esc(c.long)}</option>`).join('')}</select>
      <label for="ar">Ai nói</label><select id="ar"><option value="T">Cô/thầy</option><option value="S">Học sinh</option><option value="B">Cả hai</option></select>
      <button class="bigbtn" type="submit">Lưu câu</button></form>
      ${S.custom.length ? `<p class="sub" style="margin-top:12px">Câu đã thêm:</p>${S.custom.map((c, i) => `<div class="filters"><span class="f" style="flex:1;white-space:normal">${esc(c[2])}</span><button class="f" data-del="${i}">🗑 Xóa</button></div>`).join('')}` : ''}
    </details>
    <details><summary>🔗 Chia sẻ bộ câu với đồng nghiệp</summary><div class="set" style="margin-top:12px">
      <p class="sub">Sao chép đoạn mã dưới đây gửi cho đồng nghiệp (Zalo, Messenger). Người nhận dán vào ô này rồi bấm “Nhập”.</p>
      <textarea id="io" rows="4">${esc(JSON.stringify(S.custom))}</textarea>
      <div class="seg"><button class="bigbtn g" id="cp">📋 Sao chép</button><button class="bigbtn g" id="dl">💾 Tải file</button><button class="bigbtn" id="im">📥 Nhập</button></div>
    </div></details>
    <details><summary>📲 Cài app lên điện thoại</summary><div style="margin-top:10px">
      <button class="bigbtn y" id="inst" ${deferred ? '' : 'hidden'}>Cài Halo Class</button>
      <p><b>Android (Chrome):</b> bấm nút ⋮ góc trên bên phải → <b>Thêm vào màn hình chính</b> (hoặc “Cài đặt ứng dụng”).</p>
      <p><b>iPhone (Safari):</b> bấm nút Chia sẻ ⬆️ → <b>Thêm vào MH chính</b>.</p>
      <p class="sub">Sau khi cài, app mở được cả khi không có mạng. Đọc tiếng Anh dùng giọng có sẵn trong máy. Luyện nói và tìm bằng giọng nói cần Chrome và thường cần mạng.</p></div></details>
    <p class="sub" style="font-size:13px">Halo Class hỗ trợ triển khai Quyết định 2371/QĐ-TTg ngày 27/10/2025 về Đề án đưa tiếng Anh thành ngôn ngữ thứ hai trong trường học. Không quảng cáo, không thu thập dữ liệu: mọi tiến bộ chỉ lưu trên máy này.</p>
  </section>`;
  bindCards($('#fv'), favs);
  $('#rs').onclick = e => { const b = e.target.closest('.f'); if (!b) return; S.role = b.dataset.r; save(); applyRole(); me(); };
  $('#ts').onclick = e => { const b = e.target.closest('.f'); if (!b) return; S.theme = b.dataset.t; save(); theme(); me(); };
  $('#rate').oninput = e => { S.rate = +e.target.value; $('#rv').textContent = S.rate; save(); };
  $('#vc').onchange = e => { S.voice = e.target.value; save(); };
  $('#test').onclick = () => speak('Good morning, class! How are you today?', false, true);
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
function soundBtn() { const b = $('#soundBtn'); b.setAttribute('aria-pressed', S.sound); b.textContent = S.sound ? '🔊 Loa' : '🔇 Tắt loa'; }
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
