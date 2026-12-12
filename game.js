'use strict';

const app = document.querySelector('#app');
const key = 'thai-sentence-jigsaw-v1';
let state = {profiles: {}, sound: true};
try { state = JSON.parse(localStorage.getItem(key)) || state; } catch {}
let active = null;
let audio;
let audioOutput;
let applause;
const student = () => state.profiles[active];
const currentRecords = () => student().uniqueRecords ??= {};
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));
const save = () => {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { document.querySelector('#account').textContent = 'บันทึกบนเครื่องไม่ได้ กรุณาพิมพ์ผลก่อนปิดเกม'; }
};
const sound = document.querySelector('#sound');
function soundLabel() { sound.textContent = state.sound ? '🔊 เปิดเสียง' : '🔇 ปิดเสียง'; }
sound.onclick = () => {
  state.sound = !state.sound;
  if (audioOutput) audioOutput.gain.setValueAtTime(state.sound ? 1 : 0, audio.currentTime);
  soundLabel();
  save();
};
soundLabel();

function playApplause() {
  if (!applause) {
    applause = audio.createBuffer(1, Math.ceil(audio.sampleRate * 1.55), audio.sampleRate);
    const samples = applause.getChannelData(0);
    const claps = [0, .08, .16, .24, .30, .38, .44, .49, .58, .65, .70, .78, .85, .92, 1.01, 1.12, 1.22, 1.32];
    claps.forEach((start, index) => {
      const offset = Math.round(start * audio.sampleRate);
      const duration = Math.round((.085 + (index % 3) * .009) * audio.sampleRate);
      const level = .17 * (1 - start / 2) * (index % 2 ? .85 : 1);
      for (let i = 0; i < duration; i++) {
        const time = i / audio.sampleRate;
        const first = Math.min(time * 950, 1) * Math.exp(-time * 85);
        const second = time > .012 ? .34 * Math.exp(-(time - .012) * 99) : 0;
        samples[offset + i] += (Math.random() * 2 - 1) * (first + second) * level;
      }
    });
  }
  const source = audio.createBufferSource();
  const band = audio.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 1850;
  band.Q.value = .65;
  source.buffer = applause;
  source.connect(band).connect(audioOutput);
  source.start();
}

function chime(correct) {
  if (!state.sound || !window.AudioContext) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      audioOutput = audio.createGain();
      audioOutput.connect(audio.destination);
    }
    audio.resume().catch(() => {});
    if (correct) {
      playApplause();
      return;
    }
    const now = audio.currentTime;
    [330, 247].forEach((note, index) => {
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      const start = now + index * 0.13;
      oscillator.frequency.value = note;
      volume.gain.setValueAtTime(0.1, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.21);
      oscillator.connect(volume).connect(audioOutput);
      oscillator.start(start);
      oscillator.stop(start + 0.22);
    });
  } catch {}
}

function celebrate(element) {
  element.classList.add('answer-celebration');
  chime(true);
}

function button(id, action) { app.querySelector('#' + id).onclick = action; }
function items(selector, action) {
  app.querySelectorAll(selector).forEach(el => el.onclick = () => action(Number(el.dataset.index)));
}
function page(markup) {
  app.innerHTML = markup;
  document.querySelector('#account').textContent = active ? student().name : '';
  window.scrollTo(0, 0);
}
document.querySelector('#home').onclick = () => active ? menu() : login();

