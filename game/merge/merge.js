// 동전 합치기: 4x4 판을 밀어 같은 금액의 동전을 합친다. 10원에서 시작한다.
(function () {
  const $ = id => document.getElementById(id);
  const BEST = 'merge-best';
  const COLORS = ['#e9b785', '#d7dbe0', '#ffd66b', '#ffb347', '#ff8f6b', '#f7799c', '#c99bff', '#8fb8ff', '#7fd8d0', '#9be27f', '#fff27a'];
  const board = $('mrgBoard');
  let cells, score, over, best = 0, fresh = [];
  try { best = Number(localStorage.getItem(BEST)) || 0; } catch {}

  const won = v => v.toLocaleString('ko-KR');

  function add() {
    const empty = cells.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    if (!empty.length) return;
    const at = empty[Math.floor(Math.random() * empty.length)];
    cells[at] = Math.random() < 0.9 ? 10 : 20;
    fresh.push(at);
  }

  function paint() {
    board.replaceChildren(...cells.map((v, i) => {
      const cell = Object.assign(document.createElement('div'), { className: 'cell' });
      if (v) {
        const coin = Object.assign(document.createElement('span'), { className: `coin${fresh.includes(i) ? ' new' : ''}`, textContent: won(v) });
        coin.style.background = COLORS[Math.min(COLORS.length - 1, Math.log2(v / 10))];
        cell.append(coin);
      }
      return cell;
    }));
    $('mrgScore').textContent = won(score);
    $('mrgBest').textContent = won(best);
  }

  // 한 줄을 앞쪽으로 모으면서 같은 금액은 한 번만 합친다
  function squeeze(line) {
    const coins = line.filter(Boolean), out = [];
    for (let i = 0; i < coins.length; i++) {
      if (coins[i] === coins[i + 1]) {
        out.push(coins[i] * 2);
        score += coins[i] * 2;
        i += 1;
      } else out.push(coins[i]);
    }
    while (out.length < 4) out.push(0);
    return out;
  }

  const lineAt = (dir, n) => [0, 1, 2, 3].map(k =>
    dir === 'left' ? n * 4 + k : dir === 'right' ? n * 4 + 3 - k : dir === 'up' ? k * 4 + n : (3 - k) * 4 + n);

  const canMove = () => cells.some((v, i) => !v || (i % 4 < 3 && v === cells[i + 1]) || (i < 12 && v === cells[i + 4]));

  function record() {
    if (!score) return;
    window.addGameLog?.(`${won(score)}점 · 가장 큰 동전 ${won(Math.max(...cells))}원`);
  }

  function move(dir) {
    if (over) return;
    const before = cells.join();
    for (let n = 0; n < 4; n++) {
      const at = lineAt(dir, n);
      squeeze(at.map(i => cells[i])).forEach((v, k) => { cells[at[k]] = v; });
    }
    if (cells.join() === before) return;
    fresh = [];
    add();
    if (score > best) {
      best = score;
      try { localStorage.setItem(BEST, String(best)); } catch {}
    }
    if (!canMove()) {
      over = true;
      $('mrgMsg').textContent = `더 움직일 수 없어요. ${won(score)}점`;
      record();
    }
    paint();
  }

  function reset() {
    cells = Array(16).fill(0);
    score = 0;
    over = false;
    fresh = [];
    add();
    add();
    $('mrgMsg').textContent = '화면을 밀어 같은 동전끼리 합치세요.';
    paint();
  }

  let from = null;
  board.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; board.setPointerCapture(e.pointerId); });
  board.addEventListener('pointerup', e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    from = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  addEventListener('keydown', e => {
    const dir = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
    if (dir) { e.preventDefault(); move(dir); }
  });
  // 하던 판을 버릴 때도 기록을 남긴다
  $('mrgNew').addEventListener('click', () => { if (!over) record(); reset(); });
  reset();
})();
