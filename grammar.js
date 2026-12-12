const sentenceParts = [
  ['ประธาน', 'ใครหรืออะไรเป็นผู้ทำหรืออยู่ในสภาพนั้น', 'เด็กชาย'],
  ['ส่วนขยายประธาน', 'ประธานคนไหน สิ่งไหน หรือมีลักษณะอย่างไร', 'ที่สวมหมวกสีแดง'],
  ['กริยา', 'ประธานทำอะไรหรืออยู่ในสภาพใด', 'รด'],
  ['ส่วนขยายกริยา', 'ทำอย่างไร เมื่อไร หรือที่ไหน', 'อย่างระมัดระวัง'],
  ['กรรม', 'สิ่งที่กริยากระทำต่อคือใครหรืออะไร', 'ต้นกล้า'],
  ['ส่วนขยายกรรม', 'กรรมชิ้นไหน ชนิดไหน หรือมีลักษณะอย่างไร', 'ที่เพิ่งปลูก']
];

const grammarExercises = [
  {scene:0, parts:[[0,'นักเรียน'],[2,'ปลูก'],[4,'ต้นกล้า']], focus:'เริ่มที่กริยา “ปลูก” แล้วถามว่าใครปลูก และปลูกอะไร'},
  {scene:2, parts:[[0,'เด็กชาย'],[1,'ที่นั่งอยู่หน้าโต๊ะ'],[2,'อ่าน'],[4,'หนังสือ'],[3,'อย่างตั้งใจ']], focus:'“ที่นั่งอยู่หน้าโต๊ะ” บอกว่าเด็กชายคนไหน จึงขยายประธาน ส่วน “อย่างตั้งใจ” บอกวิธีอ่าน จึงขยายกริยา'},
  {scene:3, parts:[[0,'นักเรียน'],[2,'คัดแยก'],[4,'ขวดพลาสติก'],[5,'ที่ใช้แล้ว'],[3,'อย่างระมัดระวัง']], focus:'“ที่ใช้แล้ว” บอกลักษณะของขวดพลาสติก ขวดพลาสติกเป็นกรรมของ “คัดแยก”'},
  {scene:0, parts:[[0,'เด็กชาย'],[1,'ที่สวมหมวกสีแดง'],[2,'รด'],[4,'ต้นกล้า'],[5,'ที่เพิ่งปลูก'],[3,'อย่างระมัดระวัง']], focus:'ส่วนขยายที่ขึ้นต้นด้วย “ที่” เหมือนกัน ให้ดูว่าขยายคำนามใด แล้วดูว่าคำนามนั้นเป็นประธานหรือกรรม'},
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
    <ul><li>หากริยาหลักก่อน แล้วถามว่า <strong>ใครทำ</strong> เพื่อหาประธาน และ <strong>ทำอะไรกับใครหรือสิ่งใด</strong> เพื่อหากรรม</li>
    <li>ตามหาคำที่ส่วนขยายอธิบาย เช่น “ที่เพิ่งปลูก” อธิบาย “ต้นกล้า” จึงเป็นส่วนขยายกรรม</li>
    <li>ถ้าคำตอบบอกว่า <strong>ทำอย่างไร เมื่อไร หรือที่ไหน</strong> ให้ลองตรวจว่าเป็นส่วนขยายกริยา เช่น “นั่งพักใต้ต้นไม้”</li>
    <li>ประโยคอาจมีเพียงประธานกับกริยา เช่น “เด็กยิ้ม” และอาจมีส่วนขยายได้ตามความหมาย</li></ul>
    <button id="begin-grammar" class="primary">เริ่มฝึกแยก 5 ข้อ →</button></section>`);
  button('back', menu);
  button('begin-grammar', () => grammarPractice(0, 0));
}

function grammarPractice(index, score) {
  const exercise = grammarExercises[index];
  const scene = source[exercise.scene];
  page(`<button id="back" class="quiet">← บทเรียน</button>
    <div class="puzzle"><section class="panel scene"><span class="tag">ฝึกแยกประโยค · ข้อ ${index + 1}/${grammarExercises.length}</span>
    <h1>${scene.title}</h1><img src="${scene.image}" alt="ภาพประกอบเรื่อง${scene.title}"></section>
    <section class="panel board"><h2>ป้ายคำนี้ทำหน้าที่อะไร?</h2>
    <p class="model-sentence">${exercise.parts.map(([, word]) => word).join(' ')}</p>
    <form id="grammar-form" class="grammar-form">${exercise.parts.map(([, word], part) =>
      `<label class="grammar-row"><strong>${word}</strong><select name="part-${part}" required>
      <option value="">เลือกหน้าที่</option>${sentenceParts.map(([name], role) =>
        `<option value="${role}">${name}</option>`).join('')}</select><span class="grammar-mark"></span></label>`).join('')}
    <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
    <div class="actions"><button id="check" class="primary">ตรวจคำตอบ</button>
    <button id="next-grammar" class="quiet" type="button" hidden>${index + 1 === grammarExercises.length ? 'ดูผลการฝึก' : 'ข้อต่อไป →'}</button></div></form></section></div>`);
  button('back', grammarLesson);
  const form = app.querySelector('#grammar-form');
  const feedback = app.querySelector('#feedback');
  let firstTry = true;
  let earned = 0;
  form.onsubmit = event => {
    event.preventDefault();
    const selects = [...form.querySelectorAll('select')];
    const marks = [...form.querySelectorAll('.grammar-mark')];
    const correct = exercise.parts.map(([role], part) => selects[part].value === String(role));
    correct.forEach((right, part) => {
      marks[part].textContent = right ? '✓ ถูก' : '↻ ลองทบทวน';
      marks[part].className = 'grammar-mark ' + (right ? 'success' : 'retry');
    });
    const all = correct.every(Boolean);
    if (firstTry && all) earned = 1;
    firstTry = false;
    chime(all);
    feedback.className = 'feedback ' + (all ? 'success' : 'retry');
    feedback.textContent = (all ? '✓ แยกถูกครบ · ' : 'ลองแก้ช่องที่ทำเครื่องหมายไว้ · ') + exercise.focus;
    if (all) {
      selects.forEach(select => { select.disabled = true; });
      app.querySelector('#check').disabled = true;
      const next = app.querySelector('#next-grammar');
      next.hidden = false;
      next.focus();
    }
  };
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