function login() {
  page(`<section class="welcome">
    <h1 class="welcome-banner"><img src="assets/nong-tor-kham-cover.webp" width="1672" height="941"
      alt="น้องต่อคำ พาต่อประโยค เกมภาษาไทย ป.6 ดูภาพแล้วเรียงคำให้เป็นประโยค" fetchpriority="high"></h1>
    <form class="panel" id="join"><h2>เริ่มเล่น</h2>
    <label>ชื่อ–นามสกุล <input name="name" maxlength="90" required autocomplete="off"></label>
    <div class="fields"><label>ชั้น <input name="room" maxlength="24" placeholder="ป.6/1"></label>
    <label>เลขที่ <input name="number" maxlength="8" inputmode="numeric"></label></div>
    <label>สถานศึกษา (ถ้ามี) <input name="school" maxlength="100" placeholder="ใช้ในรายงาน PDF"></label><button class="primary" type="submit">เข้าเกม →</button>
    <p class="small">เกมเก็บชื่อและผลไว้ในเบราว์เซอร์ของเครื่องนี้</p></form></section>`);
  app.querySelector('#join').onsubmit = event => {
    event.preventDefault();
    const form = event.currentTarget;
    const {name, room, number, school} = Object.fromEntries(new FormData(form));
    if (!name.trim()) { form.elements.name.focus(); return; }
    active = JSON.stringify([name.trim().replace(/\s+/g, ' '), room.trim(), number.trim()]);
    state.profiles[active] ??= {name: name.trim(), room: room.trim(), number: number.trim(), passed: 0, records: {}, drafts: {}};
    if (school.trim()) student().school = school.trim();
    menu();
    save();
  };
}

function menu() {
  const records = currentRecords();
  const completed = tests.filter((group, index) => records[index]?.length === group.length).length;
  page(`<section class="panel intro"><span class="tag">ห้องเรียนภาษาไทย</span>
    <h1>พร้อมต่อประโยคหรือยัง?</h1><p>สวัสดี ${escapeHtml(student().name)} เลือกกิจกรรมที่อยากทำได้เลย</p></section>
    <div class="grid menu">
    <button id="grammar" class="card"><span>📖</span><strong>เรียนรู้และแยกประโยค</strong><small>ตัวอย่าง 6 ส่วน · แบบฝึก 5 ข้อ</small></button><button id="practice" class="card"><span>🧩</span><strong>ฝึกต่อประโยค</strong><small>ผ่านแล้ว ${student().passed} / 4 ด่าน</small></button>
    <button id="tests" class="card"><span>📝</span><strong>เลือกชุดทดสอบ</strong><small>ทำครบแล้ว ${completed} / ${tests.length} ชุด</small></button>
    <button id="results" class="card"><span>📊</span><strong>ดูผลของฉัน</strong><small>ดูคะแนนและพิมพ์รายงาน PDF</small></button></div>
    <button id="exit" class="quiet">จบการใช้งาน</button>`);
  button('grammar', grammarLesson);
  button('practice', practiceMenu);
  button('tests', testMenu);
  button('results', () => report());
  button('exit', () => { active = null; login(); });
}

function practiceMenu() {
  page(`<button id="back" class="quiet">← หน้าหลัก</button><h1>ด่านฝึกต่อประโยค</h1>
    <div class="grid">${practice.map((item, index) => `<button class="card stage" data-index="${index}" ${index > student().passed ? 'disabled' : ''}>
    <small>ด่าน ${index + 1}</small><strong>${item.name}</strong><small>${index < student().passed ? 'ผ่านแล้ว · ฝึกซ้ำได้' : index === student().passed ? 'เริ่มด่านนี้' : '🔒 ผ่านด่านก่อนหน้าเพื่อเปิด'}</small></button>`).join('')}</div>`);
  button('back', menu);
  items('.stage', index => puzzle(practice[index], {stage: index}));
}

function testMenu() {
  const cards = tests.map((group, index) => {
    const count = currentRecords()[index]?.length ?? 0;
    const draft = student().drafts[quizDraftKey(index, count)];
    const status = count === group.length ? '✓ ทำครบแล้ว · ดูผล' :
      count || draft ? 'ทำต่อ · ' + count + '/' + group.length + ' ข้อ' : 'เริ่มทำ';
    return `<button class="card set" data-index="${index}"><img src="${group[0].image}" alt="" loading="lazy">
      <small>ชุดที่ ${index + 1}</small><strong>${group.map(question => question.title).join(' · ')}</strong>
      <small>${status}</small></button>`;
  });
  page(`<button id="back" class="quiet">← หน้าหลัก</button><h1>เลือกชุดทดสอบ</h1>
    <p>${tests.length} ชุด · ${tests.flat().length} ข้อ · ใช้ภาพละ 1 ข้อ</p>
    <div class="grid">${cards.join('')}</div>`);
  button('back', menu);
  items('.set', startTest);
}

