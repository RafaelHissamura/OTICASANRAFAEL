/* Lente da abertura: segue o ponteiro; o controle deslizante aumenta o foco. */
(() => {
  const l = document.querySelector('[data-lente]'); if (!l) return;
  l.addEventListener('pointermove', e => { if (e.target.closest('.foco')) return; const r = l.getBoundingClientRect(); l.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); l.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); });
  l.querySelector('input').addEventListener('input', e => l.style.setProperty('--d', e.target.value * 1.6));
})();

/* Orçamento: uma pergunta por vez. */
(() => {
  const f = document.querySelector('.tabela'); if (!f) return;
  const et = [...f.querySelectorAll('[data-etapa]')], le = f.querySelectorAll('.letras span'), [vai, volta, fim, onde] = ['vai', 'volta', 'fim', 'onde'].map(n => f.querySelector(`[data-${n}]`));
  let n = 0;
  const mostra = foco => {
    et.forEach((e, i) => e.classList.toggle('on', i === n)); le.forEach((e, i) => e.classList.toggle('on', i === n));
    const u = n === et.length - 1; vai.hidden = u; fim.hidden = !u; volta.hidden = !n; onde.textContent = u ? 'Tudo pronto' : `Pergunta ${n + 1} de ${et.length - 1}`;
    if (foco) (et[n].querySelector('input') || fim).focus({ preventScroll: true });
  };
  const anda = () => { const ruim = [...et[n].querySelectorAll('[data-campo]')].filter(g => !PEDIDO.checa(g)); if (ruim.length) ruim[0].querySelector('input').focus(); else { n++; mostra(true); } };
  vai.addEventListener('click', anda); volta.addEventListener('click', () => { n--; mostra(true); });
  document.addEventListener('submit', e => { if (n < et.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); anda(); } }, true);
  mostra(false);
})();
