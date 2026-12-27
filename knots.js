// ============================================================
//  KNOTS — knot data + the tying minigame (mouse + keyboard)
//  KNOTS.open(job, done) shows the bench; done() receives
//  { knot, quality: 'perfect'|'good'|'sloppy', hand, fumbled },
//  or null if the player keeps the current knot.
// ============================================================

const KNOTS = (function () {
  // ---------------- geometry ----------------
  // The bench is an 800×450 viewBox. A knot is one continuous line: each step
  // adds the next stretch of it. Hook eye at (440,225), lines run in from the sides.
  const Y = '#e7ff8c', O = '#ff9a40';          // leader / new tippet

  const thread = (text, path, color, double) => ({ type: 'thread', tool: 'hand', text, path, color, double });
  // a thread step whose end passes through a gap: [cx, cy, rx, ry] is shaded, and
  // the end slips behind the strand on its way in ('up') or on its way out ('down')
  const into = (gap, way, step) => Object.assign(step, { gap, way });
  // coils round a standing line: x0 = first coil, way = ±1 along x, side = starts below (1) or above (-1).
  // extra: pitch, double (two strands), lead (ease in from the standing line),
  // through (a point in a loop's opening: the ends are grabbed and hauled through
  // it, once per turn, instead of circled)
  const wrap = (text, x0, way, cy, r, side, turns, color, extra) => {
    const w = Object.assign({ type: 'wrap', tool: 'hand', text, x0, way, cy, r, side, turns, color, pitch: 26 }, extra);
    w.center = [x0 + way * turns * w.pitch / 2, cy];
    return w;
  };
  const wet = () => ({ type: 'wet', tool: 'saliva', text: 'Wet the knot: hold the mouse and rub it.' });
  const cinch = () => ({ type: 'cinch', tool: 'hand', text: 'Cinch it: pull the handle all the way to the left.' });
  const test = () => ({ type: 'test', tool: 'hand', text: 'Test it: smash the button and see if it holds.' });
  // one step for every tag end, snipped in any order
  const trim = (text) => ({ type: 'trim', tool: 'nippers', text: text || 'Trim the tag end.' });

  // standing: the lines already there. tight: where the knot ends up once cinched.
  const EYE = { from: [428,225], to: [428,225], s: 0.4 };
  const eyeKnot = (end, extra) => Object.assign({ art: 'eye', tight: EYE,
    standing: [{ color: Y, pts: [[0,225],[end,225]] }] }, extra);

  const DEFS = {
    improved_clinch: eyeKnot(350, {
      name: 'Improved Clinch', blurb: 'The everyday fly knot. Easy and solid.', strength: 1,
      steps: [
        thread('Take the end through the hook eye and back.', [[350,225],[440,225],[472,238],[440,253],[375,253]], Y),
        wrap('Circle to wrap the end around the standing line 5 times.', 375, -1, 225, 28, 1, 5, Y),
        into([414, 239, 22, 12], 'up',
          thread('Bring the end back through the small loop by the eye.', [[245,253],[295,300],[392,298],[416,235],[408,175]], Y)),
        into([337, 276, 30, 19], 'down',
          thread('Now tuck it back down through the big loop.', [[408,175],[368,166],[337,232],[335,345]], Y)),
        wet(), cinch(), test(), trim(),
      ],
    }),
    davy: eyeKnot(350, {
      name: 'Davy Knot', blurb: 'Quick and small, but the weakest of the three.', strength: 1.3,
      steps: [
        thread('Take the end through the hook eye and back.', [[350,225],[440,225],[472,238],[440,253],[375,253]], Y),
        wrap('Circle once around the standing line.', 375, -1, 225, 28, 1, 1, Y, { pitch: 34 }),
        into([411, 239, 22, 12], 'up',
          thread('Tuck the end up through the loop by the eye.', [[341,253],[370,308],[412,285],[412,200],[385,155]], Y)),
        wet(), cinch(), test(), trim(),
      ],
    }),
    loop: eyeKnot(175, {
      name: 'Non-Slip Loop', blurb: 'Slow to tie. The fly swings free and drifts better.', strength: 1.1,
      // the knot slides toward the eye but leaves an open loop for the fly
      tight: { from: [230,225], to: [372,225], s: 0.4, keep: 370 },
      steps: [
        thread('Tie a loose overhand knot in the line.', [[175,225],[250,230],[285,195],[255,170],[230,200],[250,250],[290,255],[320,228],[350,225]], Y),
        thread('Take the end through the hook eye and back.', [[350,225],[440,225],[476,250],[445,288],[370,288]], Y),
        into([262, 240, 20, 17], 'up',
          thread('Bring the end back through the overhand knot.', [[370,288],[312,272],[272,236],[245,251],[215,253]], Y)),
        wrap('Circle to wrap the standing line 4 times.', 215, -1, 225, 28, 1, 4, Y, { pitch: 24 }),
        into([266, 244, 20, 19], 'up',
          thread('Feed the end back through the overhand knot.', [[119,253],[180,315],[272,300],[266,225],[250,145]], Y)),
        wet(), cinch(), test(), trim(),
      ],
    }),
    clinch: {
      name: 'Clinch Knot', blurb: 'Tied round the bend of the first hook to hang a second fly.', art: 'bend', strength: 1,
      standing: [{ color: O, pts: [[0,350],[500,350]] }],
      tight: { from: [632,322], to: [632,318], s: 0.4 },
      steps: [
        thread('Take the new tippet around the hook bend and back.', [[500,350],[620,348],[678,295],[645,255],[605,290],[560,324]], O),
        wrap('Circle to wrap the end around the tippet 5 times.', 560, -1, 350, 26, -1, 5, O),
        into([598, 318, 24, 24], 'down',
          thread('Pass the end through the loop at the bend.', [[430,324],[500,278],[580,285],[608,335],[615,400]], O)),
        wet(), cinch(), test(), trim(),
      ],
    },
    surgeon: {
      name: 'Double Surgeon\'s', blurb: 'Two overhand knots. The easy way to add tippet.', art: 'join', strength: 1,
      standing: [{ color: Y, pts: [[0,222],[500,222]] }, { color: O, pts: [[800,233],[650,233]] }],
      tight: { from: [405,227], to: [405,227], s: 0.4 },
      steps: [
        thread('Lay the new tippet alongside the leader.', [[650,233],[500,233],[300,233]], O),
        thread('Fold both strands over into a loop.', [[500,227],[505,165],[420,132],[340,150],[312,215],[325,258],[355,264]], Y, true),
        wrap('Grab both ends and pull them through the opening, twice.', 355, 1, 227, 37, 1, 2, Y, { pitch: 38, double: true, through: [385, 180] }),
        thread('Lead both ends out of the knot.', [[431,264],[466,290],[508,278],[545,245]], Y, true),
        wet(), cinch(), test(), trim('Trim both tag ends.'),
      ],
    },
    blood: {
      name: 'Blood Knot', blurb: 'Fiddly, but the strongest and slimmest join.', art: 'join', strength: 0.8,
      standing: [{ color: Y, pts: [[0,225],[420,225]] }, { color: O, pts: [[800,225],[380,225]] }],
      tight: { from: [400,225], to: [400,225], s: 0.42 },
      steps: [
        wrap('Circle to wrap the leader end around the tippet 5 times.', 420, 1, 225, 28, 1, 5, Y, { lead: true }),
        into([404, 226, 18, 34], 'up',
          thread('Bring that end back into the middle gap.', [[550,253],[490,295],[420,262],[398,188]], Y)),
        wrap('Now wrap the tippet end around the leader 5 times.', 380, -1, 225, 28, -1, 5, O, { lead: true }),
        into([398, 226, 18, 34], 'down',
          thread('Send that end through the same gap, the other way.', [[250,197],[312,148],[392,190],[402,265],[410,302]], O)),
        wet(), cinch(), test(), trim('Trim both tag ends.'),
      ],
    },
  };

  // ---------------- finished knots ----------------
  // Cinching shrinks the loose knot and fades into these. They are drawn by hand,
  // curve by curve, so a seated knot has no pinched or kinked bends.
  //   lines: standing lines [color, from, to]   art: curves in draw order
  //   tags:  trimmable ends [color, from, control, to]   view: middle of the knot
  const HOOK = 'hook';    // redraws a bit of hook wire, so a loop sits round it
  const BEND = 'M656 272 C656 300 628 318 596 316';
  // n snug coils, `gap` apart, bowing toward +x, each joined to the next round the back
  const front = (color, at, y, half) =>
    [color, `M${at} ${y - half} C${at + 10} ${y - half} ${at + 10} ${y + half} ${at} ${y + half}`];
  const rear = (color, at, y, gap, half) =>
    [color, `M${at} ${y + half} C${at - 5} ${y + half} ${at + gap - 5} ${y - half} ${at + gap} ${y - half}`, true];
  const barrel = (color, x, y, n, gap, half) => [].concat(...Array.from({ length: n }, (_, i) =>
    [front(color, x + i * gap, y, half), ...(i < n - 1 ? [rear(color, x + i * gap, y, gap, half)] : [])]));
  const eyeLoop = (color, x) => [color, `M${x} 219 C432 218 440 218 447 219.5 C457 222 457 229 447 231.5 C440 233 432 232 ${x} 231`];

  Object.assign(DEFS.improved_clinch, { final: {
    lines: [[Y, [0,225], [382,225]]],
    art: [eyeLoop(Y, 418), ...barrel(Y, 376, 225, 5, 9, 14), [Y, 'M376 239 C388 252 422 252 424 231']],
    tags: [[Y, [414,214], [414,194], [394,183]]], view: [415,222],
  } });
  Object.assign(DEFS.davy, { final: {
    lines: [[Y, [0,225], [406,225]]],
    art: [eyeLoop(Y, 414), ...barrel(Y, 404, 225, 2, 11, 12)],
    tags: [[Y, [421,217], [416,198], [396,188]]], view: [420,222],
  } });
  Object.assign(DEFS.loop, { final: {
    lines: [[Y, [0,225], [310,225]]],
    art: [[Y, 'M338 221 C368 198 410 205 447 219.5 C457 222 457 229 447 231.5 C410 246 368 252 338 229'],
          ...barrel(Y, 304, 225, 4, 9, 13)],
    tags: [[Y, [333,214], [340,194], [322,181]]], view: [380,222],
  } });
  Object.assign(DEFS.clinch, { final: {
    lines: [[O, [0,350], [552,324]]],
    art: [[O, 'M584 319 C612 319 626 299 642 291'], [HOOK, BEND],
          [O, 'M642 291 C658 283 670 295 661 309 C648 329 612 332 584 330'], ...barrel(O, 548, 323.5, 5, 9, 13)],
    tags: [[O, [584,314], [590,296], [574,282]]], view: [590,310],
  } });
  Object.assign(DEFS.surgeon, { final: {
    lines: [[Y, [0,222], [398,224]], [O, [800,233], [412,229]]],
    art: [...[0, 1, 2, 3].map(i => front(i % 2 ? O : Y, 388 + i * 9, 227, 15)),
          rear(Y, 388, 227, 18, 15), rear(O, 397, 227, 18, 15),
          [O, 'M388 212 C393 197 410 197 415 212'], [Y, 'M397 242 C402 257 419 257 424 242']],
    tags: [[Y, [417,215], [428,196], [452,184]], [O, [392,240], [384,258], [362,270]]], view: [408,227],
  } });
  Object.assign(DEFS.blood, { final: {
    lines: [[Y, [0,225], [404,225]], [O, [800,225], [398,225]]],
    art: [...barrel(O, 362, 225, 5, 7.5, 14), ...barrel(Y, 407, 225, 5, 7.5, 14)],
    tags: [[Y, [401,224], [398,196], [382,172]], [O, [401,226], [404,254], [420,278]]], view: [405,225],
  } });

  const CHOICES = {
    fly: ['improved_clinch', 'davy', 'loop'],
    bend: ['clinch'],
    leader: ['surgeon', 'blood'],
  };

  const TOOL_ICONS = { hand: '✋', saliva: '💧', nippers: '✂️' };

  // ---------------- scoring ----------------
  const PERFECT_AT = 78, GOOD_AT = 35;           // patience left, in %
  const PAR_SLACK = 3.6;                         // budget = par time × this
  const PENALTY = { miss: 3, slip: 4 };
  // the shaky hand: the tool wanders this far round the pointer (bench units)
  const TREMOR = 13;
  const GRAB = 30, SLIP = 50;     // threading: how close counts / how far off drops the line
  // two out-of-step wobbles per axis, so the shake never settles into a rhythm
  const tremor = (t) => [TREMOR * (0.65 * Math.sin(t / 97) + 0.35 * Math.sin(t / 41)),
                         TREMOR * (0.65 * Math.cos(t / 131) + 0.35 * Math.sin(t / 53))];
  const parOf = (s, def) => s.type === 'thread' ? 2.5 : s.type === 'wrap' ? s.turns * 0.8
    : s.type === 'trim' ? 1.2 * def.final.tags.length : 2;
  const BREAK_ODDS = { perfect: 0.02, good: 0.08, sloppy: 0.35 };   // on the test pull
  const grade = (left) => left >= PERFECT_AT ? 'perfect' : left >= GOOD_AT ? 'good' : 'sloppy';
  // ?test=knotbreak makes every test pull fail
  const FORCE_SNAP = (new URLSearchParams(location.search).get('test') || '').split(',').includes('knotbreak');

  // the cinch pull: a handle on a track under the knot, dragged right → left
  const PULL = { from: 530, to: 270, y: 408 };
  const YANK = [400, 398];       // centre of the test button
  const EXIT = [160, -85];       // once through an opening, pull the ends out this far

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

  let run = null;     // the job on the bench

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  }

  // centripetal Catmull-Rom through the waypoints: no overshoot or cusps
  function spline(pts) {
    const out = [pts[0]];
    const mirror = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i], p2 = pts[i + 1];
      const p0 = pts[i - 1] || mirror(p1, p2), p3 = pts[i + 2] || mirror(p2, p1);
      const t1 = Math.sqrt(dist(p0, p1)) || 1, t2 = t1 + (Math.sqrt(dist(p1, p2)) || 1),
            t3 = t2 + (Math.sqrt(dist(p2, p3)) || 1);
      const mix = (a, b, ta, tb, t) => lerp2(a, b, (t - ta) / (tb - ta));
      for (let k = 1; k <= 24; k++) {
        const t = t1 + (t2 - t1) * k / 24;
        const a1 = mix(p0, p1, 0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t);
        out.push(mix(mix(a1, a2, 0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t));
      }
    }
    return out;
  }

  // evenly spaced points (about 4 units apart) along a polyline
  function resample(pts) {
    const out = [pts[0]];
    let carry = 0;
    for (let i = 1; i < pts.length; i++) {
      const len = dist(pts[i - 1], pts[i]);
      let at = 4 - carry;
      for (; at <= len; at += 4) out.push(lerp2(pts[i - 1], pts[i], at / len));
      carry = len - (at - 4);
    }
    if (carry > 0.5) out.push(pts[pts.length - 1]);
    return out;
  }

  // a coil: rounded, slightly leaning turns. t = turns completed at each point
  function coil(s) {
    const raw = [], ts = [];
    for (let k = 0; k <= s.turns * 48; k++) {
      const turns = k / 48, a = turns * Math.PI * 2;
      raw.push([s.x0 + s.way * (s.pitch * turns + 14 * Math.sin(a)), s.cy + s.side * s.r * Math.cos(a)]);
      ts.push(turns);
    }
    const pts = [], t = [];
    if (s.lead) {
      const [x, y] = raw[0], back = (d) => x - s.way * d;
      resample(spline([[back(42), s.cy], [back(18), s.cy + s.side * s.r * 0.45], [x, y]]))
        .slice(0, -1).forEach(p => { pts.push(p); t.push(0); });
    }
    let j = 0;
    resample(raw).forEach(p => {
      while (j < raw.length - 1 && dist(p, raw[j + 1]) <= dist(p, raw[j])) j++;
      pts.push(p);
      t.push(ts[j]);
    });
    return { pts, t };
  }

  // Build every strand of the knot up front. Strands that run on from one another
  // are softened as one line, so no step starts with a kink.
  function buildStrands(def) {
    const parts = [];
    def.steps.filter(s => s.type === 'thread' || s.type === 'wrap').forEach(s => {
      if (s.type === 'wrap') return parts.push(Object.assign({ s, upto: 0, turns: 0 }, coil(s)));
      let path = s.path;
      const prev = parts[parts.length - 1];
      if (prev && prev.s.type === 'wrap' && (path[1][0] - path[0][0]) * prev.s.way < 0) {
        // leaving a coil: carry on round in a wide hairpin before heading back
        const [x, y] = path[0], way = prev.s.way, up = path[1][1] < y ? -1 : 1;
        path = [path[0], [x + way * 15, y + up * 8], [x + way * 14, y + up * 24], ...path.slice(1)];
      }
      parts.push({ s, upto: 0, pts: resample(spline(path)) });
    });
    const chains = [];
    parts.forEach(part => {
      const chain = chains[chains.length - 1];
      const prev = chain && chain[chain.length - 1].pts;
      if (prev && dist(prev[prev.length - 1], part.pts[0]) < 8) chain.push(part);
      else chains.push([part]);
    });
    chains.forEach(chain => {
      let line = [].concat(...chain.map(p => p.pts));
      // threaded stretches are relaxed a lot, coils only a little (or they'd collapse)
      let passes = [].concat(...chain.map(p => p.pts.map(() => p.s.type === 'wrap' ? 5 : 40)));
      // run in along the standing line this strand starts from
      const from = def.standing.find(l => dist(l.pts[1], line[0]) < 8);
      const run_in = from ? resample([lerp2(from.pts[1], from.pts[0], 30 / dist(...from.pts)), from.pts[1]]) : [];
      line = run_in.concat(line);
      passes = run_in.map(() => 40).concat(passes);
      for (let pass = 0; pass < 40; pass++)
        line = line.map((p, i) => i === 0 || i === line.length - 1 || pass >= passes[i] ? p
          : [(line[i - 1][0] + 2 * p[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * p[1] + line[i + 1][1]) / 4]);
      let at = run_in.length;
      chain.forEach(part => { part.pts = line.slice(at, at += part.pts.length); });
    });
    // the stretch beside each gap that runs behind whatever it crosses
    parts.filter(p => p.s.gap).forEach(part => {
      const { gap, way } = part.s;
      const j = part.pts.reduce((best, p, i) => dist(p, gap) < dist(part.pts[best], gap) ? i : best, 0);
      part.under = way === 'up' ? [Math.max(0, j - 16), j] : [j, Math.min(part.pts.length - 1, j + 16)];
    });
    return parts;
  }

  // a parallel copy of a line, `by` units to one side
  const beside = (pts, by) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
    const len = dist(a, b) || 1;
    return [p[0] - (b[1] - a[1]) / len * by, p[1] + (b[0] - a[0]) / len * by];
  });

  // where a loose point sits at the current tightness
  function place(q) {
    const t = run.def.tight;
    const w = t.keep ? Math.max(0, Math.min(1, (t.keep - q[0]) / 70)) : 1;
    return lerp2(q, [t.to[0] + (q[0] - t.from[0]) * t.s, t.to[1] + (q[1] - t.from[1]) * t.s], w * run.tight);
  }

  // a line with a dark casing, so whatever is drawn later visibly passes over
  function curve(layer, d, color, opacity) {
    const g = el('g', { opacity: opacity == null ? 1 : opacity }, layer);
    if (color === HOOK) return el('path', { d, class: 'k-hook' }, g);
    el('path', { d, class: 'k-casing' }, g);
    el('path', { d, class: 'k-line', stroke: color }, g);
  }
  const pathOf = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  // Points variant: the casing stops short of both ends, so joins between
  // stretches of one line leave no notch.
  function stroke(layer, pts, color, opacity) {
    const g = el('g', { opacity: opacity == null ? 1 : opacity }, layer);
    const inner = pts.length > 8 ? pts.slice(3, -3) : pts;
    el('path', { d: pathOf(inner), class: 'k-casing' }, g);
    el('path', { d: pathOf(pts), class: 'k-line', stroke: color }, g);
  }

  // one or two strands, depending on the step
  function strand(layer, pts, s, fade) {
    if (!s.double) return stroke(layer, pts, s.color, fade);
    const side = (by) => s.type === 'wrap' ? pts.map(p => [p[0] + by, p[1]]) : beside(pts, by);
    stroke(layer, side(-4), Y, fade);
    stroke(layer, side(4), O, fade);
  }

  // how far the finished drawing has taken over from the loose one (0 → 1)
  const seated = () => Math.max(0, Math.min(1, (run.tight - 0.55) / 0.45));

  // redraw the whole knot: back halves of the coils, standing lines, then the rest.
  // `cut` draws the first standing line only from that x onwards (it has snapped).
  function render(cut) {
    const { def, parts } = run;
    const [back, mid, front] = run.layers;
    [back, mid, front].forEach(g => g.innerHTML = '');
    const f = seated(), loose = 1 - f;
    if (def.art === 'bend') run.underBend.classList.toggle('hidden', f > 0.5);
    const lines = f > 0.5 ? def.final.lines
      : def.standing.map(l => [l.color, l.pts[0], place(l.pts[1])]);
    lines.forEach(([color, from, to], i) => {
      if (i === 0 && cut != null) from = lerp2(from, to, (cut - from[0]) / (to[0] - from[0]));
      stroke(mid, [from, to], color);
    });
    if (loose > 0) parts.forEach(part => {
      if (part.upto < 1) return;
      const s = part.s, pts = part.pts.slice(0, part.upto + 1).map(place);
      if (part.under) {
        const [a, b] = part.under;
        strand(front, pts.slice(0, a + 1), s, loose);
        if (pts.length > a + 1) strand(back, pts.slice(a, b + 1), s, loose);
        if (pts.length > b + 1) strand(front, pts.slice(b), s, loose);
        return;
      }
      if (s.type !== 'wrap') return strand(front, pts, s, loose);
      // split the coil into the halves that pass behind and in front
      const isFront = (i) => Math.floor(part.t[i] * 2) % 2 === 1;
      for (let i = 0, j = 1; j < pts.length; j++) {
        if (j === pts.length - 1 || isFront(j) !== isFront(i)) {
          strand(isFront(i) ? front : back, pts.slice(i, j + 1), s, loose);
          i = j;
        }
      }
    });
    // ends on their way through a loop: behind the lines going in, on top coming out
    const h = run.haul;
    if (h && h.at > 0) {
      const look = { color: run.part.s.color, double: run.part.s.double };
      strand(back, h.pts.slice(0, Math.min(h.at, h.split) + 1), look, 1);
      if (h.at > h.split) strand(front, h.pts.slice(h.split, h.at + 1), look, 1);
    }
    if (f > 0) {
      def.final.art.forEach(([color, d, behind]) => curve(behind ? back : front, d, color, f));
      def.final.tags.forEach(([color, a, b, c], i) => {
        const k = run.cut[i] ? 0.35 : 1;              // trimmed ends keep their first third
        const m = lerp2(a, b, k), end = lerp2(m, lerp2(b, c, k), k);
        curve(front, `M${a} Q${m} ${end}`, color, f);
      });
    }
  }

  // the standing line parts just short of the knot: the loose end whips back,
  // the knot jolts away and sparks mark the break. k runs 0 → 1.
  function drawSnap(k) {
    const [color, from, to] = run.def.final.lines[0];
    const cut = run.def.final.view[0] - 90;
    const yAt = (x) => from[1] + (to[1] - from[1]) * (x - from[0]) / (to[0] - from[0]);
    const ease = 1 - Math.pow(1 - k, 3);
    render(cut);
    if (run.def.art !== 'bend')      // the hook holds still; only a free knot jolts
      run.layers.forEach(g => g.setAttribute('transform', `translate(${18 * ease} 0)`));
    const end = cut - 110 * ease, loose = [];
    for (let x = from[0]; x < end; x += 5) loose.push([x, yAt(x)]);
    loose.push([end, yAt(end)]);
    run.fxG.innerHTML = '';
    stroke(run.fxG, loose.map(p => {
      const d = end - p[0];
      return [p[0], p[1] + 34 * Math.sin(d / 16) * Math.exp(-d / 50) * Math.sin(k * 14 + 1) * Math.min(1, k * 4)];
    }), color);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.4, r = 8 + 36 * ease;
      el('path', { class: 'k-spark', opacity: 1 - k,
        d: `M${cut + Math.cos(a) * r} ${yAt(cut) + Math.sin(a) * r} l${Math.cos(a) * 14} ${Math.sin(a) * 14}` }, run.fxG);
    }
  }

  // panes: choose → play → (snap) → result. The bench stays up for the result.
  function showPane(name) {
    const done = name === 'result';
    $('knot-choose').classList.toggle('hidden', name !== 'choose');
    $('knot-play').classList.toggle('hidden', name === 'choose');
    $('knot-result').classList.toggle('hidden', !done);
    $('knot-step').classList.toggle('hidden', done);
    $('knot-skip').classList.toggle('hidden', done || name === 'snap');
    $('knot-svg').classList.toggle('done', done || name === 'snap');
    run.pane = name;
  }

  function open(job, done) {
    if (document.activeElement) document.activeElement.blur();
    run = { job, done, fumbled: false };
    $('knot-title').textContent = job.title;
    $('knot').classList.remove('hidden');
    renderChoices();
  }

  function finish(result) {
    cancelAnimationFrame(run.raf);
    const done = run.done;
    run = null;
    $('knot').classList.add('hidden');
    done(result);
  }

  // backing out changes nothing
  const keep = () => finish(null);

  function renderChoices() {
    $('knot-sub').textContent = run.job.sub;
    const wrapEl = $('knot-choose');
    wrapEl.innerHTML = '';
    CHOICES[run.job.kind].forEach((id, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.dataset.knot = id;
      b.innerHTML = `<div class="o-row"><span class="o-name">${DEFS[id].name}</span><span class="o-meta">${i + 1}</span></div>
        <div class="o-note">${DEFS[id].blurb}</div>`;
      b.onclick = () => start(id);
      wrapEl.appendChild(b);
    });
    showPane('choose');
  }

  // ---------------- play ----------------
  function start(id) {
    const def = DEFS[id];
    Object.assign(run, { id, def, step: 0, patience: 100,
      parts: buildStrands(def), yanking: null, tight: 0, target: 0, cut: [], budget: def.steps.reduce((t, s) => t + parOf(s, def), 0) * PAR_SLACK });
    $('knot-sub').textContent = def.name.toUpperCase();
    buildScene();
    showPane('play');
    startStep();
    let last = performance.now();
    cancelAnimationFrame(run.raf);
    (function tick(now) {
      if (!run || run.pane !== 'play') return;
      const dt = Math.max(0, now - last) / 1000; last = now;
      if (!run.yanking && run.target < 1) drain(dt / run.budget * 100);
      if (run && run.pane === 'play') aim();     // the hand shakes even when the mouse is still
      if (run && run.pane === 'play') tighten(dt);
      if (run && run.pane === 'play') run.raf = requestAnimationFrame(tick);
    })(last);
  }

  // the knot closes at its own steady pace behind the drag, so you see it seat
  function tighten(dt) {
    if (run.tight >= run.target) return;
    run.tight = Math.min(run.target, run.tight + dt * 1.6);
    render();
    if (run.tight >= 1) nextStep();
  }

  function drain(amount) {
    run.patience = Math.max(0, run.patience - amount);
    $('knot-patience-fill').style.width = run.patience + '%';
    if (run.patience <= 0) failed('SLIPPED', 'The knot fell apart. Try again.');
  }

  function mistake(kind) {
    run.fumbled = true;
    AUDIO.play('fail');
    drain(PENALTY[kind]);
  }

  function buildScene() {
    const svg = $('knot-svg'), def = run.def;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 800 450');
    const back = el('g', {}, svg);
    const hook = (d, parent) => el('path', { d, class: 'k-hook' }, parent);
    if (def.art !== 'join') {
      // hook: eye, shank, bend, point and barb
      el('circle', { cx: 440, cy: 225, r: 13, class: 'k-hook' }, svg);
      hook('M453 225 H590 C632 225 656 244 656 272 C656 300 628 318 596 316 C576 315 560 311 545 304', svg);
      hook('M561 309 L574 299', svg);
      if (def.art === 'bend') stroke(svg, [[0,225],[427,225]], Y);    // the first fly's own tippet
    }
    run.layers = [back, el('g', {}, svg), el('g', {}, svg)];
    run.overG = el('g', {}, svg);    // hook wire that lies on top of the line
    if (def.art !== 'join') {
      // the far rim of the eye covers the line, so it reads as threaded through
      hook('M440 212 A13 13 0 0 1 440 238', run.overG);
      hook('M453 225 H470', run.overG);
    }
    // the dropper passes under the bend once on its way round
    if (def.art === 'bend') run.underBend = hook('M638 305 C627 313 612 317 596 316', run.overG);
    run.fxG = el('g', {}, svg);
    run.guideG = el('g', {}, svg);   // the current step's hints
    run.cursor = el('text', { class: 'k-cursor', x: -99, y: -99 }, svg);   // the tool is the pointer
  }

  // the knot shudders under load, then holds or parts
  function yank() {
    const holds = !FORCE_SNAP && Math.random() >= BREAK_ODDS[grade(run.patience)] * run.def.strength;
    const token = run.yanking = {};
    const began = performance.now();
    run.guideG.querySelector('.k-yank').classList.add('down');
    AUDIO.play('strip');
    (function frame(now) {
      if (!run || run.yanking !== token) return;
      const k = Math.max(0, Math.min(1, (now - began) / 650));
      const dx = -Math.sin(k * 38) * 7 * (1 - k);
      run.layers.forEach(layer => layer.setAttribute('transform', `translate(${dx.toFixed(1)} 0)`));
      if (k < 1) return requestAnimationFrame(frame);
      run.yanking = null;
      run.layers.forEach(layer => layer.removeAttribute('transform'));
      if (holds) nextStep(); else snap();
    })(began);
  }

  function startStep() {
    const s = run.def.steps[run.step];
    const g = run.guideG;
    g.innerHTML = '';
    run.drag = null;
    run.haul = null;
    run.progress = 0;
    $('knot-svg').dataset.step = run.step;
    $('knot-step').textContent = `${TOOL_ICONS[s.tool]} ${run.step + 1}/${run.def.steps.length} · ${s.text}`;
    run.cursor.textContent = TOOL_ICONS[s.tool];
    const ring = (p, r) => el('circle', { cx: p[0], cy: p[1], r, class: 'k-grab' }, g);
    const label = (x, y, text) => el('text', { x, y, class: 'k-label' }, g).textContent = text;
    if (s.type === 'thread' || s.type === 'wrap') run.part = run.parts.find(p => p.s === s);
    if (s.type === 'thread') {
      if (s.gap) {
        const [cx, cy, rx, ry] = s.gap;
        el('ellipse', { cx, cy, rx, ry, class: 'k-opening' }, g);
      }
      el('polyline', { points: run.part.pts.join(' '), class: 'k-guide' }, g);
      ring(run.part.pts[0], 18);
      ring(run.part.pts[run.part.pts.length - 1], 8);
    } else if (s.through) {
      newHaul();
    } else if (s.type === 'wrap') {
      el('circle', { cx: s.center[0], cy: s.center[1], r: 75, class: 'k-guide' }, g);
    } else if (s.type === 'trim') {
      run.tagRings = run.def.final.tags.map(tag => ring(tag[3], 14));
    } else if (s.type === 'test') {
      // a big arcade button
      const btn = el('g', { class: 'k-yank' }, g);
      el('ellipse', { cx: YANK[0], cy: YANK[1] + 14, rx: 92, ry: 27, class: 'k-yank-base' }, btn);
      const cap = el('g', { class: 'k-yank-cap' }, btn);
      el('ellipse', { cx: YANK[0], cy: YANK[1], rx: 80, ry: 26, class: 'k-yank-dome' }, cap);
      el('text', { x: YANK[0], y: YANK[1], class: 'k-yank-text' }, cap).textContent = 'YANK IT!';
    } else if (s.type === 'wet') {
      // the ring round the knot fills as it gets wet
      const [cx, cy] = place(run.def.tight.from);
      ring([cx, cy], 55);
      run.wetRing = el('circle', { cx, cy, r: 55, class: 'k-wet', pathLength: 100,
        'stroke-dasharray': '0 100', transform: `rotate(-90 ${cx} ${cy})`, opacity: 0 }, g);
    } else if (s.type === 'cinch') {
      const bar = (x, cls) => el('path', { d: `M${PULL.from} ${PULL.y} H${x}`, class: cls }, g);
      bar(PULL.to, 'k-track');
      run.pullFill = bar(PULL.from, 'k-pulled');
      el('circle', { cx: PULL.to, cy: PULL.y, r: 22, class: 'k-grab' }, g);
      run.handle = el('g', {}, g);
      el('circle', { cx: 0, cy: PULL.y, r: 22, class: 'k-handle' }, run.handle);
      el('text', { x: 0, y: PULL.y, class: 'k-arrows' }, run.handle).textContent = '‹‹';
      label((PULL.from + PULL.to) / 2, PULL.y - 30, '← pull to tighten');
      moveHandle();
    }
    render();
  }

  // ---- pulling ends through a loop ----
  // the route for the next pull: up behind the lines, through the opening, out
  function newHaul() {
    const part = run.part, s = part.s, from = part.pts[part.upto];
    const gap = [s.through[0] + run.progress * s.pitch, s.through[1]];
    const pts = resample(spline([from, [from[0] + 4, s.cy], gap, [gap[0] + EXIT[0], gap[1] + EXIT[1]]]));
    run.haul = { pts, at: 0, split: pts.findIndex(p => p[1] < s.cy - 14) };
    drawPull();
  }

  function drawPull() {
    const g = run.guideG, { pts, at } = run.haul, s = run.part.s;
    const loop = run.parts[run.parts.indexOf(run.part) - 1];     // the loop laid just before
    const end = pts[pts.length - 1];
    g.innerHTML = '';
    el('polygon', { points: loop.pts.filter(p => p[1] < s.cy).join(' '), class: 'k-opening' }, g);
    el('polyline', { points: pts.join(' '), class: 'k-guide' }, g);
    el('circle', { cx: pts[at][0], cy: pts[at][1], r: 18, class: 'k-grab' }, g);
    el('circle', { cx: end[0], cy: end[1], r: 8, class: 'k-grab' }, g);
    el('text', { x: end[0], y: end[1] - 18, class: 'k-label' }, g).textContent =
      `pull ${run.progress + 1} of ${s.turns}`;
  }

  // the ends are out the far side: the slack settles into one more turn
  function hauled() {
    const part = run.part, s = part.s;
    part.turns = ++run.progress;
    part.upto = run.progress >= s.turns ? part.pts.length - 1
      : Math.max(0, part.t.findIndex(v => v > run.progress) - 1);
    run.drag = run.haul = null;
    run.cursor.textContent = TOOL_ICONS.hand;
    if (run.progress >= s.turns) return nextStep();
    AUDIO.play('strip');
    newHaul();
    render();
  }

  // open the hand: the ends stay where they got to
  function letGo() {
    const held = run.drag && run.haul;
    run.drag = null;
    if (!held) return;
    run.cursor.textContent = TOOL_ICONS.hand;
    drawPull();                               // the ring follows the ends
  }

  function moveHandle() {
    const x = PULL.from - (PULL.from - PULL.to) * run.target;
    run.handle.setAttribute('transform', `translate(${x} 0)`);
    run.pullFill.setAttribute('d', `M${PULL.from} ${PULL.y} H${x}`);
    return x;
  }

  function nextStep() {
    AUDIO.play('mend');
    run.step++;
    if (run.step < run.def.steps.length) startStep();
    else tied();
  }

  // pointer position in bench units, held inside the play area even mid-drag
  function point(ev) {
    const svg = $('knot-svg');
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [Math.max(0, Math.min(800, p.x)), Math.max(0, Math.min(450, p.y))];
  }

  // where the tool actually is: the pointer plus the shake
  function shaky(p) {
    const [dx, dy] = tremor(performance.now());
    return [p[0] + dx, p[1] + dy];
  }

  function onDown(ev) {
    if (!run || run.pane !== 'play' || run.yanking || ev.button !== 0) return;
    ev.preventDefault();
    run.raw = point(ev);
    const s = run.def.steps[run.step], p = shaky(run.raw);
    $('knot-svg').setPointerCapture(ev.pointerId);
    if (s.type === 'trim') {
      const tags = run.def.final.tags;
      const hit = tags.findIndex((tag, i) => !run.cut[i] && dist(p, tag[3]) <= 24);
      if (hit < 0) return mistake('miss');
      run.cut[hit] = true;
      run.tagRings[hit].remove();
      render();
      if (tags.every((_, i) => run.cut[i])) nextStep();
      else AUDIO.play('mend');
    } else if (s.type === 'thread') {
      // grab the working end wherever it got to
      if (dist(p, run.part.pts[run.part.upto]) > 40) return mistake('miss');
      run.drag = {};
    } else if (s.through) {
      // take hold of the ends wherever they got to
      if (dist(p, run.haul.pts[run.haul.at]) > 40) return mistake('miss');
      run.drag = {};
      run.cursor.textContent = '✊';
    } else if (s.type === 'wrap') {
      run.drag = { angle: Math.atan2(p[1] - s.center[1], p[0] - s.center[0]) };
    } else if (s.type === 'wet') {
      run.drag = { last: run.raw };
    } else if (s.type === 'cinch') {
      // grab the handle or anywhere on its track; missing it costs nothing
      const x = moveHandle();
      if (Math.abs(p[1] - PULL.y) > 36 || p[0] > PULL.from + 36 || p[0] < PULL.to - 36) return;
      run.drag = { offset: Math.abs(p[0] - x) <= 36 ? x - p[0] : 0 };
    } else if (s.type === 'test') {
      // anywhere on the button; a near miss costs nothing
      if (Math.abs(p[0] - YANK[0]) <= 92 && Math.abs(p[1] - YANK[1]) <= 36) yank();
    }
  }

  function onMove(ev) {
    if (!run || run.pane !== 'play') return;
    run.raw = point(ev);
    aim();
  }

  // move the tool, and whatever it is dragging
  function aim() {
    if (!run.raw) return;
    const p = shaky(run.raw);
    run.cursor.setAttribute('x', p[0]);
    run.cursor.setAttribute('y', p[1]);
    const d = run.drag;
    if (!d) return;
    const s = run.def.steps[run.step], part = run.part;
    if (s.type === 'thread') {
      // the line follows as far along the path as the pointer has led it
      let next = part.upto;
      for (let i = part.upto + 1; i <= Math.min(part.pts.length - 1, part.upto + 14); i++)
        if (dist(p, part.pts[i]) <= GRAB) next = i;
      // wander right off the guide and the line slips out of your fingers
      if (part.pts.every(q => dist(p, q) > SLIP)) { run.drag = null; return mistake('slip'); }
      if (next === part.upto) return;
      part.upto = next;
      render();
      if (part.upto >= part.pts.length - 1) nextStep();
    } else if (s.through) {
      const h = run.haul;
      let next = h.at;
      for (let i = h.at + 1; i <= Math.min(h.pts.length - 1, h.at + 14); i++)
        if (dist(p, h.pts[i]) <= GRAB * 1.5) next = i;
      if (next === h.at) return;
      h.at = next;
      if (next >= h.pts.length - 1) return hauled();
      render();
    } else if (s.type === 'wrap') {
      if (dist(p, s.center) < 12) return;
      const angle = Math.atan2(p[1] - s.center[1], p[0] - s.center[0]);
      let delta = angle - d.angle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      d.angle = angle;
      run.progress += delta / (Math.PI * 2);       // either direction; reversing unwinds
      const before = Math.floor(part.turns);
      part.turns = Math.min(s.turns, Math.abs(run.progress));
      part.upto = part.turns >= s.turns ? part.pts.length - 1
        : Math.max(0, part.t.findIndex(v => v > part.turns) - 1);
      if (Math.floor(part.turns) > before) AUDIO.play('strip');
      render();
      if (part.turns >= s.turns) nextStep();
    } else if (s.type === 'wet') {
      // only real mouse travel counts, or the shake alone would wet the knot
      if (dist(p, place(run.def.tight.from)) <= 110) run.progress += dist(run.raw, d.last);
      d.last = run.raw;
      const wetness = Math.min(100, run.progress / 5);
      run.wetRing.setAttribute('stroke-dasharray', `${wetness} 100`);
      run.wetRing.setAttribute('opacity', wetness ? 1 : 0);
      if (run.progress >= 500) nextStep();
    } else if (s.type === 'cinch') {
      // the handle only goes one way: a seated knot doesn't loosen
      const pulled = (PULL.from - (p[0] + d.offset)) / (PULL.from - PULL.to);
      run.target = Math.max(run.target, Math.min(1, pulled));
      const x = moveHandle();
      run.cursor.setAttribute('x', x);
      run.cursor.setAttribute('y', PULL.y);
    }
  }

  function onUp() {
    if (run && run.pane === 'play') letGo();    // whatever got done stays done
  }

  function snap() {
    fumble();
    run.drag = null;
    cancelAnimationFrame(run.raf);
    AUDIO.play('fail');
    run.guideG.innerHTML = '';
    showPane('snap');
    const began = performance.now();
    (function frame(now) {
      if (!run || run.pane !== 'snap') return;
      const k = Math.max(0, Math.min(1, (now - began) / 900));
      drawSnap(k);
      if (k < 1) run.raf = requestAnimationFrame(frame);
      else showResult('SNAPPED', 'The knot broke under load. Tie it again.', retryButtons(), 0);
    })(began);
  }

  // ---------------- results ----------------
  // shown under the bench, which stays up until the player closes it
  function showResult(head, msg, buttons, score) {
    run.drag = null;
    run.guideG.innerHTML = '';
    run.cursor.textContent = '';
    const pane = $('knot-result');
    $('knot-patience-fill').style.width = score + '%';      // the bar now shows the score
    pane.innerHTML = `<div class="k-head">${head}</div>
      <div class="k-msg">${run.def.name} · ${msg}</div><div class="k-actions"></div>`;
    buttons.forEach(([label, cls, fn]) => {
      const b = document.createElement('button');
      b.className = 'btn ' + cls;
      b.textContent = label;
      b.onclick = fn;
      pane.querySelector('.k-actions').appendChild(b);
    });
    showPane('result');
  }

  function tied() {
    cancelAnimationFrame(run.raf);
    const quality = grade(run.patience);
    const result = { knot: run.id, quality, hand: true, fumbled: run.fumbled };
    AUDIO.play(quality === 'perfect' ? 'record' : 'catch');
    render();
    showResult(quality.toUpperCase(), {
      perfect: 'seated clean. Holds hard and brings knot luck.',
      good: 'it\'ll hold.',
      sloppy: 'ugly. It may break you off.',
    }[quality], [['CLOSE', 'btn-cast', () => finish(result)]], Math.round(run.patience));
  }

  const retryButtons = () => [
    ['RETRY', 'btn-cast', () => start(run.id)],
    ['CANCEL', 'btn-ghost', keep],
  ];
  // a slip or a snap counts against this job, however many retries it takes
  function fumble() {
    run.fumbled = true;
    if (run.job.onFail) run.job.onFail();
  }
  const failed = (head, msg) => {
    fumble();
    cancelAnimationFrame(run.raf);
    showResult(head, msg, retryButtons(), 0);
  };

  // ---------------- input ----------------
  // capture phase + stopPropagation: the game's own hotkeys stay quiet while tying
  window.addEventListener('keydown', (ev) => {
    if (!run) return;
    ev.stopPropagation();
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (['Space', 'Enter', 'Escape', 'Tab'].includes(ev.code)) ev.preventDefault();
    if (ev.repeat) return;
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[ev.code];
    if (run.pane === 'snap') return;
    if (run.pane === 'result') {
      if (['Escape', 'Enter', 'Space'].includes(ev.code))
        $('knot-result').querySelector(ev.code === 'Escape' ? 'button:last-child' : 'button').click();
    } else if (ev.code === 'Escape') keep();
    else if (run.pane === 'choose' && n != null && CHOICES[run.job.kind][n]) start(CHOICES[run.job.kind][n]);
  }, true);

  const svg = $('knot-svg');
  svg.addEventListener('pointerdown', onDown);
  svg.addEventListener('pointermove', onMove);
  svg.addEventListener('pointerup', onUp);
  svg.addEventListener('pointercancel', onUp);
  $('knot-skip').onclick = keep;

  return { DEFS, CHOICES, open, isOpen: () => !!run };
})();

window.KNOTS = KNOTS;