function quizDraftKey(set, index) {
  if (set >= establishedTests.length) return 'school-expansion-set-' + set;
  if (tests[set][index] !== secondTeacherTests[set][index]) return 'teacher-latest-set-' + set;
  if (tests[set][index] !== firstTeacherTests[set][index]) return 'teacher-final-set-' + set;
  return (tests[set][index] !== firstUniqueTests[set][index] ? 'revised-set-' : 'unique-set-') + set;
}

function startTest(set) {
  const next = currentRecords()[set]?.length ?? 0;
  if (next === tests[set].length) { report(set); return; }
  puzzle(tests[set][next], {set, next});
}

function puzzle(question, {stage, set, next}) {
  const training = stage !== undefined;
  const draftKey = training ? (stage === 1 || stage === 3 ? 'practice-v3-' : 'practice-v2-') + stage : quizDraftKey(set, next);
  const initial = () => question.answer.map((id, index) => question.locks.includes(index) ? id : null);
  const draft = student().drafts[draftKey];
  const savedPositions = training ? draft?.positions : draft;
  const placed = Array.isArray(savedPositions) ? savedPositions.filter(id => id !== null) : [];
  const validDraft = Array.isArray(savedPositions) && savedPositions.length === question.answer.length &&
    placed.every(id => question.answer.includes(id)) &&
    new Set(placed).size === placed.length &&
    question.locks.every(index => savedPositions[index] === question.answer[index]);
  let positions = validDraft ? savedPositions : initial();
  let lives = draft?.lives ?? 3;
  let helps = draft?.helps ?? 3;
  let picked = null;
  let passed = training && lives === 0;
  page(`<button id="back" class="quiet">← ${training ? 'ด่านฝึก' : 'เลือกชุดทดสอบ'}</button>
    <div class="puzzle"><section class="panel scene"><span class="tag">${training ? 'ด่านฝึก ' + (stage + 1) : 'ชุดที่ ' + (set + 1) + ' · ข้อ ' + (next + 1) + '/' + tests[set].length}</span>
    <h1>${training ? question.name : question.title}</h1>
    <img src="${question.image}" alt="ภาพประกอบเรื่อง${question.title}">
    ${training ? '' : `<p class="small">${question.origin}</p>`}</section>
    <section class="panel board"><h2>เรียงป้ายคำให้ตรงกับภาพ</h2>
    <p>ลากป้ายหรือคลิกป้ายแล้วเลือกช่อง ${question.locks.length ? 'ช่อง 🔒 มีคำกำหนดไว้แล้ว' : ''}</p>
    ${training ? `<div class="game-tools"><span id="lives" role="status"></span>
    <button id="help" type="button">✨ เติมคำ</button></div>
    <details id="solution" hidden><summary>ดูเฉลยประโยค</summary>
    <p>${answerText(question, question.answer)}</p></details>` : ''}
    <div id="slots" class="slots" aria-label="ช่องคำตอบ"></div>
    <h3>ป้ายคำ</h3><div id="bank" class="bank" aria-label="กองป้ายคำ"></div>
    <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
    <div class="actions"><button id="reset" class="quiet">คืนป้าย</button>
    <button id="send" class="primary">ส่งคำตอบ</button></div></section></div>`);
  button('back', training ? practiceMenu : testMenu);

  const slots = app.querySelector('#slots');
  const bank = app.querySelector('#bank');
  const feedback = app.querySelector('#feedback');
  const send = app.querySelector('#send');
  const reset = app.querySelector('#reset');
  const label = id => `<small>${id + 1}</small> ${escapeHtml(question.words[id])}`;

  const help = app.querySelector('#help');
  const solution = app.querySelector('#solution');

  function paint() {
    if (training) {
      app.querySelector('#lives').textContent = '❤️'.repeat(lives) + ' ชีวิต ' + lives + '/3';
      help.textContent = '✨ เติมคำ (' + helps + '/3)';
      help.disabled = passed || helps === 0 || positions.every((id, index) => id === question.answer[index]);
      solution.hidden = !passed;
    }
    slots.innerHTML = positions.map((id, index) => {
      const locked = question.locks.includes(index);
      return `<button class="slot ${id !== null ? "filled tone-" + id % 4 : ""} ${locked ? "locked" : ""} ${picked !== null && picked === id ? 'picked' : ''}" data-index="${index}"
        aria-label="ลำดับที่ ${index + 1} ${id === null ? 'ว่าง' : escapeHtml(question.words[id])}"
        ${locked || passed ? 'disabled' : ''}><span class="ordinal">${index + 1}${locked ? ' 🔒' : ''}</span>
        <span ${id !== null && !locked && !passed ? 'draggable="true" data-word="' + id + '"' : ''}>${id === null ? 'วางป้าย' : label(id)}</span></button>`;
    }).join('');
    bank.innerHTML = question.words.map((_, id) => positions.includes(id) ? '' :
      `<button class="tile ${picked === id ? 'picked' : ''}" data-word="${id}" draggable="true" aria-pressed="${picked === id}">${label(id)}</button>`).join('')
      + '<button id="return" class="quiet">คืนป้ายที่เลือกกลับกอง</button>';
    slots.querySelectorAll('.slot').forEach(el => el.onclick = () => {
      const index = Number(el.dataset.index);
      if (picked !== null) move(picked, index);
      else if (positions[index] !== null) select(positions[index]);
    });
    bank.querySelectorAll('.tile').forEach(el => el.onclick = () => select(Number(el.dataset.word)));
    const returnTile = app.querySelector('#return');
    returnTile.disabled = picked === null || !positions.includes(picked) || passed;
    returnTile.onclick = () => move(picked, null);
  }
  function select(id) {
    picked = picked === id ? null : id;
    paint();
    (app.querySelector('.picked') || app.querySelector('[data-word="' + id + '"]'))?.focus();
  }
  function move(id, target) {
    if (passed || !Number.isInteger(id) || id < 0 || id >= question.words.length || question.locks.includes(target)) return;
    const previous = positions.indexOf(id);
    if (question.locks.includes(previous)) return;
    if (previous >= 0) positions[previous] = target === null ? null : positions[target];
    if (target !== null) positions[target] = id;
    picked = null;
    storeDraft();
    paint();
    if (target !== null) slots.querySelector('[data-index="' + target + '"]').focus();
  }
  function storeDraft() {
    student().drafts[draftKey] = training ? {positions, lives, helps} : positions;
    save();
    feedback.textContent = '';
    feedback.className = 'feedback';
  }
  app.querySelector('.board').ondragstart = event => {
    const tile = event.target.closest('[data-word]');
    if (tile) event.dataTransfer.setData('text/plain', tile.dataset.word);
  };
  app.querySelector('.board').ondragover = event => {
    if (event.target.closest('.slot:not(:disabled), #bank')) event.preventDefault();
  };
  app.querySelector('.board').ondrop = event => {
    event.preventDefault();
    const word = event.dataTransfer.getData('text/plain');
    if (!/^\d+$/.test(word)) return;
    const slot = event.target.closest('.slot:not(:disabled)');
    if (slot || event.target.closest('#bank')) move(Number(word), slot ? Number(slot.dataset.index) : null);
  };
  reset.onclick = () => { positions = initial(); picked = null; storeDraft(); paint(); };
  function showRestart() {
    passed = true;
    paint();
    reset.disabled = true;
    feedback.className = 'feedback retry';
    feedback.textContent = 'หมดชีวิตแล้ว ดูเฉลยเพื่อทบทวน แล้วเริ่มด่านนี้ใหม่ได้เลย';
    send.textContent = 'เริ่มด่านนี้ใหม่ ↻';
    send.onclick = () => {
      delete student().drafts[draftKey];
      save();
      puzzle(question, {stage});
    };
  }
  if (training) help.onclick = () => {
    const index = question.answer.findIndex((id, position) => positions[position] !== id);
    if (passed || helps === 0 || index < 0) return;
    helps -= 1;
    move(question.answer[index], index);
    feedback.textContent = 'เติมคำในช่องที่ ' + (index + 1) + ' แล้ว · เหลือตัวช่วย ' + helps + ' ครั้ง';
  };
  send.onclick = () => {
    if (positions.includes(null)) {
      feedback.textContent = 'วางป้ายให้ครบทุกช่องก่อนส่ง';
      return;
    }
    const correct = isCorrectAnswer(question, positions);
    if (training) {
      feedback.className = 'feedback ' + (correct ? 'success' : 'retry');
      feedback.textContent = correct ? '✓ เรียงได้ถูกต้อง' : 'ลองอ่านอีกครั้ง · ' + question.hint;
      if (!correct) {
        chime(false);
        lives -= 1;
        storeDraft();
        paint();
        if (lives === 0) { showRestart(); return; }
        feedback.className = 'feedback retry';
        feedback.textContent = 'ยังเรียงไม่ถูก · เหลือ ' + lives + ' ชีวิต · ' + question.hint;
        return;
      }
      passed = true;
      celebrate(app.querySelector('.board'));
      student().passed = Math.max(student().passed, stage + 1);
      delete student().drafts[draftKey];
      save();
      paint();
      reset.disabled = true;
      send.textContent = stage < practice.length - 1 ? 'ด่านต่อไป →' : 'เลือกชุดทดสอบ →';
      send.onclick = () => stage < practice.length - 1
        ? puzzle(practice[stage + 1], {stage: stage + 1}) : testMenu();
      return;
    }
    const entries = currentRecords()[set] ??= [];
    entries.push({positions: [...positions], revision: 8, date: new Date().toISOString()});
    delete student().drafts['unique-set-' + set];
    delete student().drafts['revised-set-' + set];
    delete student().drafts['teacher-final-set-' + set];
    delete student().drafts[draftKey];
    save();
    if (entries.length === tests[set].length) {
      report(set);
      if (entries.some((record, index) => recordScore(record, set, index) === 2)) celebrate(app.querySelector('.report'));
      else chime(false);
    } else {
      passed = true;
      paint();
      reset.disabled = true;
      feedback.textContent = '✓ บันทึกคำตอบแล้ว';
      send.textContent = 'ข้อต่อไป →';
      send.onclick = () => startTest(set);
    }
  };
  if (training && lives === 0) showRestart();
  else paint();
}

