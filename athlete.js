/*
 * El atleta de GymZer en un lienzo web. Es un porte de Athlete.kt, MoveEquipment.kt y algunos Moves*.kt de
 * core/design: mismas medidas (espacio de 320 × 320, suelo en y = 300), mismos colores y mismos tiempos.
 * Si cambia un movimiento en la app, cámbialo también aquí.
 */
const Athlete = (() => {
  const Space = 320, Floor = 300, Thigh = 62, Shin = 58, Torso = 72, UpperArm = 42, Forearm = 38;
  const Orange = '#FF651F', Skin = '#D9A07A', SkinFar = '#B9825F', Hair = '#2A211D', Cap = '#232327', CapPanel = '#F4F2EE';
  const Shirt = '#FBFAF8', ShirtShade = '#D3CFC9', Shorts = '#2B2B31', ShortsFar = '#1F1F24', Sock = '#F7F5F2', Shoe = '#37373E', Sole = '#FDFCFA';
  const Glove = '#3E8FD0', Ink = '#4A3A36', Iron = '#3A3A42', IronDark = '#2A2A30', IronLight = '#6A6A75', Chrome = '#A9A9B2', Pad = '#4B4B55', Frame = '#8E2F55';
  const Sides = [-1, 1];

  // Puntos y ángulos, en grados: 0 a la derecha y 90 hacia abajo.
  const rad = a => a * Math.PI / 180;
  const at = (x, y) => [x, y];
  const add = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const size = v => Math.hypot(v[0], v[1]);
  const unit = v => mul(v, 1 / Math.max(size(v), 0.1));
  const turned = v => [-v[1], v[0]];
  const polar = (a, l) => [Math.cos(rad(a)) * l, Math.sin(rad(a)) * l];
  const angleOf = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
  const num = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => [num(a[0], b[0], t), num(a[1], b[1], t)];
  function bend(from, to, first, second, side) {
    const d = Math.min(Math.max(size(sub(to, from)), Math.abs(first - second) + 0.1), first + second - 0.1);
    const along = (first * first - second * second + d * d) / (2 * d), dir = unit(sub(to, from));
    return add(from, mul(dir, along), mul(turned(dir), side * Math.sqrt(Math.max(first * first - along * along, 0))));
  }

  // Trazos básicos. `c` es el lienzo en uso.
  let c;
  const local = (origin, angle, draw) => { c.save(); c.translate(origin[0], origin[1]); c.rotate(rad(angle)); draw(); c.restore(); };
  const fill = (path, color, alpha = 1) => { c.save(); c.globalAlpha *= alpha; c.fillStyle = color; c.fill(path); c.restore(); };
  const stroke = (path, color, width, alpha = 1) => { c.save(); c.globalAlpha *= alpha; c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.stroke(path); c.restore(); };
  const shape = d => new Path2D(d + 'Z');
  const clip = (path, draw) => { c.save(); c.clip(path); draw(); c.restore(); };
  const line = (a, b, width, color, cap = 'butt') => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = cap; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  const bar = (a, b, width, color) => line(a, b, width, color, 'round');
  const round = (color, x, y, w, h, r) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); };
  const slab = (color, x, y, w, h, r = 3) => round(color, x, y, w, h, r);
  const dot = (color, r, p) => { c.fillStyle = color; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); };
  const oval = (color, x, y, w, h) => { c.fillStyle = color; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); c.fill(); };
  function limbPath(a, b, ra, rb) {
    const turn = rad(angleOf(sub(b, a)) + 90), p = new Path2D();
    p.arc(b[0], b[1], rb, turn, turn - Math.PI, true); p.arc(a[0], a[1], ra, turn - Math.PI, turn - 2 * Math.PI, true); p.closePath();
    return p;
  }
  const limb = (a, b, ra, rb, color, alpha) => fill(limbPath(a, b, ra, rb), color, alpha);
  /** El músculo que trabaja, más vivo cuanto mayor es el esfuerzo. */
  const muscle = (a, b, ra, rb, effort) => { if (marks) limb(a, b, ra, rb, Orange, 0.30 + 0.55 * effort); };
  let marks = true;

  // Cuerpo de lado, mirando a la derecha.
  const Far = [7, -3];
  const side = (hip, shoulder, knee, ankle, foot, elbow, hand, head = 0) => ({ hip, shoulder, knee, ankle, foot, elbow, hand, head });
  function farSide(b, tattoo) {
    arm(add(b.shoulder, Far), add(b.elbow, Far), add(b.hand, Far), true, tattoo);
    leg(add(b.hip, mul(Far, 0.6)), add(b.knee, mul(Far, 0.8)), add(b.ankle, Far), b.foot, true);
  }
  function body(b) {
    const up = unit(sub(b.shoulder, b.hip)), front = turned(up), tilt = (angleOf(up) + 630) % 360 - 180;
    const neck = add(b.shoulder, mul(up, 8), front), lean = tilt * 0.45 + b.head, head = add(neck, polar(-90 + lean, 25));
    limb(sub(neck, mul(up, 4)), head, 9, 8, SkinFar);
    limb(b.hip, add(b.hip, mul(up, 14)), 16, 15, Shorts);
    const shirt = limbPath(add(b.hip, mul(up, 9)), add(b.shoulder, mul(up, -10), mul(front, 1.5)), 15.5, 18.5);
    fill(shirt, Shirt);
    clip(shirt, () => limb(sub(b.hip, mul(front, 12)), sub(b.shoulder, mul(front, 15)), 6, 8, ShirtShade));
    local(head, lean, profile);
  }
  const nearLeg = b => leg(b.hip, b.knee, b.ankle, b.foot, false);
  const nearArm = (b, tattoo) => arm(b.shoulder, b.elbow, b.hand, false, tattoo);
  function arm(shoulder, elbow, hand, far, tattoo) {
    const skin = far ? SkinFar : Skin, upper = limbPath(shoulder, elbow, 10.5, 8), lower = limbPath(elbow, hand, 8.2, 5.5);
    fill(upper, skin); fill(lower, skin);
    if (tattoo) { ink(upper, shoulder, elbow, 10); ink(lower, elbow, hand, 8); }
    limb(mix(elbow, hand, 0.86), hand, 6.4, 6.4, Cap);
    dot(Glove, 7, hand);
    const sleeve = mix(shoulder, elbow, 0.46);
    limb(shoulder, sleeve, 13, 11.5, far ? ShirtShade : Shirt);
    if (!far) {
      const n = turned(unit(sub(elbow, shoulder)));
      bar(add(sleeve, mul(n, 11)), sub(sleeve, mul(n, 11)), 2.2, ShirtShade);
      for (const s of Sides) bar(add(shoulder, mul(n, 12.6 * s)), add(sleeve, mul(n, 11.5 * s)), 1.8, ShirtShade);
    }
  }
  const ink = (path, a, b, w) => clip(path, () => local(a, angleOf(sub(b, a)), () => {
    for (let x = 4; x < size(sub(b, a)); x += 7.5) {
      stroke(new Path2D(`M${x},${-w}C${x + 9},${-w * 0.4},${x - 5},${w * 0.3},${x + 5},${w}`), Ink, 2.1, 0.75);
      stroke(new Path2D(`M${x + 4},${-w}Q${x + 8},0,${x + 1},${w * 0.8}`), Ink, 1.2, 0.5);
    }
  }));
  function leg(hip, knee, ankle, foot, far) {
    const skin = far ? SkinFar : Skin;
    limb(hip, knee, 15.5, 10.5, skin); limb(knee, ankle, 10.2, 6.2, skin);
    const down = unit(sub(ankle, knee)), back = turned(down);
    limb(add(knee, mul(down, 12), mul(back, 3)), add(knee, mul(down, 30), mul(back, 2)), 8.6, 6, skin);
    limb(mix(knee, ankle, 0.7), ankle, 7.4, 7.2, far ? ShirtShade : Sock);
    for (const t of [0.74, 0.83]) { const m = mix(knee, ankle, t); line(add(m, mul(back, 7)), sub(m, mul(back, 7)), 2.4, Cap); }
    local(ankle, foot, () => shoe(far));
    limb(hip, mix(hip, knee, 0.52), 16.8, 14.8, far ? ShortsFar : Shorts);
  }
  function shoe(far) {
    fill(shape('M-9,-4C-12,2,-12,5,-11,8L23,8C24,3,19,1,14,0C10,-2,8,-5,7,-7'), far ? ShortsFar : Shoe);
    fill(shape('M-12,6L24,6C25,9,23,10,20,10L-9,10C-12,10,-13,8,-12,6'), far ? ShirtShade : Sole);
    if (!far) { bar([-1, 4], [4, -3], 1.6, Sole); bar([4, 4], [9, -1], 1.6, Sole); bar([9, 4.5], [13, 1], 1.6, Sole); }
  }
  function profile() {
    fill(shape('M13,-11L14,-4L19.5,3.5L15.5,5.5L16,10C16,16,13,20,8,20C0,20,-5,15,-8,9C-18,4,-18,-14,-8,-17'), Skin);
    fill(shape('M-2.5,-5L1,-5L1.5,4C5,8,9,6,15.6,6L16.8,11C18,17,14,23,8.5,22.5C0,22,-4,15,-4.5,8'), Hair);
    bar([11.5, 10.4], [16.2, 10], 1.8, Skin);
    oval(Skin, -7.5, -4.5, 7, 10); oval(SkinFar, -5.6, -2.4, 3.2, 5.4);
    oval(Hair, 9.6, -2.8, 2.8, 4); bar([7, -5.8], [14, -5.4], 2.4, Hair);
    bar([-15, -3], [-27, 4.5], 4.2, Cap);
    const dome = shape('M-18,-1C-21,-19,-9,-26,0,-25.5C10,-25,15,-18,14.6,-8.5C5,-7,-8,-5,-18,-1');
    fill(dome, Cap);
    clip(dome, () => fill(shape('M-22,2L-24,-24L-10,-26L-11,-14L-9,-3'), CapPanel));
    bar([-16, -3.4], [13.6, -10], 1.4, IronLight);
    dot(Cap, 1.8, [-1, -26]);
  }

  // Cuerpo de frente: cada extremidad se pide por lado, -1 a la izquierda de la pantalla y 1 a la derecha.
  function front(hip, legOf, armOf, { lift = 0, over = false, chest } = {}) {
    const shoulder = s => add(hip, [s * 33, -59 - lift]);
    const f = { hip, lift, shoulder, at: (x, y) => add(hip, [x, y]), legs: Sides.map(s => legOf(hip, s)), arms: Sides.map(s => armOf(s, shoulder(s))) };
    f.draw = () => {
      Sides.forEach((s, i) => {
        const h = add(hip, [s * 13, 0]), [knee, ankle] = f.legs[i], down = unit(sub(ankle, knee)), out = mul(turned(down), -s), turn = angleOf(down) - 90;
        limb(h, knee, 14.5, 10, Skin); limb(knee, ankle, 10, 6.2, Skin);
        limb(add(knee, mul(out, 1.5), mul(down, 12)), add(knee, out, mul(down, 28)), 10, 7.5, Skin);
        local(knee, turn, () => { const p = new Path2D(); p.ellipse(0, -1.5, 5, 4.5, 0, rad(20), rad(160)); stroke(p, SkinFar, 1.5); });
        limb(mix(knee, ankle, 0.7), ankle, 7.2, 7, Sock);
        for (const t of [0.75, 0.84]) { const m = mix(knee, ankle, t); line(sub(m, mul(out, 7)), add(m, mul(out, 7)), 2.4, Cap); }
        local(add(ankle, mul(out, 2)), turn, () => {
          fill(shape('M-7,-4C-11,2,-11,6,-10,9L10,9C11,6,11,2,7,-4'), Shoe); slab(Sole, -11, 6.5, 22, 4.5, 2);
          bar([-4, -1], [4, -1], 1.5, Sole); bar([-5, 2.5], [5, 2.5], 1.5, Sole);
        });
        limb(h, mix(h, knee, 0.5), 15.5, 15.5, Shorts);
      });
      slab(Shorts, hip[0] - 28, hip[1] - 14, 56, 22, 8);
      const arms = () => Sides.forEach((s, i) => arm(shoulder(s), ...f.arms[i], false, s > 0));
      if (!over) arms();
      local(hip, 0, () => trunk(-70 - lift));
      chest?.(f);
      local(f.at(0, -105), 0, face);
      if (over) arms();
    };
    return f;
  }
  const standing = (hip, s) => [add(hip, [s * 17, 60]), add(hip, [s * 18, 118])];
  const seated = (hip, s) => [add(hip, [s * 24, 18]), [hip[0] + s * 26, 289]];
  function trunk(t) {
    limb([0, t + 4], [0, -95], 11, 10, SkinFar);
    fill(shape(`M-11,${t - 5}C-5,${t + 3},5,${t + 3},11,${t - 5}C22,${t - 3},40,${t - 4},45.5,${t + 10}L31,${t + 28}L28,-6C14,-2,-14,-2,-28,-6L-31,${t + 28}L-45.5,${t + 10}C-40,${t - 4},-22,${t - 3},-11,${t - 5}`), Shirt);
    for (const s of Sides) stroke(new Path2D(`M${s * 31},${t + 22}Q${s * 26},${t + 40},${s * 27},-8`), ShirtShade, 2.2);
    stroke(new Path2D(`M-22,${t + 26}Q-11,${t + 34},0,${t + 28}Q11,${t + 34},22,${t + 26}`), ShirtShade, 2.2);
  }
  function face() {
    for (const s of Sides) oval(SkinFar, s * 16.5 - 3, -3, 6, 10);
    fill(shape('M-16,-8C-17,8,-12,21,0,22C12,21,17,8,16,-8'), Skin);
    fill(shape('M-16.2,0C-14,6,-11,8,-8,7.5C-4,5,4,5,8,7.5C11,8,14,6,16.2,0C17,14,10,25,0,25C-10,25,-17,14,-16.2,0'), Hair);
    bar([-4.5, 11], [4.5, 11], 2.4, Skin); bar([0, -2], [1.5, 4], 1.8, SkinFar); bar([-1.5, 4.4], [1.8, 4.4], 1.6, SkinFar);
    for (const s of Sides) { oval(Hair, s * 6.8 - 1.6, -3.4, 3.2, 3.8); bar([s * 3.4, -6.6], [s * 11, -7.4], 2.7, Hair); }
    fill(shape('M-18,-6C-20,-23,-10,-30,0,-30C10,-30,20,-23,18,-6C12,-11,-12,-11,-18,-6'), Cap);
    fill(shape('M-9.5,-14C-10,-26,10,-26,9.5,-14'), Hair);
    fill(shape('M-10,-11L10,-11L10,-15Q0,-16.5,-10,-15'), IronLight);
  }

  // Equipo.
  const floor = (from = 24, to = 296) => bar([from, Floor + 1], [to, Floor + 1], 3, 'rgba(24,24,27,.16)');
  function dumbbell(hand, forearm, turn, scale = 1) {
    local(hand, forearm, () => {
      const facing = Math.abs(Math.sin(rad(turn))), across = Math.cos(rad(turn)), half = 16 * scale, r = 13 * scale, thick = 6 * scale;
      const head = (s, near) => {
        const m = s * half * across, flat = r * facing, reach = flat + thick * Math.abs(across);
        round(near ? Iron : IronDark, -r, m - reach, 2 * r, 2 * reach, Math.min(r, reach));
        if (near && flat > 2) oval(IronLight, -r * 0.6, m - flat * 0.6, r * 1.2, flat * 1.2);
      };
      head(-1, false); line([0, -half * across], [0, half * across], 5 * scale, Chrome); head(1, true);
    });
  }
  function tower(x, top, p, travel) {
    slab(IronLight, x + 4, top + 4, 5, 294 - top); slab(IronLight, x + 40, top + 4, 5, 294 - top); slab(Iron, x, top, 49, 8);
    for (let i = 0; i < 8; i++) slab(i < 4 ? IronDark : Iron, x + 9, 262 + (i - 4) * 9 - (i < 4 ? p * travel : 0), 31, 8, 1.5);
    bar([x + 24.5, top + 8], [x + 24.5, 226 - p * travel], 2, Chrome);
  }
  const cable = (from, to) => { line(from, to, 2.2, Iron); dot(Iron, 8, from); dot(Chrome, 3, from); };
  const disc = (p, r) => { dot(IronDark, r, p); const o = new Path2D(); o.arc(p[0], p[1], r, 0, 7); stroke(o, IronLight, 2); dot(Iron, r * 0.4, p); };
  function seat(hipY, back = true) {
    if (back) slab(Pad, 136, hipY - 92, 48, 100, 10);
    slab(Iron, 155, hipY + 14, 10, 284 - hipY); slab(Iron, 122, 293, 76, 7); slab(Pad, 124, hipY + 8, 72, 13, 6);
  }
  const delts = (f, effort) => Sides.forEach((s, i) => muscle(mix(f.shoulder(s), f.arms[i][0], 0.02), mix(f.shoulder(s), f.arms[i][0], 0.34), 9, 7, effort));

  // Movimientos: p va de 0 (inicio) a 1 (máximo esfuerzo).
  function victory() {
    front([160, 182], (hip, s) => [add(hip, [s * 24, 59]), add(hip, [s * 30, 117])], (s, shoulder) => {
      const e = polar(-12, UpperArm), elbow = add(shoulder, [e[0] * s, e[1]]);
      return [elbow, add(elbow, [s * -7, -Forearm - 2])];
    }).draw();
  }
  function lateral(p) {
    const out = (s, a, l) => { const v = polar(a, l); return [v[0] * s, v[1]]; };
    const f = front([160, 171], standing, (s, shoulder) => { const elbow = add(shoulder, out(s, num(76, -2, p), UpperArm)); return [elbow, add(elbow, out(s, num(84, 6, p), Forearm))]; });
    floor(); f.draw(); delts(f, p);
    for (const [, hand] of f.arms) dumbbell(hand, 90, 90, 0.95);
  }
  function shoulderPress(p) {
    const f = front([160, 222], seated, (s, shoulder) => { const hand = add(shoulder, mix([s * 8, -78], [s * 31, -10], p)); return [bend(shoulder, hand, UpperArm, Forearm, s), hand]; });
    floor(); seat(222); f.draw(); delts(f, p);
    for (const [, hand] of f.arms) dumbbell(hand, -90, 0, 1.05);
  }
  function pulldown(p) {
    const y = 224, f = front([160, y], seated, (s, shoulder) => { const hand = add(shoulder, mix([s * 54, -57], [s * 46, 4], p)); return [bend(shoulder, hand, UpperArm, Forearm, s), hand]; },
      { over: true, chest: m => { for (const s of Sides) muscle(m.at(s * 25, -44), m.at(s * 21, -18), 7, 5, p); } });
    const grip = f.arms[1][1][1], middle = [160, grip - 10];
    floor(); bar([106, 18], [214, 18], 10, Iron); for (const s of Sides) bar([160 + s * 54, 18], [160 + s * 54, 72], 7, IronLight);
    seat(y, false); cable([160, 24], middle); f.draw();
    bar([122, y + 7], [198, y + 7], 13, Pad); bar(middle, [160, grip], 5, Chrome); bar([84, grip], [236, grip], 5, Chrome);
    for (const s of Sides) bar([160 + s * 76, grip], [160 + s * 94, grip + 10], 5, Chrome);
    for (const [, hand] of f.arms) dot(Glove, 7, hand);
  }
  function cableRow(p) {
    const hip = [104, 242], shoulder = add(hip, polar(num(-76, -94, p), Torso)), ankle = [208, 262], hand = mix(add(shoulder, polar(16, 78.5)), [134, 212], p);
    const b = side(hip, shoulder, bend(hip, ankle, Thigh, Shin, -1), ankle, -78, bend(shoulder, hand, UpperArm, Forearm, 1), hand);
    floor(16, 308); tower(258, 104, p, 46);
    bar([70, 292], [262, 292], 8, Iron); bar([96, 268], [96, 290], 9, Iron); slab(Pad, 62, 258, 88, 13, 6);
    bar([224, 236], [218, 290], 8, Iron); bar([262, 206], [246, 206], 7, Iron);
    const hold = add(hand, [10, 0]);
    farSide(b, false); cable([246, 206], hold); body(b); nearLeg(b);
    const up = unit(sub(b.shoulder, b.hip)), behind = mul(turned(up), -1);
    muscle(add(b.shoulder, mul(up, -16), mul(behind, 11)), add(b.shoulder, mul(up, -42), mul(behind, 10)), 8, 6, p);
    bar(hold, add(hand, [2, -8]), 4, Chrome); bar(hold, add(hand, [2, 8]), 4, Chrome);
    nearArm(b, true); bar(add(hand, [0, -9]), add(hand, [0, 9]), 5, Iron); dot(Glove, 6.5, hand);
  }
  function bench(p) {
    const hand = mix([93, 136], [108, 187], p), b = side([162, 216], [90, 214], [222, 232], [226, 290], 0, mix([92, 173], [112, 225], p), hand, -46);
    floor();
    bar([78, 244], [70, Floor - 4], 8, Iron); bar([172, 244], [180, Floor - 4], 8, Iron); bar([60, 296], [190, 296], 7, Iron); slab(Pad, 34, 232, 152, 13, 6);
    bar([44, Floor - 4], [44, 134], 8, Iron); bar([44, 146], [56, 140], 6, IronLight);
    farSide(b, false); disc(hand, 25); body(b); nearLeg(b);
    const up = unit(sub(b.shoulder, b.hip)), fr = turned(up);
    muscle(add(b.shoulder, mul(up, -14), mul(fr, 10)), add(b.shoulder, mul(up, -29), mul(fr, 9)), 8, 7, p);
    nearArm(b, true); dot(Chrome, 4, hand);
  }
  function curls(p) {
    const hip = [146, 170], shoulder = add(hip, polar(-91, Torso)), elbow = add(shoulder, polar(90, UpperArm));
    const pose = t => { const fore = num(80, -58, t); return [side(hip, shoulder, add(hip, polar(90, Thigh)), [146, 290], 0, elbow, add(elbow, polar(fore, Forearm))), fore]; };
    const near = Math.max(p, 0), far = Math.max(-p, 0), [b, fore] = pose(near), [o, other] = pose(far), turn = t => 90 * Math.min(t * 1.6, 1);
    floor(); farSide(o, false); dumbbell(add(o.hand, [8, -4]), other, turn(far), 0.95);
    body(b); nearLeg(b); nearArm(b, true);
    const fr = mul(turned(unit(sub(elbow, shoulder))), -1);
    muscle(add(mix(shoulder, elbow, 0.5), mul(fr, 3)), add(mix(shoulder, elbow, 0.82), mul(fr, 2.5)), 7, 5.5, near);
    dumbbell(b.hand, fore, turn(near));
  }
  function legPress(p) {
    const rail = polar(-45, 1), toes = polar(-135, 1), hip = [112, 240], shoulder = add(hip, polar(-146, Torso));
    const ankle = add(hip, mul(rail, num(117, 76, p)), mul(toes, 4)), hand = [133, 247];
    const b = side(hip, shoulder, bend(hip, ankle, Thigh, Shin, -1), ankle, -135, bend(shoulder, hand, UpperArm, Forearm, 1), hand, 24);
    const plate = add(ankle, mul(rail, 10)), on = (t, r) => add(plate, mul(toes, t), mul(rail, r)), load = on(2, 24);
    floor(16, 304);
    bar([60, 296], [268, 296], 8, Iron); bar([258, 294], [258, 118], 8, Iron); bar([136, 290], [280, 146], 7, Frame); bar([120, 274], [264, 130], 5, IronLight);
    bar([72, 236], [84, 294], 8, Iron); bar([126, 262], [126, 294], 8, Iron);
    bar(on(-22, 4), on(-44, 12), 8, Iron); disc(load, 29);
    const under = polar(-236, 1);
    bar(add(hip, mul(under, 24), polar(34, 2)), add(shoulder, mul(under, 25), polar(-146, 30)), 14, Pad); bar(add(hip, [-4, 25]), add(hip, [20, 21]), 12, Pad);
    farSide(b, false); body(b); bar(on(36, 4), on(-24, 4), 8, Iron); nearLeg(b);
    const top = mul(turned(unit(sub(b.knee, hip))), -1);
    muscle(add(mix(hip, b.knee, 0.34), mul(top, 4)), add(mix(hip, b.knee, 0.86), mul(top, 2.5)), 8.5, 6, p); muscle(add(hip, [0, 8]), add(hip, [6, 6]), 8, 7, p * 0.6);
    dot(Chrome, 5, load); nearArm(b, true); bar(add(hand, [-6, 6]), add(hand, [9, 6]), 5, Iron);
  }

  // Cada fase: texto, segundos, de dónde a dónde.
  const rep = (up, hold, down, rest = 'Vuelve a empezar') => [[up, 1.1, 0, 1], [hold, 0.7, 1, 1], [down, 2.2, 1, 0], [rest, 0.4, 0, 0]];
  const press = (down, low, push, top) => [[down, 2, 0, 1], [low, 0.4, 1, 1], [push, 1.1, 1, 0], [top, 0.5, 0, 0]];
  const moves = {
    victory: { phases: [['', 1, 0, 0]], draw: victory },
    bench: { mirrored: true, draw: bench, phases: press('Baja al pecho', 'Roza el pecho', 'Empuja', 'Brazos largos') },
    pulldown: { draw: pulldown, phases: rep('Lleva la barra al pecho', 'Junta las escápulas', 'Sube despacio', 'Brazos largos') },
    'cable-row': { mirrored: true, draw: cableRow, phases: rep('Lleva las manos al ombligo', 'Junta las escápulas', 'Vuelve despacio', 'Brazos largos') },
    'shoulder-press': { draw: shoulderPress, phases: press('Baja a las orejas', 'Codos bajo las manos', 'Empuja hacia arriba', 'Brazos largos') },
    lateral: { draw: lateral, phases: rep('Abre los brazos', 'A la altura del hombro', 'Baja despacio') },
    'alternating-curl': { mirrored: true, draw: curls, phases: [['Sube y gira la palma', 1, 0, 1], ['Sube y gira la palma', 0.4, 1, 1], ['Vuelve con control', 1.6, 1, 0], ['Ahora el otro brazo', 1, 0, -1], ['Ahora el otro brazo', 0.4, -1, -1], ['Vuelve con control', 1.6, -1, 0]] },
    'leg-press-45': { mirrored: true, draw: legPress, phases: [['Baja despacio', 2.2, 0, 1], ['Espalda apoyada', 0.4, 1, 1], ['Empuja con todo el pie', 1.2, 1, 0], ['Sin bloquear las rodillas', 0.6, 0, 0]] },
  };
  function moment(move, time) {
    let left = time % move.phases.reduce((t, f) => t + f[1], 0);
    for (const [label, seconds, from, to] of move.phases) {
      if (left <= seconds) { const t = left / seconds; return { label, p: num(from, to, t * t * (3 - 2 * t)) }; }
      left -= seconds;
    }
    return { label: move.phases[0][0], p: 0 };
  }
  /** Dibuja un movimiento en el espacio de 320 × 320 del contexto, ya escalado. */
  function draw(ctx, id, p) {
    c = ctx; c.save();
    if (moves[id].mirrored) { c.translate(Space, 0); c.scale(-1, 1); }
    moves[id].draw(p); c.restore();
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  /**
   * Anima `canvas` mientras está a la vista. Con «reducir movimiento» queda quieto en la postura de esfuerzo.
   * `highlight: false` no marca el músculo; sobre fondo naranja parecería un hueco.
   */
  function play(canvas, id, { onPhase, highlight = true } = {}) {
    const ctx = canvas.getContext('2d');
    let time = 0, last = 0, frame = 0, seen = false, paused = calm.matches, label;
    const paint = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(w, h) / Space;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (w - Space * k) / 2, dpr * (h - Space * k) / 2);
      const now = moment(moves[id], time); marks = highlight; draw(ctx, id, now.p); marks = true;
      if (now.label !== label) onPhase?.(label = now.label);
    };
    const tick = t => { time += Math.min((t - last) / 1000, 0.1); last = t; paint(); frame = requestAnimationFrame(tick); };
    const run = () => { cancelAnimationFrame(frame); frame = 0; if (seen && !paused) { last = performance.now(); frame = requestAnimationFrame(tick); } else paint(); };
    const still = () => { time = moves[id].phases[0][1]; };
    if (paused) still();
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(canvas);
    new ResizeObserver(paint).observe(canvas);
    return {
      show(next) { id = next; time = 0; label = undefined; if (paused) still(); paint(); },
      toggle() { paused = !paused; run(); return !paused; },
      get playing() { return !paused; },
    };
  }
  return { play, draw };
})();
