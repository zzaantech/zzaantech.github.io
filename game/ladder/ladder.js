// 사다리 게임 (시험판). 위 1~5번이 아래 5칸(꽝·당첨) 중 하나로 이어진다. 기본 당첨은 1개.
(function () {
  const MIN = 2, MAX = 10, ROWS = 11, TOP = 6;
  const COLORS = ['#e5484d', '#f08c00', '#2e9d57', '#1e88e5', '#8e4ec6', '#d6409f', '#12a594', '#8d6e4f', '#6e7b8b', '#b8a200'];
  const svg = document.getElementById('ladderSvg');
  const result = document.getElementById('ladderResult');
  const allButton = document.getElementById('ladderAll');
  const columns = () => [...Array(N).keys()];
  let N = 5, wins = [true, false, false, false, false];
  let random = true, seen = new Map(); // 내려간 칸 → 도착한 번호. 무작위면 내려간 칸만 연다
  let W = 300, H = 300, BOTTOM = H - TOP; // 화면 크기에 맞춰 measure 에서 정한다
  let tops = [], bottoms = [];
  let rungs = [], done = new Set(), busy = false, round = 0;

  const X = col => (col + 0.5) * W / N;
  const Y = row => TOP + (row + 1) * (BOTTOM - TOP) / (ROWS + 1);

  const buttons = (id, label, click) => Array.from({ length: N }, (_, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label(i) });
    b.addEventListener('click', () => click(i));
    document.getElementById(id).append(b);
    return b;
  });
  function build() {
    for (const id of ['ladderTop', 'ladderBottom']) {
      const box = document.getElementById(id);
      box.textContent = '';
      box.style.gridTemplateColumns = `repeat(${N},1fr)`;
      box.classList.toggle('many', N > 6);
    }
    tops = buttons('ladderTop', i => i + 1, i => play([i]));
    bottoms = buttons('ladderBottom', () => '', i => {
      if (busy || done.size || random) return;
      wins[i] = !wins[i];
      paint();
    });
  }

  const winCount = () => wins.filter(Boolean).length;
  // 당첨 개수를 맞춘다. 늘리거나 줄일 때 칸은 아무 데나 고른다
  function setWins(target) {
    target = Math.max(0, Math.min(N, target));
    while (winCount() !== target) {
      const add = winCount() < target;
      const slots = columns().filter(i => wins[i] !== add);
      wins[slots[Math.floor(Math.random() * slots.length)]] = add;
    }
  }

  function paint() {
    bottoms.forEach((b, i) => {
      const hidden = random && !seen.has(i);
      b.textContent = hidden ? '?' : wins[i] ? '당첨' : '꽝';
      b.classList.toggle('win', !hidden && wins[i]);
      b.setAttribute('aria-pressed', !hidden && wins[i]);
      b.disabled = random || done.size > 0;
      // 내려간 당첨 칸은 그 번호의 색으로, 꽝 칸은 테두리만 그 색으로
      const color = seen.has(i) ? COLORS[seen.get(i)] : '';
      b.style.background = color && wins[i] ? color : '';
      b.style.borderColor = color;
    });
    tops.forEach((b, i) => {
      b.classList.toggle('done', done.has(i));
      b.style.background = done.has(i) ? COLORS[i] : '';
      b.disabled = busy || done.has(i);
    });
    allButton.disabled = busy || done.size === N;
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.mode === 'random') === random));
    document.getElementById('ladderPeople').textContent = N;
    document.getElementById('ladderWins').textContent = winCount();
    const limit = { peopleDown: N <= MIN, peopleUp: N >= MAX, winsDown: winCount() <= 0, winsUp: winCount() >= N };
    for (const [key, off] of Object.entries(limit)) document.querySelector(`[data-step="${key}"]`).disabled = busy || off;
  }

  function shape(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
    return el;
  }

  // 가로줄은 같은 높이에서 서로 붙지 않게, 이웃한 세로줄 사이마다 하나 이상
  function makeRungs() {
    for (;;) {
      const r = Array.from({ length: ROWS }, () => {
        const row = [];
        for (let c = 0; c < N - 1; c++) row[c] = !row[c - 1] && Math.random() < 0.4;
        return row;
      });
      if (columns().slice(0, -1).every(c => r.some(row => row[c]))) return r;
    }
  }

  function trace(start) {
    let col = start;
    const points = [[X(col), TOP]];
    rungs.forEach((row, i) => {
      const next = row[col] ? col + 1 : row[col - 1] ? col - 1 : col;
      if (next === col) return;
      points.push([X(col), Y(i)], [X(next), Y(i)]);
      col = next;
    });
    points.push([X(col), BOTTOM]);
    return { end: col, points: points.map(p => p.join(',')).join(' ') };
  }

  // 당첨 개수는 그대로 두고 칸만 새로 뽑는다
  function shuffleWins() {
    const count = winCount();
    wins = wins.map(() => false);
    setWins(count);
  }

  // 사다리 칸은 화면 폭 전체, 높이는 아래 칸까지 한 화면에 보이는 만큼
  function measure() {
    const bar = document.querySelector('.bot')?.offsetHeight || 0;
    const top = svg.getBoundingClientRect().top + scrollY;
    W = svg.clientWidth || 300;
    H = Math.max(230,Math.min(440, innerHeight - top - bar - 60));
    BOTTOM = H - TOP;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;
  }

  function reset() {
    round += 1;
    seen = new Map();
    if (random) shuffleWins();
    rungs = makeRungs();
    done = new Set();
    busy = false;
    result.textContent = '';
    svg.textContent = '';
    measure();
    const line = { stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.35 };
    for (let c = 0; c < N; c++) shape('line', { x1: X(c), y1: TOP, x2: X(c), y2: BOTTOM, ...line });
    rungs.forEach((row, i) => row.forEach((on, c) => {
      if (on) shape('line', { x1: X(c), y1: Y(i), x2: X(c + 1), y2: Y(i), ...line });
    }));
    // 누르기 전에는 가운데를 가려 결과를 미리 따라갈 수 없게 한다
    const cover = shape('g', { id: 'ladderCover' });
    const rect = shape('rect', { x: 4, y: 24, width: W - 8, height: H - 48, rx: 14, fill: '#3a4152' });
    const mark = shape('text', { x: W / 2, y: H / 2 + 20, 'text-anchor': 'middle', fill: '#fff', 'font-size': 56, 'font-weight': 700 });
    mark.textContent = '?';
    cover.append(rect, mark);
    paint();
  }

  function play(starts) {
    starts = starts.filter(i => !done.has(i));
    if (busy || !starts.length) return;
    busy = true;
    const mine = round;
    document.getElementById('ladderCover')?.remove();
    const ends = starts.map(i => {
      const { end, points } = trace(i);
      const path = shape('polyline', { points, fill: 'none', stroke: COLORS[i], 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const length = path.getTotalLength();
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
      path.getBoundingClientRect();
      path.style.transition = 'stroke-dashoffset 1.2s linear';
      path.style.strokeDashoffset = 0;
      done.add(i);
      return [i, end];
    });
    result.textContent = '내려가는 중…';
    paint();
    setTimeout(() => {
      if (mine !== round) return; // 그사이 새 사다리를 눌렀다
      busy = false;
      ends.forEach(([start, end]) => seen.set(end, start));
      result.textContent = ends.length === 1
        ? `${ends[0][0] + 1}번 → ${wins[ends[0][1]] ? '🎉 당첨!' : '꽝'}`
        : summary();
      paint();
      window.addGameLog?.(`${N}명 · ${result.textContent}`);
    }, 1250);
  }

  function summary() {
    const winners = [...done].filter(i => wins[trace(i).end]).sort((a, b) => a - b).map(i => `${i + 1}번`);
    return winners.length ? `당첨: ${winners.join(', ')}` : '모두 꽝';
  }

  allButton.addEventListener('click', () => play(columns()));
  document.getElementById('ladderNew').addEventListener('click', reset);
  const steps = {
    peopleDown: () => people(N - 1), peopleUp: () => people(N + 1),
    winsDown: () => setWins(winCount() - 1), winsUp: () => setWins(winCount() + 1),
  };
  function people(next) {
    const count = winCount();
    N = Math.max(MIN, Math.min(MAX, next));
    wins = columns().map(i => !!wins[i]);
    setWins(count);
    build();
  }
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
    if (busy) return;
    steps[b.dataset.step]();
    reset(); // 인원이나 당첨을 바꾸면 사다리도 새로 만든다
  }));
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    if (busy) return;
    random = b.dataset.mode === 'random';
    reset();
  }));
  build();
  reset();
  // 머리말이 자리 잡은 뒤, 또는 화면을 돌렸을 때 아직 시작 전이면 다시 잰다
  const refit = () => { if (!done.size) reset(); };
  addEventListener('load', refit);
  addEventListener('resize', () => { if (svg.clientWidth !== W) refit(); });
})();
