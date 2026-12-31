// 주사위 게임 (시험판). 주사위 1개 또는 2개를 굴린다.
(function () {
  // 3x3 칸(1~9) 중 눈이 찍히는 자리
  const PIPS = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const table = document.getElementById('diceTable');
  const result = document.getElementById('diceResult');
  const rollButton = document.getElementById('diceRoll');
  const picks = [...document.querySelectorAll('.dice .pick button')];
  let count = 1, rolling = false;

  const random = () => 1 + Math.floor(Math.random() * 6);

  function show(values) {
    table.replaceChildren(...values.map(v => {
      const die = document.createElement('div');
      die.className = v === 1 ? 'die one' : 'die';
      die.setAttribute('role', 'img');
      die.setAttribute('aria-label', `주사위 ${v}`);
      for (const cell of PIPS[v]) {
        const pip = document.createElement('i');
        pip.style.gridArea = `${Math.ceil(cell / 3)} / ${(cell - 1) % 3 + 1}`;
        die.append(pip);
      }
      return die;
    }));
  }

  function roll() {
    if (rolling) return;
    rolling = true;
    rollButton.disabled = true;
    picks.forEach(b => { b.disabled = true; });
    result.textContent = '';
    table.classList.add('rolling');
    let turns = 10;
    const timer = setInterval(() => {
      const values = Array.from({ length: count }, random);
      show(values);
      if (--turns > 0) return;
      clearInterval(timer);
      table.classList.remove('rolling');
      const sum = values.reduce((a, b) => a + b, 0);
      result.textContent = count === 1 ? `${sum}` : `${values.join(' + ')} = ${sum}${values[0] === values[1] ? ' · 더블!' : ''}`;
      window.addGameLog?.(count === 1 ? `주사위 1개 · ${sum}` : `주사위 2개 · ${result.textContent}`);
      rolling = false;
      rollButton.disabled = false;
      picks.forEach(b => { b.disabled = false; });
    }, 80);
  }

  picks.forEach(button => button.addEventListener('click', () => {
    count = Number(button.dataset.count);
    picks.forEach(b => b.setAttribute('aria-pressed', b === button));
    result.textContent = '';
    show(count === 1 ? [6] : [6, 6]);
  }));
  rollButton.addEventListener('click', roll);
  show([6]);
})();
