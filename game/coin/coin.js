// ZZ 동전 받기 (시험판). 돼지를 좌우로 움직여 동전을 받고 폭탄은 피한다. 점수는 이 기기에만 저장한다.
(function () {
  const canvas = document.getElementById('coinCanvas');
  const ctx = canvas.getContext('2d');
  const panel = document.getElementById('coinPanel');
  const message = document.getElementById('coinMessage');
  const startButton = document.getElementById('coinStart');
  const pauseButton = document.getElementById('coinPause');
  const hud = {
    score: document.getElementById('coinScore'),
    lives: document.getElementById('coinLives'),
    best: document.getElementById('coinBest'),
    time: document.getElementById('coinTime'),
    timeBox: document.getElementById('coinTimeBox'),
  };
  const LIMIT = 60; // 한 판 시간(초). 멈춘 동안에는 흐르지 않는다
  const image = src => Object.assign(new Image(), { src });
  const bg = image('/game/coin/forest.jpg');
  const pig = image('/game/coin/pig.png');
  const coin = image('/assets/coin-192.png');
  // size: 그림 크기, points: 점수, chance: 나올 비율
  const KINDS = [
    // 비싼 동전일수록 드물게. tint 는 동전 색(없으면 원래 금색)
    { kind: 'coin', size: 20, points: 10, chance: 0.45, tint: '#b5652b' },  // 동
    { kind: 'coin', size: 20, points: 30, chance: 0.20, tint: '#9aa4ad' },  // 은
    { kind: 'coin', size: 20, points: 50, chance: 0.11 },                   // 금
    { kind: 'coin', size: 20, points: 100, chance: 0.04, tint: '#1e9bff' }, // 파랑
    { kind: 'bomb', size: 22, points: 0, chance: 0.20 },
  ];
  // 색 동전은 원래 그림에 색만 입혀 만들어 둔다
  const faces = {};
  function face(tint) {
    if (!tint) return coin;
    if (faces[tint]) return faces[tint];
    if (!coin.complete || !coin.naturalWidth) return coin;
    const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
    const g = c.getContext('2d');
    g.drawImage(coin, 0, 0, 96, 96);
    g.globalCompositeOperation = 'color';
    g.fillStyle = tint;
    g.fillRect(0, 0, 96, 96);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(coin, 0, 0, 96, 96);
    return (faces[tint] = c);
  }
  let pops = []; // 받은 자리에서 떠오르는 점수
  const BEST = 'coin-best';
  let best = 0;
  try { best = Number(localStorage.getItem(BEST)) || 0; } catch {}

  let W = 0, H = 0, x = 0.5, items = [], score = 0, lives = 3, time = 0, nextDrop = 0, last = 0;
  let state = 'ready', flash = 0, frameId = 0;

  function resize() {
    const bottom = document.querySelector('.bot')?.offsetHeight || 0;
    W = canvas.clientWidth;
    // 남는 높이보다 조금 작게, 너무 크지 않게
    H = Math.max(250, Math.min(400, innerHeight - (canvas.getBoundingClientRect().top + scrollY) - bottom - 40));
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.style.height = `${H}px`;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  const PIG_W = 49, PIG_H = 69;
  const WALK = 260;            // 돼지가 걷는 속도(1초에 가는 픽셀)
  let target = 0.5;            // 돼지가 걸어가는 곳(화면 너비의 비율)
  const clampX = v => W ? Math.max(PIG_W / 2 / W, Math.min(1 - PIG_W / 2 / W, v)) : v;
  const pigLeft = () => Math.max(0, Math.min(W - PIG_W, x * W - PIG_W / 2));

  // 폭탄은 글자(이모지) 대신 직접 그린다. 이모지는 직전에 칠한 색의 투명도를 따라가 안 보일 수 있다.
  function drawBomb(cx, cy, r) {
    const circle = (px, py, radius, color) => {
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };
    circle(cx, cy, r + 2, '#ff3b30');            // 빨간 테두리: 숲 배경에서도 눈에 띄게
    circle(cx, cy, r, '#ffffff');
    circle(cx, cy + 1, r * 0.76, '#16181d');     // 몸통
    circle(cx - r * 0.28, cy - r * 0.12, r * 0.18, '#8b93a1');
    ctx.beginPath();                             // 심지
    ctx.moveTo(cx + r * 0.3, cy - r * 0.45);
    ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 1.15, cx + r * 0.95, cy - r * 0.95);
    ctx.strokeStyle = '#6b4a1f';
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(cx + r * 0.95, cy - r * 0.95, 3.5, '#ff8a00');
    circle(cx + r * 0.95, cy - r * 0.95, 1.8, '#ffe45c');
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (bg.complete && bg.naturalWidth) {
      const scale = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
      const w = bg.naturalWidth * scale, h = bg.naturalHeight * scale;
      ctx.drawImage(bg, (W - w) / 2, H - h, w, h);
    }
    for (const it of items) {
      if (it.kind === 'bomb') {
        drawBomb(it.x, it.y, it.size / 2);
      } else if (coin.complete) {
        ctx.drawImage(face(it.tint), it.x - it.size / 2, it.y - it.size / 2, it.size, it.size);
      }
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    for (const p of pops) {
      ctx.globalAlpha = Math.min(1, p.life * 2.5);
      ctx.font = `bold ${p.big ? 24 : 18}px sans-serif`;
      ctx.strokeStyle = '#3b2a10';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    if (pig.complete && pig.naturalWidth) ctx.drawImage(pig, pigLeft(), H - PIG_H - 8, PIG_W, PIG_H);
    if (flash > 0) {
      ctx.fillStyle = `rgba(220,40,40,${flash})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function showHud() {
    hud.score.textContent = score.toLocaleString('ko-KR');
    hud.lives.textContent = '❤️'.repeat(lives) || '0';
    hud.best.textContent = best.toLocaleString('ko-KR');
    showTime();
  }

  function showTime() {
    const remain = Math.max(0, Math.ceil(LIMIT - time));
    hud.time.textContent = remain;
    hud.timeBox.classList.toggle('low', remain <= 10);
  }

  function drop() {
    let r = Math.random();
    const type = KINDS.find(k => (r -= k.chance) < 0) || KINDS[0];
    items.push({ ...type, x: type.size / 2 + Math.random() * (W - type.size), y: -type.size });
  }

  function update(dt) {
    time += dt;
    const step = WALK * dt / W;
    x += Math.max(-step, Math.min(step, clampX(target) - x));
    flash = Math.max(0, flash - dt);
    pops = pops.filter(p => (p.life -= dt) > 0);
    for (const p of pops) p.y -= 50 * dt;
    const speed = Math.min(430, 170 + time * 4);          // 갈수록 빨라진다
    nextDrop -= dt;
    if (nextDrop <= 0) {
      drop();
      nextDrop = Math.max(0.35, 0.85 - time * 0.008);
    }
    const left = pigLeft(), top = H - PIG_H - 8;
    items = items.filter(it => {
      it.y += speed * dt;
      // 그림 가장자리가 스치는 것은 봐준다
      const hit = it.x > left + 5 && it.x < left + PIG_W - 5 && it.y > top + 5 && it.y < top + PIG_H - 13;
      if (!hit) return it.y < H + it.size;
      if (it.kind === 'bomb') {
        lives -= 1;
        flash = 0.45;
        navigator.vibrate?.(120);
      } else {
        score += it.points;
        pops.push({ text: `+${it.points}`, x: Math.max(24, Math.min(W - 24, it.x)), y: top - 4, life: 0.8,
          big: it.points >= 50, color: it.points >= 100 ? '#8fd3ff' : '#fff2a8' });
      }
      showHud();
      return false;
    });
    showTime();
    if (lives <= 0 || time >= LIMIT) end();
  }

  function loop(now) {
    if (state !== 'playing') return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    if (state === 'playing') frameId = requestAnimationFrame(loop);
  }

  function run() {
    state = 'playing';
    target = x;
    panel.hidden = true;
    pauseButton.disabled = false;
    last = performance.now();
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(loop);
  }

  function start() {
    if (state !== 'paused') {
      items = []; pops = []; score = 0; lives = 3; time = 0; nextDrop = 0.3; flash = 0; x = 0.5;
      showHud();
    }
    run();
  }

  function stop(next, text, label) {
    state = next;
    cancelAnimationFrame(frameId);
    message.textContent = text;
    startButton.textContent = label;
    panel.hidden = false;
    pauseButton.disabled = true;
    draw();
  }

  function end() {
    const record = score > best;
    if (record) {
      best = score;
      try { localStorage.setItem(BEST, String(best)); } catch {}
    }
    flash = 0;
    showHud();
    window.addGameLog?.(`${score.toLocaleString('ko-KR')}점 · ${Math.round(time)}초 · ${lives > 0 ? '시간 끝' : '폭탄 3번'}`);
    stop('over', `${record ? '최고 기록! ' : lives > 0 ? '시간 끝. ' : '게임 끝. '}${score.toLocaleString('ko-KR')}점 · ${Math.round(time)}초`, '다시 하기');
  }

  const pause = () => { if (state === 'playing') stop('paused', '잠깐 멈췄어요', '이어서 하기'); };
  startButton.addEventListener('click', start);
  pauseButton.addEventListener('click', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // 누르고 있거나 끄는 동안 그쪽으로 걸어가고, 손을 떼면 선다
  const aim = e => {
    const rect = canvas.getBoundingClientRect();
    target = (e.clientX - rect.left) / rect.width;
  };
  const halt = () => { target = x; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); aim(e); });
  canvas.addEventListener('pointermove', e => { if (canvas.hasPointerCapture(e.pointerId)) aim(e); });
  canvas.addEventListener('pointerup', halt);
  canvas.addEventListener('pointercancel', halt);
  const arrows = { ArrowLeft: 0, ArrowRight: 1 };
  addEventListener('keydown', e => {
    if (e.key in arrows) { e.preventDefault(); target = arrows[e.key]; }
  });
  addEventListener('keyup', e => { if (e.key in arrows) halt(); });
  addEventListener('resize', resize);
  addEventListener('load', resize);   // 머리말 높이가 자리 잡은 뒤 다시 잰다
  new ResizeObserver(() => { if (canvas.clientWidth !== W) resize(); }).observe(canvas);
  bg.onload = pig.onload = draw;
  showHud();
  resize();
})();
