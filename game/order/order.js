// 1~45 순서 터치: 섞여 있는 공을 1부터 순서대로 누른 시간을 잰다.
(function () {
  const $ = id => document.getElementById(id);
  const BEST = 'order-best';
  let next = 1, start = 0, frame = 0, best = 0;
  try { best = Number(localStorage.getItem(BEST)) || 0; } catch {}
  const showBest = () => { $('ordBest').textContent = best ? `${best.toFixed(1)}초` : '-'; };
  const seconds = () => (performance.now() - start) / 1000;

  function tick() {
    $('ordTime').textContent = seconds().toFixed(1);
    frame = requestAnimationFrame(tick);
  }

  function deal() {
    const numbers = Array.from({ length: 45 }, (_, i) => i + 1);
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    $('ordPad').replaceChildren(...numbers.map(n => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: `b${Math.min(5, Math.ceil(n / 10))}`, textContent: n });
      b.addEventListener('click', () => pick(n, b));
      return b;
    }));
  }

  function pick(n, button) {
    if (n !== next) {
      button.classList.remove('wrong');
      void button.offsetWidth;
      button.classList.add('wrong');
      return;
    }
    button.classList.add('done');
    next += 1;
    $('ordNext').textContent = Math.min(next, 45);
    if (next <= 45) return;
    cancelAnimationFrame(frame);
    const time = Math.round(seconds() * 10) / 10;
    const record = !best || time < best;
    if (record) {
      best = time;
      try { localStorage.setItem(BEST, String(best)); } catch {}
    }
    showBest();
    $('ordTime').textContent = time.toFixed(1);
    $('ordMsg').textContent = `${record ? '최고 기록! ' : ''}${time.toFixed(1)}초에 끝냈어요.`;
    $('ordStart').textContent = '다시 하기';
    $('ordStart').hidden = false;
    window.addGameLog?.(`${time.toFixed(1)}초${record ? ' · 최고 기록' : ''}`);
  }

  $('ordStart').addEventListener('click', () => {
    next = 1;
    $('ordNext').textContent = 1;
    $('ordMsg').textContent = '';
    $('ordStart').hidden = true;
    deal();
    start = performance.now();
    cancelAnimationFrame(frame);
    tick();
  });
  showBest();
})();