function isCorrectAnswer(question, positions) {
  return positions.length === question.answer.length &&
    [question.answer, ...(question.alternatives ?? [])].some(answer =>
      positions.every((id, index) => question.words[id]?.trim() === question.words[answer[index]].trim())
    );
}

function recordQuestion(entry, set, index) {
  const groups = entry.revision === 8 ? tests : entry.revision === 7 ? secondTeacherTests :
    entry.revision === 6 ? firstTeacherTests :
    entry.revision === 5 ? firstUniqueTests :
    entry.revision === 4 ? mixedTests :
    entry.revision === 3 ? reviewedTests :
    entry.revision === 2 ? revisionTwoTests : previousTests;
  return groups[set][index];
}

function recordScore(entry, set, index) {
  return isCorrectAnswer(recordQuestion(entry, set, index), entry.positions) ? 2 : 0;
}

function answerText(question, order) {
  return escapeHtml(order.map(id => question.words[id]).join('').replace(/ๆ(?=\S)/g, 'ๆ '));
}

function report(onlySet, archive = false) {
  const person = student();
  const records = archive ? person.records : currentRecords();
  const complete = Object.keys(records).map(Number).filter(index => records[index].length === (archive ? 3 : tests[index]?.length));
  const shown = archive ? Object.keys(records).map(Number) : onlySet === undefined ? complete : [onlySet];
  const allowed = archive ? shown.length > 0 : onlySet === undefined ? complete.length === tests.length : complete.includes(onlySet);
  const sum = index => records[index].reduce((total, entry, j) => total + recordScore(entry, index, j), 0);
  const total = shown.reduce((value, index) => value + sum(index), 0);
  const maximum = shown.reduce((value, index) => value + records[index].length * 2, 0);
  const date = entry => new Intl.DateTimeFormat('th-TH', {dateStyle: 'medium', timeStyle: 'short'}).format(new Date(entry.date));
  page(`<div class="actions screen-only"><button id="back" class="quiet">← เลือกชุดทดสอบ</button>
    <button id="all" class="quiet">ดูผลชุดปัจจุบัน</button>
    ${!archive && Object.keys(person.records).length ? '<button id="archive" class="quiet">ประวัติชุดเดิม</button>' : ''}
    <button id="print" class="primary" ${allowed ? '' : 'disabled'}>พิมพ์ / บันทึก PDF</button></div>
    ${!archive && onlySet === undefined && !allowed ? `<p class="screen-only">ทำครบทั้ง ${tests.length} ชุดเพื่อออกรายงานรวม หรือเปิดรายงานรายชุดที่ทำครบแล้ว</p>` : ''}
    <article class="panel report ${onlySet === undefined ? 'report-all' : ''}"><div class="report-head">${person.school ? `<p><strong>${escapeHtml(person.school)}</strong></p>` : ''}<p>กลุ่มสาระการเรียนรู้ภาษาไทย · ชั้นประถมศึกษาปีที่ 6</p>
    <h1>รายงานผลการเรียงประโยคจากภาพ</h1><p>${archive ? 'ประวัติจากชุดเดิม' : onlySet === undefined ? 'สรุปทุกชุดที่ทำครบ' : 'รายงานชุดที่ ' + (onlySet + 1)}</p></div>
    <p><strong>ชื่อ–นามสกุล</strong> ${escapeHtml(person.name)} &nbsp; <strong>ชั้น</strong> ${escapeHtml(person.room || '—')} &nbsp;
    <strong>เลขที่</strong> ${escapeHtml(person.number || '—')}</p>
    <p class="score">คะแนนรวม ${total} / ${maximum}</p>
    ${shown.length ? `<table><thead><tr><th>ชุด</th><th>ภาพแรก</th><th>คะแนน</th></tr></thead><tbody>
    ${shown.map(index => `<tr><td>${index + 1}</td><td>${recordQuestion(records[index][0], index, 0).title}</td><td>${sum(index)} / ${records[index].length * 2}</td></tr>`).join('')}</tbody></table>` : '<p>ยังไม่มีชุดที่ทำครบ</p>'}
    ${shown.map(index => {
      const entries = records[index];
      const questions = entries.map((entry, j) => recordQuestion(entry, index, j));
      const sharedImage = questions.every(question => question.image === questions[0].image);
      return `<section class="report-set"><h2>ชุดที่ ${index + 1}${sharedImage ? ' · ' + questions[0].title : ''}</h2>
      ${sharedImage ? `<img src="${questions[0].image}" alt="ภาพประกอบเรื่อง${questions[0].title}">` : ''}
      ${entries.map((entry, j) => {
        const question = questions[j];
        const score = recordScore(entry, index, j);
        return `<div class="review ${sharedImage ? '' : 'review-with-image'}">
          ${sharedImage ? '' : `<img src="${question.image}" alt="ภาพประกอบเรื่อง${question.title}">`}
          <div><h3>ข้อ ${j + 1} · ${sharedImage ? '' : question.title + ' · '}${score}/2 คะแนน · ${score ? 'ถูกต้อง' : 'ควรทบทวน'}</h3>
          <p class="small">${question.origin} · ${date(entry)}</p>
          <p><strong>คำตอบที่ส่ง</strong> ${answerText(question, entry.positions)}</p>
          <p><strong>ตัวอย่างเฉลย</strong> ${answerText(question, question.answer)}</p></div></div>`;
      }).join('')}</section>`;
    }).join('')}</article>`);
  button('back', testMenu);
  button('all', () => report());
  if (app.querySelector('#archive')) button('archive', () => report(undefined, true));
  button('print', async () => {
    await Promise.all([...app.querySelectorAll('.report img')].map(img => img.decode().catch(() => {})));
    window.print();
  });
}

login();
