const $ = id => document.getElementById(id);
const kg = n => String(n).replace('.', ',');
const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

/* Cuenta atrás compartida por las dos demos. */
function countdown(onTick, onEnd) {
  let until = 0, timer;
  const left = () => Math.max(0, Math.ceil((until - Date.now()) / 1000));
  const stop = () => { clearInterval(timer); until = 0; };
  const tick = () => { if (left() > 0) onTick(left()); else { stop(); onEnd(); } };
  return { start(s) { stop(); until = Date.now() + s * 1000; timer = setInterval(tick, 250); tick(); }, add(s) { until += s * 1000; tick(); }, skip() { stop(); onEnd(); }, stop };
}

/* Portada: el widget «Hoy toca». */
{
  const athlete = Athlete.play($('hero-athlete'), 'lateral', { highlight: false }), total = 3;
  let done = 0, resting = false;
  const draw = () => {
    const over = done === total;
    $('w-bar').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('');
    $('w-name').textContent = over ? 'Entrenamiento completo' : 'Elevaciones laterales';
    if (!resting) $('w-set').textContent = over ? `${total} de ${total} series` : `Serie ${done + 1} de ${total} · 10 kg × 12`;
    $('w-go').textContent = over ? 'Repetir' : resting ? 'Saltar descanso' : 'Serie hecha';
    $('w-more').hidden = !resting;
  };
  const rest = countdown(s => { $('w-set').textContent = `Descanso ${clock(s)}`; }, () => { resting = false; draw(); });
  $('w-go').onclick = () => {
    if (resting) return rest.skip();
    if (done === total) { done = 0; athlete.show('lateral'); return draw(); }
    done++;
    if (done === total) athlete.show('victory'); else { resting = true; rest.start(90); }
    draw();
  };
  $('w-more').onclick = () => rest.add(30);
  draw();
}

