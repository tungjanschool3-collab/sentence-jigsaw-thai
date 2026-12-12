const sentenceParts = [
  ['ประธาน', 'ใครหรืออะไรเป็นผู้ทำหรืออยู่ในสภาพนั้น', 'เด็กหญิง'],
  ['ส่วนขยายประธาน', 'ประธานคนไหน สิ่งไหน หรือมีลักษณะอย่างไร', 'ที่อยู่ข้างแปลงผัก'],
  ['กริยา', 'คำที่บอกการกระทำ สภาพ หรือความเป็นไปของประธาน', 'เก็บ'],
  ['ส่วนขยายกริยา', 'ทำอย่างไร เมื่อไร หรือที่ไหน', 'อย่างระมัดระวัง'],
  ['กรรม', 'สิ่งที่กริยากระทำต่อคือใครหรืออะไร', 'ผัก'],
  ['ส่วนขยายกรรม', 'กรรมชิ้นไหน ชนิดไหน หรือมีลักษณะอย่างไร', 'ที่มีใบสีเขียว']
];

const grammarExercises = [
  {scene:0, parts:[[0,'นักเรียน'],[2,'ปลูก'],[4,'ต้นกล้า']], focus:'เริ่มที่กริยา “ปลูก” แล้วถามว่าใครปลูก และปลูกอะไร'},
  {scene:2, parts:[[0,'เด็กชาย'],[1,'ที่นั่งอยู่หน้าโต๊ะ'],[2,'อ่าน'],[4,'หนังสือ'],[3,'อย่างตั้งใจ']], focus:'“ที่นั่งอยู่หน้าโต๊ะ” บอกว่าเด็กชายคนไหน จึงขยายประธาน ส่วน “อย่างตั้งใจ” บอกวิธีอ่าน จึงขยายกริยา'},
  {scene:3, parts:[[0,'นักเรียน'],[2,'คัดแยก'],[4,'ขวดพลาสติก'],[5,'ที่ใช้แล้ว'],[3,'อย่างระมัดระวัง']], focus:'“ที่ใช้แล้ว” บอกลักษณะของขวดพลาสติก ขวดพลาสติกเป็นกรรมของ “คัดแยก”'},
  {scene:6, parts:[[0,'เด็กหญิง'],[1,'ที่อยู่ข้างแปลงผัก'],[2,'เก็บ'],[4,'ผัก'],[5,'ที่มีใบสีเขียว'],[3,'อย่างระมัดระวัง']], focus:'ส่วนขยายที่ขึ้นต้นด้วย “ที่” เหมือนกัน ให้ดูว่าขยายคำนามใด แล้วดูว่าคำนามนั้นเป็นประธานหรือกรรม'},
  {scene:7, parts:[[0,'เด็กสองคน'],[2,'นั่งพัก'],[3,'ใต้ต้นไม้ใหญ่']], focus:'“ใต้ต้นไม้ใหญ่” ตอบว่านั่งพักที่ไหน จึงขยายกริยา ประโยคนี้ไม่มีกรรม'}
];

function grammarLesson() {
  page(`<button id="back" class="quiet">← หน้าหลัก</button>
    <section class="panel grammar-hero"><span class="tag">เรียนก่อนลงมือ</span>
    <h1>แยกส่วนของประโยค</h1><p>มองหาคำที่บอกว่าใครทำอะไร แล้วดูว่าคำอื่น ๆ ขยายส่วนไหน</p>
    <h2>ลองอ่านประโยคตัวอย่าง</h2>
    <p class="model-sentence">${grammarExercises[3].parts.map(([role, word]) =>
      `<span class="role-${role}">${word}</span>`).join(' ')}</p></section>
    <div class="grid grammar-guide">${sentenceParts.map(([name, prompt, example], role) =>
      `<article class="card role-${role}"><h2>${name}</h2><p>${prompt}</p><strong>${example}</strong></article>`).join('')}</div>
    <section class="panel remember"><h2>จุดที่ควรจำ</h2>
    <ul><li>หากริยาหลักก่อน แล้วถามว่า <strong>ใครทำ</strong> เพื่อหาประธาน และ <strong>การกระทำนั้นเกิดกับใครหรือสิ่งใด</strong> เพื่อหากรรม</li>
    <li>ตามหาคำที่ส่วนขยายอธิบาย เช่น “ที่มีใบสีเขียว” อธิบาย “ผัก” จึงเป็นส่วนขยายกรรม</li>
    <li>ถ้าคำตอบบอกว่า <strong>ทำอย่างไร เมื่อไร หรือที่ไหน</strong> ให้ลองตรวจว่าเป็นส่วนขยายกริยา เช่น “นั่งพักใต้ต้นไม้”</li>
    <li>ประโยคอาจมีเพียงประธานกับกริยา เช่น “เด็กยิ้ม” และอาจมีส่วนขยายได้ตามความหมาย</li></ul>
    <button id="begin-grammar" class="primary">เริ่มฝึกแยก 5 ข้อ →</button></section>`);
  button('back', menu);
  button('begin-grammar', () => grammarPractice(0, 0));
}

