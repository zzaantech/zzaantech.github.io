// 게임 결과 기록. 이 기기에만 저장하고 최근 30개만 남긴다.
(function () {
  const box = document.getElementById('gameLog');
  const key = box.dataset.key;
  const list = box.querySelector('ol');
  const empty = box.querySelector('p');
  const clear = box.querySelector('button');
  let rows = [];
  try { rows = JSON.parse(localStorage.getItem(key)) || []; } catch {}

  const two = n => String(n).padStart(2, '0');
  const when = ms => {
    const d = new Date(ms);
    return `${d.getMonth() + 1}/${d.getDate()} ${two(d.getHours())}:${two(d.getMinutes())}`;
  };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(rows)); } catch {} };

  function paint() {
    list.replaceChildren(...rows.map(row => {
      const li = document.createElement('li');
      // 첫 줄은 회차와 시각, 그 아래는 항목마다 한 줄
      li.append(Object.assign(document.createElement('b'), { textContent: `${row.n}회 · ${when(row.t)}` }));
      let parts = row.text.split(' · ');
      // 로또·연금복권은 첫 줄에 번호까지, 그 아래는 횟수·구입비·등수를 한 줄씩
      if (key === 'sim-log' || key === 'pension-log') {
        li.className = 'lines';
        parts = parts.flatMap(p => /^(\d등|보너스) /.test(p) ? p.split(', ') : p);
      }
      for (const text of parts) {
        li.append(Object.assign(document.createElement('span'), { textContent: text }));
      }
      return li;
    }));
    empty.hidden = rows.length > 0;
    clear.hidden = rows.length === 0;
  }

  window.addGameLog = text => {
    rows.unshift({ n: (rows[0]?.n || 0) + 1, t: Date.now(), text });
    rows = rows.slice(0, 30);
    save();
    paint();
  };
  clear.addEventListener('click', () => {
    if (!confirm('기록을 모두 지울까요?')) return;
    rows = [];
    save();
    paint();
  });
  paint();
})();