/* Pantalla de entrenamiento. */
{
  const best = { kg: 60, reps: 8 }, Bar = 15, Rest = 90;
  const fresh = () => Array.from({ length: 4 }, () => ({ kg: 60, reps: 8, done: false }));
  const plates = [[25, '#D8372B', 116], [20, '#2F62C9', 116], [15, '#E9B72C', 102], [10, '#2E9A5B', 88], [5, '#E6E6E9', 66], [2.5, '#45454D', 52], [1.25, '#B4B4BC', 42]];
  let sets = fresh(), now = 0, loaded = '', planned = Rest;
  const beats = s => s.kg > best.kg || (s.kg === best.kg && s.reps > best.reps);
  const rest = countdown(s => { planned = Math.max(planned, s); $('t-rest').hidden = false; $('t-rest').querySelector('b').textContent = clock(s); $('t-rest').style.setProperty('--v', s / planned); }, () => { $('t-rest').hidden = true; });

  function barbell(side) {
    const on = []; let left = side;
    for (const p of plates) while (left >= p[0] - 0.001 && on.length < 12) { on.push(p); left -= p[0]; }
    const key = on.map(p => p[0]).join(); if (key === loaded) return; loaded = key;
    const steel = (w, h, r) => `<i style="width:${w}px;height:${h}px;border-radius:${r}"></i>`;
    const plate = from => ([w, color, h]) => `<i class="plate" style="--from:${from}px;width:${w >= 10 ? 14 : 10}px;height:${h}px;background:${color}"></i>`;
    $('t-bar').innerHTML = steel(26, 12, '4px 0 0 4px') + [...on].reverse().map(plate(-50)).join('') + steel(8, 26, '3px') + steel(84, 7, 0) + steel(8, 26, '3px') + on.map(plate(50)).join('') + steel(26, 12, '0 4px 4px 0');
  }
  function draw() {
    const s = sets[now], count = sets.filter(x => x.done).length, all = count === sets.length, side = (s.kg - Bar) / 2;
    $('t-kg').textContent = kg(s.kg); $('t-reps').textContent = s.reps; $('t-side').textContent = `kg · ${kg(side)} por lado`;
    $('t-count').textContent = `${4 + count} de 16 series`; $('t-seg').style.setProperty('--v', `${count * 25}%`); $('t-seg').classList.toggle('full', all);
    const mark = sets.filter(x => x.done && beats(x)).sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
    $('t-best').classList.toggle('new', !!mark);
    $('t-best').querySelector('span').textContent = `${mark ? '¡Nueva marca!' : 'Mejor marca:'} ${kg((mark || best).kg)} kg × ${(mark || best).reps}`;
    $('t-sets').innerHTML = sets.map((x, i) => `<li><button type="button" class="${x.done ? 'done' : ''}" data-set="${i}" ${i === now ? 'aria-current="true"' : ''} aria-label="Serie ${i + 1}, ${kg(x.kg)} kilos por ${x.reps}${x.done ? ', hecha' : ''}"><span>${i + 1}</span><em>${kg(x.kg)} kg × ${x.reps}</em><i>${icon('check')}</i></button></li>`).join('');
    $('t-done').textContent = all ? 'Volver a empezar' : s.done ? 'Ir a la siguiente serie' : `Completar serie ${now + 1}`;
    barbell(side);
  }
  const next = () => { const i = sets.findIndex(x => !x.done); if (i >= 0) now = i; };
  document.querySelector('.screen').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const s = sets[now], { kg: step, reps, set, rest: more } = b.dataset;
    if (step) { const old = s.kg; s.kg = Math.max(Bar, Math.min(Bar + 200, old + step * 2.5)); if (!s.done) sets.forEach((x, i) => { if (i > now && !x.done && x.kg === old) x.kg = s.kg; }); }
    else if (reps) s.reps = Math.max(1, Math.min(100, s.reps + +reps));
    else if (set) now = +set;
    else if (more) return +more ? rest.add(30) : rest.skip();
    else if (b.id === 't-done') {
      if (sets.every(x => x.done)) { sets = fresh(); now = 0; rest.skip(); }
      else if (s.done) next();
      else { s.done = true; next(); if (sets.every(x => x.done)) rest.skip(); else { planned = Rest; rest.start(Rest); } }
    }
    draw(); if (set) $('t-sets').querySelector(`[data-set="${set}"]`).focus();
  });
  let seconds = 24 * 60 + 10; setInterval(() => { if (!document.hidden) $('t-time').textContent = clock(++seconds); }, 1000);
  Athlete.play($('t-move'), 'bench');
  draw();
}

