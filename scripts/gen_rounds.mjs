// data/rounds.json 으로 최근 100회의 회차별 페이지, 목록, 사이트맵을 만든다. 실행: node scripts/gen_rounds.mjs
import fs from 'node:fs';
import '../assets/tax.js';
const root = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const put = (p, t) => { const u = new URL(p, root); fs.mkdirSync(new URL('./', u), { recursive: true }); fs.writeFileSync(u, t); };
const BASE = 'https://zzaantech.github.io';
const COUNT = 100;
const template = read('scripts/round_template.html');
const { rounds } = JSON.parse(read('data/rounds.json'));
let types = {};
try { types = JSON.parse(read('data/win_types.json')); } catch {}
const won = v => v.toLocaleString('ko-KR') + '원';
const ball = n => `<span class="ball b${Math.min(5, Math.ceil(n / 10))}">${n}</span>`;
const list = rounds.slice(-COUNT);
globalThis.window = globalThis;
await import('../assets/core.js');
const recent = rounds.slice(-52); // 목록 화면은 최근 52회만
const first = list[0].round, last = list.at(-1).round;
const fill = (id, title, desc, body) => template.replaceAll('{{ID}}', id).replaceAll('{{TITLE}}', title).replaceAll('{{DESC}}', desc).replace('{{BODY}}', () => body);

for (const r of list) {
  const prev = rounds[r.round - 2], n = r.numbers;
  const sum = n.reduce((a, b) => a + b, 0), odd = n.filter(x => x % 2).length;
  const pairs = n.filter((x, i) => n[i + 1] === x + 1).map(x => `${x}·${x + 1}`);
  const same = prev ? n.filter(x => prev.numbers.includes(x)) : [];
  const rows = (r.ranks || []).map(([c, a], i) => `<tr><td>${i + 1}등</td><td>${c.toLocaleString('ko-KR')}명</td><td>${c ? won(a) : '—'}</td></tr>`).join('');
  const t = types[r.round];
  const net = r.winners1 ? globalThis.Tax.lotto(r.prize1) : null;
  const body = `<h1>${r.round}회 로또 당첨번호</h1>
<p class="muted">${r.date} 추첨 · 출처 동행복권</p>
<div class="card"><div class="balls">${n.map(ball).join('')}<span class="plus">+</span>${ball(r.bonus)}</div>
<p class="muted" style="margin:12px 0 0">당첨번호 ${n.join(', ')} · 보너스 ${r.bonus}</p></div>
${rows ? `<div class="card"><h2>등수별 당첨 인원과 금액</h2><div class="scroll"><table><thead><tr><th>등수</th><th>인원</th><th>1인당 당첨금</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : ''}
<div class="card"><h2>${r.round}회 살펴보기</h2><ul>
<li>${net ? `1등 ${r.winners1}명, 1인당 ${won(r.prize1)}. 세금을 빼면 약 ${won(net.net)}` : '1등 당첨자가 없어요'}</li>
${t ? `<li>1등 구매 방식: 자동 ${t[0]} · 수동 ${t[1]} · 반자동 ${t[2]}</li>` : ''}
<li>번호 합계 ${sum}, 홀짝 ${odd}:${6 - odd}</li>
<li>${pairs.length ? `연속번호 ${pairs.join(', ')}` : '연속번호 없음'}</li>
<li>${same.length ? `직전 회차와 겹친 번호 ${same.join(', ')}` : '직전 회차와 겹친 번호 없음'}</li>
</ul></div>
<div class="row">${r.round > first ? `<a class="btn sec" href="/rounds/${r.round - 1}/">← ${r.round - 1}회</a>` : ''}${r.round < last ? `<a class="btn sec" href="/rounds/${r.round + 1}/">${r.round + 1}회 →</a>` : ''}</div>
<a class="btn" href="/rounds/">회차 목록</a>
<p class="notice">지난 결과는 다음 추첨에 영향을 주지 않아요. 공식 결과는 동행복권에서 확인해 주세요. 19세 미만은 복권을 살 수 없어요. 도박 문제 상담은 1336이에요.</p>`;
  put(`rounds/${r.round}/index.html`, fill(`${r.round}/`, `${r.round}회 로또 당첨번호 (${r.date})`, `${r.round}회 로또 당첨번호 ${n.join(', ')} + 보너스 ${r.bonus}. 등수별 당첨금과 1등 실수령액.`, body));
}
const index = `<h1>회차별 당첨번호</h1>
<p class="lead">최근 ${recent.length}회 (${recent[0].round}~${last}회). 이전 회차는 <a href="/tools/lotto/">당첨번호 조회</a>에서 볼 수 있어요.</p>
<div class="card"><h2>회차별 당첨번호 합계 (${recent[0].round}~${last}회)</h2>${globalThis.LC.sumChart(recent)}</div>
<div class="card">${[...recent].reverse().map(r => `<p><a href="/rounds/${r.round}/">${r.round}회</a> <span class="muted">${r.date}</span><br>${r.numbers.map(ball).join('')}+ ${ball(r.bonus)}</p>`).join('')}</div>`;
put('rounds/index.html', fill('', '로또 회차별 당첨번호', `${recent[0].round}~${last}회 로또 당첨번호와 회차별 당첨금.`, index));
put('sitemap-rounds.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...list.map(r => r.round + '/')].map(p => `<url><loc>${BASE}/rounds/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`회차 페이지 ${list.length}개 (${first}~${last})`);
