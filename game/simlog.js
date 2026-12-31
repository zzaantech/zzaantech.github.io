// 로또 확률 게임·연금복권 게임의 결과를 기록에 옮긴다. 원래 게임 코드는 건드리지 않고 결과 칸이 바뀌는 것만 본다.
(function () {
  const lotto = document.getElementById('simOut');
  const out = lotto || document.getElementById('penOut');
  if (!out || !window.addGameLog) return;
  new MutationObserver(() => {
    const note = out.querySelector('p.muted');
    if (!note || note.textContent === '추첨 중…') return; // 끝났거나 멈췄을 때만
    const [count, cost, prize] = [...out.querySelectorAll('p > b')].map(b => b.textContent);
    const hits = [...out.querySelectorAll('tbody tr')]
      .map(tr => [tr.cells[0].textContent, tr.cells[1].textContent])
      .filter(([, n]) => n !== '0번')
      .map(([rank, n]) => `${rank} ${n}`);
    const mine = lotto
      ? document.getElementById('nums').value.trim().split(/[\s,]+/).join(', ')
      : document.querySelector('#penMine b')?.textContent;
    const parts = [mine, `${count} 추첨`, `구입비 ${cost}`, hits.join(', ') || '당첨 없음'];
    if (!lotto && prize) parts.push(`당첨금 ${prize}`);
    window.addGameLog(parts.join(' · '));
  }).observe(out, { childList: true });
})();