// 번호 기억하기: 잠깐 보여 준 로또볼을 순서대로 누른다. 6개에서 시작해 단계마다 1개씩 늘어난다.
(function () {
  const $ = id => document.getElementById(id);
  const BEST = 'memory-best';
  const FIRST = 6, LAST = 12;   // 처음 개수, 마지막 개수
  let level = 1, answer = [], picked = 0, timer = 0, best = 0;
  try { best = Number(localStorage.getItem(BEST)) || 0; } catch {}

  const color = n => `b${Math.min(5, Math.ceil(n / 10))}`;
  const ball = (text, cls) => Object.assign(document.createElement('span'), { className: `ball ${cls}`, textContent: text });
  const count = () => FIRST + level - 1;

  const pad = $('memPad');
  for (let n = 1; n <= 45; n++) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: color(n), textContent: n });
    b.addEventListener('click', () => pick(n, b));
    pad.append(b);
  }

  const slots = () => $('memShown').replaceChildren(...answer.map((n, i) => i < picked ? ball(n, color(n)) : ball('?', 'empty')));

  function show() {
    const pool = Array.from({ length: 45 }, (_, i) => i + 1);
    answer = Array.from({ length: count() }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    picked = 0;
    $('memLevel').textContent = level;
    $('memStart').hidden = true;
    pad.hidden = true;
    $('memShown').replaceChildren(...answer.map(n => ball(n, color(n))));
    $('memMsg').textContent = `${answer.length}개를 순서대로 외우세요.`;
    clearTimeout(timer);
    timer = setTimeout(() => {
      slots();
      pad.hidden = false;
      for (const b of pad.children) b.disabled = false;
      $('memMsg').textContent = '본 순서대로 누르세요.';
    }, answer.length * 900);
  }

  function pick(n, button) {
    if (pad.hidden) return;   // 판이 끝난 뒤의 누름은 무시
    if (n !== answer[picked]) return end(false, n);
    button.disabled = true;
    picked += 1;
    slots();
    if (picked < answer.length) return;
    if (level > best) {
      best = level;
      $('memBest').textContent = best;
      try { localStorage.setItem(BEST, String(best)); } catch {}
    }
    if (count() >= LAST) return end(true);
    level += 1;
    finish('맞았어요! 다음 단계로 가요.', '다음 단계');
  }

  function finish(text, label) {
    pad.hidden = true;
    $('memMsg').textContent = text;
    $('memStart').textContent = label;
    $('memStart').hidden = false;
  }

  function end(clear, wrong) {
    const passed = clear ? level : level - 1;
    $('memShown').replaceChildren(...answer.map(n => ball(n, color(n))));
    window.addGameLog?.(`${passed}단계 통과 · ${clear ? `${LAST}개 모두 성공` : `${answer.length}개에서 ${picked}개 맞힘`}`);
    level = 1;
    finish(clear ? '끝까지 다 맞혔어요!' : `${wrong}번은 순서가 아니에요. 정답은 ${answer[picked]}번이었어요.`, '다시 하기');
  }

  $('memBest').textContent = best;
  $('memStart').addEventListener('click', show);
})();
