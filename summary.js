'use strict';

function summarySentence(question, order) {
  return order.map(id => question.words[id]).join('').replace(/ๆ(?=\S)/g, 'ๆ ');
}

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
