/* Situação da loja, pedido pelo WhatsApp e avisos com data. Nada é salvo nem enviado a servidores. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const G = window.LOJA.masc ? 'o' : 'a', L = window.LOJA, partes = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const hoje = `${partes.year}-${partes.month}-${partes.day}`, agora = `${partes.hour}:${partes.minute}`, dia = new Date(hoje + 'T12:00:00').getDay();

  // aviso temporário: some sozinho depois da data
  $$('[data-ate]').forEach(e => { if (hoje + 'T' + agora >= e.dataset.ate) e.remove(); });

  const fechadaAte = L.fechadaAte && hoje + 'T' + agora < L.fechadaAte;
  $$('[data-estado]').forEach(e => {
    const faixa = L.horas[dia].find(f => agora >= f[0] && agora < f[1]);
    const h = t => t.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
    if (fechadaAte) e.textContent = L.textoFechada;
    else if (L.feriados.includes(hoje)) e.textContent = 'Hoje pode haver horário especial. Confirme pelo WhatsApp.';
    else if (faixa) e.textContent = `Abert${G} agora, até ${h(faixa[1])}`;
    else {
      const depois = L.horas[dia].find(f => agora < f[0]);
      if (depois) e.textContent = `Fechad${G} agora. Abre hoje às ${h(depois[0])}`;
      else { let n = 1; while (!L.horas[(dia + n) % 7].length) n++; e.textContent = `Fechad${G} agora. Abre ${n === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][(dia + n) % 7]} às ${h(L.horas[(dia + n) % 7][0][0])}`; }
    }
  });
  $$('[data-dias]').forEach(e => { if (e.dataset.dias.includes(dia)) e.classList.add('hoje'); });

  const form = $('[data-pedido]');
  if (!form) return;
  const min = fechadaAte ? L.fechadaAte.slice(0, 10) : hoje;
  const veio = new URLSearchParams(location.search);
  $$('input[type=radio],input[type=checkbox]', form).forEach(i => { if (veio.getAll(i.name).includes(i.value)) i.checked = true; });
  $$('input[type=date]', form).forEach(i => { i.min = min; });
  $$('select', form).forEach(i => { const v = veio.get(i.name); if (v && [...i.options].some(o => o.value === v)) i.value = v; });
  const grupos = $$('[data-campo]', form);
  const valor = g => { const c = $$('input:checked', g).map(i => i.value); if (c.length) return c.join(', '); const t = $('input:not([type=radio]):not([type=checkbox]),select,textarea', g); const v = t ? t.value.trim() : ''; return t && t.type === 'date' && v ? v.split('-').reverse().join('/') : v; };
  const val = n => { const g = grupos.find(x => x.dataset.campo === n); return g ? valor(g) : ''; };
  // cada loja pode ter seu jeito de montar a mensagem (window.MONTA, em extra.js)
  const texto = () => window.MONTA ? form.dataset.pedido + '\n\n' + window.MONTA(grupos, val) : [form.dataset.pedido, '', ...grupos.map(g => [g.dataset.campo, valor(g)]).filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`)].join('\n');
  const previa = $('[data-previa]'), saida = $('[data-saida]');
  const falta = g => { const d = $('input[type=date]', g); if (g.hasAttribute('data-obrigatorio') && !valor(g)) return 'Preencha este item para continuar.'; return d && d.value && d.value < min ? `Escolha uma data a partir de ${min === hoje ? 'hoje' : min.split('-').reverse().slice(0, 2).join('/')}.` : ''; };
  const checa = g => { const m = falta(g), e = $('.erro', g); if (e) e.textContent = m; $$('input,select,textarea', g).forEach(i => i.setAttribute('aria-invalid', String(!!m))); return !m; };
  const pinta = () => { if (previa) previa.textContent = texto(); document.dispatchEvent(new CustomEvent('pedido')); };
  form.addEventListener('input', e => { const g = e.target.closest('[data-campo]'); if (g && $('.erro', g)?.textContent) checa(g); saida.textContent = ''; pinta(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ruins = grupos.filter(g => !checa(g));
    if (ruins.length) { ($('input:not([type=hidden]),select,textarea', ruins[0]) || $('button:not(:disabled)', ruins[0])).focus(); return; }
    const a = Object.assign(document.createElement('a'), { href: `https://wa.me/${L.zap}?text=${encodeURIComponent(texto())}`, target: '_blank', rel: 'noopener noreferrer', textContent: 'abra a conversa por aqui' });
    a.click(); saida.replaceChildren('Mensagem pronta. Toque em enviar no WhatsApp. Se ele não abriu, ', a, '.');
  });
  window.PEDIDO = { checa, hoje, min };
  pinta();
})();