/* Técnica. Los textos son los de Technique.kt. */
{
  const moves = [
    ['shoulder-press', 'Press de hombros con mancuernas', ['Siéntate con la espalda apoyada y el abdomen firme.', 'Baja las mancuernas hasta la altura de las orejas.', 'Empuja hacia arriba, con los codos debajo de las manos.'], 'Arquear la espalda baja al empujar.'],
    ['bench', 'Press plano con barra', ['Pies firmes en el suelo y escápulas juntas contra el banco.', 'Baja la barra con control hasta la mitad del pecho.', 'Empuja hasta estirar los brazos, con las muñecas rectas.'], 'Rebotar la barra en el pecho o abrir los codos en ángulo recto.'],
    ['pulldown', 'Jalón al pecho', ['Sujeta la barra más ancha que los hombros y asegura los muslos.', 'Lleva la barra a la parte alta del pecho, con los codos hacia abajo.', 'Sube despacio hasta estirar los brazos.'], 'Echarte muy atrás o bajar la barra detrás de la nuca.'],
    ['cable-row', 'Remo sentado en polea', ['Pies apoyados, rodillas algo dobladas y espalda recta.', 'Lleva el agarre al ombligo y junta las escápulas.', 'Vuelve despacio hasta estirar los brazos.'], 'Balancear el tronco o redondear la espalda.'],
    ['alternating-curl', 'Curl alterno de pie', ['De pie, con los codos pegados al cuerpo.', 'Sube una mancuerna girando la palma hacia arriba.', 'Baja despacio y cambia de brazo.'], 'Balancear el cuerpo o adelantar el codo.'],
    ['leg-press-45', 'Prensa 45°', ['Pega la espalda y la cadera al respaldo, con los pies al ancho de los hombros.', 'Baja despacio hasta donde la cadera siga apoyada.', 'Empuja con todo el pie y termina sin bloquear las rodillas.'], 'Bajar tanto que la cadera se despegue, o juntar las rodillas al empujar.'],
  ];
  $('moves').innerHTML = moves.map(([id, name]) => `<button type="button" data-move="${id}">${name}</button>`).join('');
  const stage = Athlete.play($('stage'), moves[0][0], { onPhase: label => { $('phase').textContent = label; } });
  const show = ([id, name, cues, mistake]) => {
    for (const b of $('moves').children) b.setAttribute('aria-pressed', b.dataset.move === id);
    $('cue-name').textContent = name; $('cues').innerHTML = cues.map(t => `<li>${t}</li>`).join(''); $('mistake').textContent = mistake;
    $('stage').setAttribute('aria-label', `Animación de ${name}`); stage.show(id);
  };
  const state = () => { $('pause').textContent = stage.playing ? 'Pausar' : 'Reproducir'; };
  $('moves').onclick = e => { const b = e.target.closest('button'); if (b) show(moves.find(m => m[0] === b.dataset.move)); };
  $('pause').onclick = () => { stage.toggle(); state(); };
  show(moves[0]); state();
}

/* Plantillas, como en Templates. */
{
  const plans = [
    ['Full Body', 'Todo el cuerpo cada día', { 0: 'Full Body A', 2: 'Full Body B', 4: 'Full Body C' }],
    ['Push / Pull / Legs', 'Empujar, tirar y piernas', { 0: 'Push A', 2: 'Pull A', 4: 'Legs A' }],
    ['Upper / Lower', 'Torso y piernas, dos veces', { 0: 'Upper A', 1: 'Lower A', 3: 'Upper B', 4: 'Lower B' }],
    ['Ridzer', 'De lunes a viernes, con circuitos de abdomen', { 0: 'Pecho, bíceps y abdomen', 1: 'Espalda, hombros y brazos', 2: 'Piernas, brazos y abdomen', 3: 'Pecho y bíceps', 4: 'Espalda, hombros y brazos' }],
  ];
  $('plans').innerHTML = plans.map(([name, about, days]) => `<article class="plan"><div><h3>${name}</h3><p>${Object.keys(days).length} días. ${about}.</p></div><ul class="week">${[...'LMXJVSD'].map((d, i) => `<li class="${days[i] ? 'on' : ''}"><b>${d}</b>${days[i] || ''}</li>`).join('')}</ul></article>`).join('');
  const gains = [['Press plano con barra', '50 kg × 8', '60 kg × 8', '+10 kg'], ['Press inclinado con mancuernas', '18 kg × 10', '22 kg × 10', '+4 kg'], ['Elevaciones laterales', '10 kg × 10', '10 kg × 13', '+3 reps']];
  $('gains').innerHTML = gains.map(([name, a, b, up]) => `<li><b>${name}</b><span>${a} → ${b}</span><strong>${up}</strong></li>`).join('');
}

