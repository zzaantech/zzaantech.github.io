(async () => {
  const $ = id => document.getElementById(id);
  let data;
  try {
    const res = await fetch('/data/rounds.json');
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch (e) {
    $('dataNote').textContent = '당첨번호 데이터를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.';
    return;
  }
  const all = [...data.rounds].sort((a, b) => b.round - a.round);
  const first = all[all.length - 1].round, latest = all[0].round;
  $('dataNote').textContent = `수록 범위 ${first}~${latest}회 (${all.length}회) · 갱신일 ${data.updatedAt} · 출처 동행복권`;

  const ball = n => `<span class="ball b${Math.min(5, Math.ceil(n / 10))}">${n}</span>`;

  // 최근 10회는 누르면 상세(특이사항, 1등 자동·수동)를 보여 준다
  const recent = new Set(all.slice(0, 10).map(r => r.round));
  let types = {};
  try { const t = await fetch('/data/win_types.json'); if (t.ok) types = await t.json(); } catch (e) {}
  const notes = r => {
    const n = r.numbers, out = [];
    out.push(r.winners1 ? `1등 ${r.winners1}명, 1인당 ${r.prize1.toLocaleString()}원` : '1등 당첨자 없음');
    const t = types[r.round];
    if (t) out.push(`1등 구매 방식: 자동 ${t[0]} · 수동 ${t[1]} · 반자동 ${t[2]}`);
    const runs = [];
    n.forEach((v, i) => { if (i && v === n[i - 1] + 1) runs[runs.length - 1].push(v); else runs.push([v]); });
    const seq = runs.filter(a => a.length > 1).map(a => a.join('·'));
    out.push(seq.length ? `연속번호 ${seq.join(', ')}` : '연속번호 없음');
    const prev = all.find(x => x.round === r.round - 1);
    if (prev) { const same = n.filter(v => prev.numbers.includes(v)); out.push(same.length ? `직전 회차와 겹친 번호 ${same.join(', ')}` : '직전 회차와 겹친 번호 없음'); }
    const none = ['1~10', '11~20', '21~30', '31~40', '41~45'].filter((_, i) => !n.some(v => Math.ceil(v / 10) === i + 1));
    if (none.length) out.push(`나오지 않은 번호대 ${none.join(', ')}`);
    return out;
  };
  const toggle = tr => {
    const next = tr.nextElementSibling, open = next && next.classList.contains('detail');
    tr.setAttribute('aria-expanded', !open);
    if (open) { next.remove(); return; }
    const r = all.find(x => x.round === +tr.dataset.round);
    tr.insertAdjacentHTML('afterend', `<tr class="detail"><td colspan="8"><div><b>${r.round}회 특이사항</b><ul>${notes(r).map(x => `<li>${x}</li>`).join('')}</ul><a href="/rounds/${r.round}/">회차 페이지 보기</a></div></td></tr>`);
  };
  $('rows').addEventListener('click', e => { const tr = e.target.closest('tr[data-round]'); if (tr) toggle(tr); });
  $('rows').addEventListener('keydown', e => { const tr = e.target.closest('tr[data-round]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(tr); } });

  // 조회
  let limit = 50;
  const renderRows = () => {
    const q = $('q').value.trim();
    const list = q ? all.filter(r => String(r.round).includes(q)) : all;
    $('more').hidden = list.length <= limit;
    $('rows').innerHTML = list.slice(0, limit).map(r => {
      const sum = r.numbers.reduce((a, b) => a + b, 0), odd = r.numbers.filter(n => n % 2).length;
      const tap = recent.has(r.round);
      return `<tr${tap ? ` class="tap" data-round="${r.round}" tabindex="0" aria-expanded="false"` : ''}><td>${r.round}${tap ? '<i>▾</i>' : ''}</td><td>${r.date}</td><td>${r.numbers.map(ball).join('')}</td><td>${r.bonus ? ball(r.bonus) : '—'}</td><td>${sum}</td><td>${odd}:${6 - odd}</td><td>${r.winners1}명</td><td>${r.winners1 ? r.prize1.toLocaleString() + '원' : '당첨자 없음'}</td></tr>`;
    }).join('') || '<tr><td colspan="8">해당 회차가 없습니다.</td></tr>';
  };
  $('q').addEventListener('input', () => { limit = 50; renderRows(); });
  $('more').addEventListener('click', () => { limit += 100; renderRows(); });

  // 통계
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('lotto-period')); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('lotto-period', JSON.stringify(v)); } catch (e) {} }
  };
  const renderStats = () => {
    const sel = $('period').value;
    $('customBox').hidden = sel !== 'custom';
    const want = sel === 'all' ? all.length : sel === 'custom' ? Math.floor(+$('custom').value) || 52 : +sel;
    const size = Math.min(all.length, Math.max(1, want));
    store.set({ sel, custom: $('custom').value });
    const rows = all.slice(0, size);
    $('periodNote').textContent = `${rows[size - 1].round}~${latest}회, ${size}회 기준 (보너스 번호 제외)` +
      (want !== size ? ` · 수록된 회차에 맞춰 ${size}회로 계산했습니다.` : '');

    const count = Array(46).fill(0), gap = Array(46).fill(null);
    rows.forEach(r => r.numbers.forEach(n => count[n]++));
    all.forEach((r, i) => r.numbers.forEach(n => { if (gap[n] === null) gap[n] = i; }));
    const nums = Array.from({ length: 45 }, (_, i) => i + 1);
    const max = Math.max(1, ...nums.map(n => count[n])), min = Math.min(...nums.map(n => count[n]));

    const W = 900, H = 200, bw = W / 45, y = v => H - v / max * (H - 22);
    const color = ['#e08f00', '#0063cc', '#d8314f', '#6e7382', '#2c9e44'];
    $('bars').innerHTML = `<svg viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="번호별 출현 횟수">` + nums.map(n => {
      const x = (n - 1) * bw, v = count[n], edge = v === max || v === min;
      return `<rect x="${x + 3}" y="${y(v)}" width="${bw - 6}" height="${H - y(v)}" fill="${color[Math.min(4, Math.ceil(n / 10) - 1)]}" opacity="${edge ? 1 : .6}"><title>${n}번 ${v}회</title></rect>` +
        `<text x="${x + bw / 2}" y="${y(v) - 4}" font-size="10" text-anchor="middle" style="fill:var(${edge ? '--text' : '--muted'})">${v}</text>` +
        `<text x="${x + bw / 2}" y="${H + 14}" font-size="10" text-anchor="middle" fill="#6b7280">${n}</text>`;
    }).join('') + `<line x1="0" x2="${W}" y1="${y(size * 6 / 45)}" y2="${y(size * 6 / 45)}" stroke="#9ca3af" stroke-dasharray="5 4" opacity=".6"/></svg>`;

    // 최근 10회 합계 꺾은선 (보너스 제외). 점선은 이 10회의 평균
    const last = all.slice(0, 10).reverse(), sums = last.map(r => r.numbers.reduce((a, b) => a + b, 0));
    const avg = sums.reduce((a, b) => a + b, 0) / sums.length, lo = Math.min(...sums), span = Math.max(1, Math.max(...sums) - lo);
    const sx = i => 22 + i * (376 / Math.max(1, sums.length - 1)), sy = v => 24 + (1 - (v - lo) / span) * 110;
    $('sumLine').innerHTML = `<svg viewBox="0 0 420 180" style="display:block;width:100%;height:auto" role="img" aria-label="최근 ${sums.length}회 번호 합계">` +
      `<line x1="10" x2="410" y1="${sy(avg)}" y2="${sy(avg)}" stroke="#9ca3af" stroke-dasharray="5 4"/>` +
      `<text x="10" y="${sy(avg) + 14}" font-size="11" style="fill:var(--muted)">평균 ${avg.toFixed(1)}</text>` +
      `<polyline fill="none" stroke="#2f7fd6" stroke-width="2.5" points="${sums.map((v, i) => sx(i) + ',' + sy(v)).join(' ')}"/>` +
      sums.map((v, i) => `<circle cx="${sx(i)}" cy="${sy(v)}" r="3.5" fill="#2f7fd6"><title>${last[i].round}회 합계 ${v}</title></circle>` +
        `<text x="${sx(i)}" y="${sy(v) - 8}" font-size="11" text-anchor="middle" style="fill:${i === sums.length - 1 ? '#d9534f' : 'var(--text)'}">${v}</text>` +
        `<text x="${sx(i)}" y="170" font-size="11" text-anchor="middle" style="fill:var(--muted)">${last[i].round}</text>`).join('') + '</svg>';

    const box = (title, list, label) => `<div class="card"><h2>${title}</h2><ul>${list.map(n => `<li>${ball(n)}${label(n)}</li>`).join('')}</ul></div>`;
    const top = f => [...nums].sort((a, b) => f(b) - f(a) || a - b).slice(0, 6);
    const zones = [[1, 10], [11, 20], [21, 30], [31, 40], [41, 45]];
    $('tops').innerHTML =
      box('많이 나온 번호 6', top(n => count[n]), n => `${count[n]}회`) +
      box('적게 나온 번호 6', top(n => -count[n]), n => `${count[n]}회`) +
      box('오래 안 나온 번호 6', top(n => gap[n] ?? all.length), n => gap[n] === null ? `${all.length}회 이상` : `${gap[n]}회째`) +
      box('구간별 최다', zones.map(([a, b]) => top(n => n >= a && n <= b ? count[n] : -1)[0]), n => `${count[n]}회`) +
      '<p class="muted">횟수가 같으면 작은 번호를 먼저 보여 줍니다. 오래 안 나온 번호는 수록된 전체 회차 기준입니다.</p>';
  };
  const saved = store.get();
  $('period').value = saved?.sel || '52';
  $('custom').value = saved?.custom || '';
  $('period').addEventListener('change', renderStats);
  $('custom').addEventListener('input', renderStats);

  // 탭
  const tabs = [...document.querySelectorAll('[data-tab]')];
  const show = id => tabs.forEach(b => {
    const on = b.dataset.tab === id;
    b.setAttribute('aria-selected', on);
    $(b.dataset.tab).hidden = !on;
  });
  tabs.forEach(b => b.addEventListener('click', () => { history.replaceState(null, '', '#' + b.dataset.tab); show(b.dataset.tab); }));
  const fromHash = () => show(location.hash === '#stats' ? 'stats' : 'lookup');
  addEventListener('hashchange', fromHash);
  renderRows(); renderStats(); fromHash();
})();