function grammarPractice(index, score) {
  const exercise = grammarExercises[index];
  const scene = exercise.scene === 6 ? gardenQuestion : source[exercise.scene];
  const roles = sentenceParts.map((_, role) => role);
  for (let i = roles.length - 1; i > 0; i--) {
    const swap = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[swap]] = [roles[swap], roles[i]];
  }
  const placement = exercise.parts.map(() => null);
  let selected = null;
  let checked = false;
  let complete = false;
  let firstTry = true;
  let earned = 0;

  page(`<button id="back" class="quiet">← บทเรียน</button>
    <div class="puzzle"><section class="panel scene"><span class="tag">ฝึกแยกประโยค · ข้อ ${index + 1}/${grammarExercises.length}</span>
    <h1>${scene.title}</h1><img src="${scene.image}" alt="ภาพประกอบเรื่อง${scene.title}"></section>
    <section class="panel board" id="grammar-board"><h2>วางป้ายบอกหน้าที่ของคำ</h2>
    <p class="model-sentence">${exercise.parts.map(([, word]) => word).join(' ')}</p>
    <p>ลากป้ายหรือคลิกป้ายแล้วเลือกช่องข้างคำ วางสลับกันได้ และบางป้ายอาจเหลือในกอง</p>
    <div id="grammar-slots" aria-label="ช่องวางป้ายหน้าที่"></div>
    <h3>ป้ายหน้าที่</h3><div class="bank" id="grammar-bank" aria-label="กองป้ายหน้าที่"></div>
    <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
    <div class="actions"><button id="reset-grammar" class="quiet">คืนป้ายทั้งหมด</button>
    <button id="check" class="primary">ตรวจคำตอบ</button>
    <button id="next-grammar" class="quiet" hidden>${index + 1 === grammarExercises.length ? 'ดูผลการฝึก' : 'ข้อต่อไป →'}</button></div></section></div>`);

  button('back', grammarLesson);
  const board = app.querySelector('#grammar-board');
  const slots = app.querySelector('#grammar-slots');
  const bank = app.querySelector('#grammar-bank');
  const feedback = app.querySelector('#feedback');
  const check = app.querySelector('#check');
  const reset = app.querySelector('#reset-grammar');

  function paint() {
    slots.innerHTML = exercise.parts.map(([role, word], part) => {
      const id = placement[part];
      const name = id === null ? 'วางป้าย' : sentenceParts[id][0];
      const mark = checked ? (role === id ? ['success', '✓ ถูก'] : ['retry', '↻ ลองทบทวน']) : ['', ''];
      return `<div class="grammar-row"><strong>${word}</strong>
        <button class="grammar-slot slot ${id === null ? '' : 'filled'} ${id !== null && selected === id ? 'picked' : ''}"
          data-part="${part}" aria-label="${word} · ${name}" ${complete ? 'disabled' : ''}>
          <span ${id !== null && !complete ? 'draggable="true" data-role="' + id + '"' : ''}>${name}</span></button>
        <span class="grammar-mark ${mark[0]}">${mark[1]}</span></div>`;
    }).join('');
    bank.innerHTML = roles.filter(role => !placement.includes(role)).map(role => `
      <button class="tile ${selected === role ? 'picked' : ''}" data-role="${role}" draggable="true"
        aria-pressed="${selected === role}" ${complete ? 'disabled' : ''}>${sentenceParts[role][0]}</button>`).join('')
      + '<button id="return-grammar" class="quiet">คืนป้ายที่เลือก</button>';
    const returnTile = bank.querySelector('#return-grammar');
    returnTile.disabled = complete || selected === null || !placement.includes(selected);
    returnTile.onclick = () => move(selected, null);
    reset.disabled = complete || placement.every(role => role === null);
  }

  function clearFeedback() {
    checked = false;
    feedback.textContent = '';
    feedback.className = 'feedback';
  }

  function move(role, target) {
    if (complete || !roles.includes(role)) return;
    const previous = placement.indexOf(role);
    if (previous >= 0) placement[previous] = target === null ? null : placement[target];
    if (target !== null) placement[target] = role;
    selected = null;
    clearFeedback();
    paint();
    (target === null ? bank.querySelector('[data-role="' + role + '"]') :
      slots.querySelector('[data-part="' + target + '"]')).focus();
  }

  function select(role, selector) {
    selected = selected === role ? null : role;
    paint();
    board.querySelector(selector).focus();
    feedback.textContent = selected === null ? 'ยกเลิกการเลือกป้าย' : 'เลือกป้าย “' + sentenceParts[role][0] + '” แล้ว';
    feedback.className = 'feedback';
  }

  board.addEventListener('click', event => {
    const slot = event.target.closest('[data-part]');
    const tile = event.target.closest('.tile[data-role]');
    if (complete) return;
    if (slot) {
      const part = Number(slot.dataset.part);
      const role = placement[part];
      if (selected !== null && selected !== role) move(selected, part);
      else if (role !== null) select(role, '[data-part="' + part + '"]');
    } else if (tile) {
      select(Number(tile.dataset.role), '.tile[data-role="' + tile.dataset.role + '"]');
    }
  });
  board.ondragstart = event => {
    const tile = event.target.closest('[data-role]');
    if (tile && !complete) event.dataTransfer.setData('text/plain', tile.dataset.role);
  };
  board.ondragover = event => {
    if (!complete && event.target.closest('[data-part], #grammar-bank')) event.preventDefault();
  };
  board.ondrop = event => {
    const slot = event.target.closest('[data-part]');
    if (complete || (!slot && !event.target.closest('#grammar-bank'))) return;
    event.preventDefault();
    const role = event.dataTransfer.getData('text/plain');
    if (/^[0-5]$/.test(role)) move(Number(role), slot ? Number(slot.dataset.part) : null);
  };
  reset.onclick = () => {
    placement.fill(null);
    selected = null;
    clearFeedback();
    paint();
    bank.querySelector('.tile').focus();
  };
  check.onclick = () => {
    if (placement.includes(null)) {
      feedback.className = 'feedback retry';
      feedback.textContent = 'วางป้ายให้ครบทุกช่องก่อนตรวจคำตอบ';
      slots.querySelector('[data-part="' + placement.indexOf(null) + '"]').focus();
      return;
    }
    complete = exercise.parts.every(([role], part) => placement[part] === role);
    checked = true;
    if (firstTry && complete) earned = 1;
    firstTry = false;
    selected = null;
    if (complete) celebrate(board);
    else chime(false);
    paint();
    feedback.className = 'feedback ' + (complete ? 'success' : 'retry');
    feedback.textContent = (complete ? '✓ แยกถูกครบ · ' : 'ลองแก้ช่องที่ทำเครื่องหมายไว้ · ') + exercise.focus;
    if (complete) {
      check.disabled = true;
      const next = app.querySelector('#next-grammar');
      next.hidden = false;
      next.focus();
    }
  };
  paint();
  button('next-grammar', () => {
    if (index + 1 < grammarExercises.length) { grammarPractice(index + 1, score + earned); return; }
    student().grammarBest = Math.max(student().grammarBest ?? 0, score + earned);
    save();
    page(`<section class="panel intro"><h1>ฝึกแยกประโยคครบแล้ว</h1>
      <p>ตอบถูกครบตั้งแต่ครั้งแรก ${score + earned} / ${grammarExercises.length} ข้อ</p>
      <div class="actions"><button id="again" class="quiet">กลับไปทบทวน</button>
      <button id="continue" class="primary">ไปฝึกต่อจิ๊กซอว์ →</button></div></section>`);
    button('again', grammarLesson);
    button('continue', practiceMenu);
  });
}