/* La imagen para compartir, como poster() en Poster.kt. */
{
  const x = $('poster').getContext('2d'), Ink = '#1C1C20', Orange = '#FF651F', Muted = '#A1A1AA', edge = 64;
  const rows = [['Press plano con barra', '4 series', '60 kg × 8', true], ['Press inclinado con mancuernas', '4 series', '22 kg × 10', false], ['Elevaciones laterales', '4 series', '10 kg × 13', true], ['Tríceps en polea', '4 series', '25 kg × 12', false]];
  const text = (t, px, py, size, color, font = '500') => { x.font = `${font} ${size}px ${font === '700' ? "'Roboto Condensed', 'Arial Narrow'" : 'Roboto'}, sans-serif`; x.fillStyle = color; x.fillText(t, px, py); return x.measureText(t).width; };
  const poly = (color, ...p) => { x.fillStyle = color; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); };
  function draw() {
    x.textAlign = 'left'; x.fillStyle = Ink; x.fillRect(0, 0, 1080, 1350);
    const g = x.createLinearGradient(1000, 0, 500, 800); g.addColorStop(0, '#FF9A4D'); g.addColorStop(1, Orange);
    poly(g, [610, 0], [1080, 0], [1080, 800], [390, 800]);
    for (let i = 0; i < 3; i++) { const s = 720 + i * 130; poly('rgba(255,255,255,.1)', [s, 0], [s + 46, 0], [s - 174, 800], [s - 220, 800]); }
    x.save(); x.translate(330, 22); x.scale(2.45, 2.45); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(160, 307, 60, 6, 0, 0, 7); x.fill(); Athlete.draw(x, 'victory', 0); x.restore();
    x.save(); x.translate(edge, edge); x.scale(2.4, 2.4); x.translate(-7, -12);
    x.fillStyle = '#fff'; x.fill(new Path2D('M17,12L36,12L34.4,17.5L17.4,17.5L13.6,30.5L24.6,30.5L25.8,26.5L19.8,26.5L21.1,22L33.1,22L29,36L10,36L7.2,32L11.8,16Z')); x.fillStyle = Orange; x.fill(new Path2D('M38,12H43L36,36H31Z')); x.restore();
    text('GYMZER', edge + 104, edge + 47, 46, '#fff', '700');
    [['16', 'series'], ['4', 'ejercicios'], ['52', 'minutos']].forEach(([n, label], i) => { text(n, edge - 4, 305 + i * 170, 136, '#fff', '700'); text(label, edge, 345 + i * 170, 32, Muted); });
    text('PUSH A', edge - 3, 928, 112, '#fff', '700'); text('Lunes 14 de diciembre', edge, 976, 32, Muted);
    rows.forEach(([name, sets, load, mark], i) => {
      const y = 1046 + i * 70; let left = edge;
      x.textAlign = 'right'; text($('weights').checked ? load : mark ? 'Nueva marca' : sets, 1080 - edge, y, 34, mark ? Orange : '#fff', '700'); x.textAlign = 'left';
      if (mark) { poly(Orange, ...Array.from({ length: 10 }, (_, k) => { const a = (-90 + k * 36) * Math.PI / 180, r = k % 2 ? 7.2 : 16; return [edge + 14 + Math.cos(a) * r, y - 11 + Math.sin(a) * r]; })); left += 42; }
      text(name, left, y, 34, mark ? '#fff' : 'rgba(255,255,255,.85)');
    });
  }
  $('weights').onchange = draw; draw();
  Promise.all([document.fonts.load("700 46px 'Roboto Condensed'"), document.fonts.load('500 32px Roboto')]).then(draw, () => {});
}

/* Descarga: comprueba que el archivo está antes de mandar a nadie a una página rota. */
for (const link of document.querySelectorAll('[data-apk]')) link.onclick = async e => {
  e.preventDefault();
  const notice = link.closest('div:not(.action)').querySelector('.notice');
  notice.hidden = true;
  let ok = false;
  try { const r = await fetch(link.href, { method: 'HEAD' }); ok = r.ok && !/html/.test(r.headers.get('content-type') || ''); } catch {}
  if (ok) location.href = link.href;
  else { notice.textContent = 'La descarga no está disponible en este momento. Vuelve a intentarlo más tarde.'; notice.hidden = false; }
};
