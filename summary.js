'use strict';

function summarySentence(question, order) {
  return order.map(id => question.words[id]).join('').replace(/ๆ(?=\S)/g, 'ๆ ');
}

function showAnswers() {
  document.querySelector('#summary-count').textContent =
    tests.length + ' ชุด · ' + tests.flat().length + ' ภาพ · ภาพละ 1 ข้อ';

  document.querySelector('#summary-links').innerHTML = tests.map((_, set) =>
    `<a class="quiet section-link" href="#set-${set + 1}">ชุดที่ ${set + 1}</a>`
  ).join('');

  document.querySelector('#answer-list').innerHTML = tests.map((group, set) => `
    <section id="set-${set + 1}" class="summary-set" aria-labelledby="heading-${set + 1}">
      <h2 id="heading-${set + 1}">ชุดที่ ${set + 1}</h2>
      <div class="summary-grid">
        ${group.map((question, index) => `
          <article class="panel summary-card">
            <img src="${question.image}" alt="ภาพ${question.title}" loading="lazy">
            <div class="summary-text">
              <h3>ข้อ ${index + 1} · ${question.title}</h3>
              <p class="summary-answer">${summarySentence(question, question.answer)}</p>
              <p class="small">ลำดับป้าย ${question.answer.map(id => id + 1).join(' → ')}</p>
              ${(question.alternatives ?? []).map(order =>
                `<p class="summary-alternative"><strong>ตอบได้อีกแบบ</strong> ${summarySentence(question, order)}</p>`
              ).join('')}
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `).join('');
}

const answerForm = document.querySelector('#answer-form');
const answerCode = document.querySelector('#answer-code');
const answerMessage = document.querySelector('#answer-message');
const answerSubmit = document.querySelector('#answer-submit');
const answerCodeHash = 'bcaac105c75e7c19ae4e3d6417975722a986d53a115fa7e697235f880797cbbd';

answerCode.addEventListener('input', () => {
  answerCode.removeAttribute('aria-invalid');
  answerMessage.textContent = '';
});

answerForm.addEventListener('submit', async event => {
  event.preventDefault();
  const code = answerCode.value.trim();
  if (!/^\d{9}$/.test(code)) {
    answerMessage.textContent = 'กรอกรหัสตัวเลขให้ครบ 9 หลัก';
    answerCode.setAttribute('aria-invalid', 'true');
    answerCode.focus();
    return;
  }
  answerSubmit.disabled = true;
  let hash;
  try {
    const bytes = new TextEncoder().encode(code);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    answerMessage.textContent = 'ตรวจรหัสไม่ได้ กรุณาเปิดผ่านลิงก์ GitHub Pages';
    return;
  } finally {
    answerSubmit.disabled = false;
  }
  if (hash !== answerCodeHash) {
    answerMessage.textContent = 'รหัสไม่ถูกต้อง กรุณาลองอีกครั้ง';
    answerCode.setAttribute('aria-invalid', 'true');
    answerCode.focus();
    answerCode.select();
    return;
  }
  answerForm.reset();
  showAnswers();
  document.querySelector('#answer-gate').hidden = true;
  document.querySelector('#summary-content').hidden = false;
  const section = document.getElementById(location.hash.slice(1));
  document.querySelector('#summary-title').focus({preventScroll: true});
  if (section) section.scrollIntoView();
});
