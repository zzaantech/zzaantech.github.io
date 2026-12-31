// 타이밍 멈추기: 10.00초에 맞춰 멈춘다. 3초 뒤에는 시간을 가린다.
(function () {
  const $ = id => document.getElementById(id);
  const BEST = 'stop-best';
  const GOAL = 10, HIDE = 3;
  let start = null, frame = 0, best = null;
  try { const saved = localStorage.getItem(BEST); if (saved !== null) best = Number(saved); } catch {}
  const showBest = () => { $('stpBest').textContent = best === null ? '-' : `${best.toFixed(2)}초`; };

  function tick() {
    const t = (performance.now() - start) / 1000;
    $('stpWatch').textContent = t < HIDE ? t.toFixed(2) : '??.??';
    frame = requestAnimationFrame(tick);
  }

  $('stpButton').addEventListener('click', () => {
    if (start === null) {
      start = performance.now();
      $('stpMsg').textContent = '10초가 되면 멈추세요.';
      $('stpButton').textContent = '멈춤';
      tick();
      return;
    }
    const time = Math.round((performance.now() - start) / 10) / 100;
    const gap = Math.round(Math.abs(time - GOAL) * 100) / 100;
    cancelAnimationFrame(frame);
    start = null;
    const record = best === null || gap < best;
    if (record) {
      best = gap;
      try { localStorage.setItem(BEST, String(best)); } catch {}
    }
    showBest();
    $('stpWatch').textContent = time.toFixed(2);
    $('stpMsg').textContent = gap === 0 ? '정확히 10.00초! 대단해요.' : `${gap.toFixed(2)}초 ${time < GOAL ? '빨랐어요' : '늦었어요'}.${record ? ' 가장 가까운 기록이에요!' : ''}`;
    $('stpButton').textContent = '다시 하기';
    window.addGameLog?.(`${time.toFixed(2)}초 · ${gap.toFixed(2)}초 차이`);
  });
  showBest();
})();
