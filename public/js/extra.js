/* Lente da abertura: segue o ponteiro; o controle deslizante aumenta o foco. */
(() => {
  const l = document.querySelector('[data-lente]'); if (!l) return;
  l.addEventListener('pointermove', e => { if (e.target.closest('.foco')) return; const r = l.getBoundingClientRect(); l.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); l.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); });
  l.querySelector('input').addEventListener('input', e => l.style.setProperty('--d', e.target.value * 1.6));
})();
