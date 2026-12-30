// 동행복권 공식 결과를 받아 data/rounds.json 을 갱신한다. 실행: node scripts/update_rounds.mjs
// 검사에 하나라도 걸리거나 새 회차가 아직 없으면 파일을 바꾸지 않고 종료한다(다음 예약 때 다시 시도).
import fs from 'node:fs';
const URL_ALL = 'https://www.dhlottery.co.kr/lt645/selectPstLt645Info.do?srchLtEpsd=all';
const file = new URL('../data/rounds.json', import.meta.url);
const now = JSON.parse(fs.readFileSync(file, 'utf8'));
const have = now.rounds.at(-1).round;

let list;
try {
  const res = await fetch(URL_ALL, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'application/json' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  list = JSON.parse(await res.text()).data.list.sort((a, b) => a.ltEpsd - b.ltEpsd);
} catch (e) {
  console.log('받기 실패, 변경 없음:', e.message);
  process.exit(0);
}

const rounds = list.map(x => ({
  round: x.ltEpsd,
  date: x.ltRflYmd.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'),
  numbers: [1, 2, 3, 4, 5, 6].map(i => x[`tm${i}WnNo`]).sort((a, b) => a - b),
  bonus: x.bnsWnNo,
  winners1: x.rnk1WnNope,
  prize1: x.rnk1WnAmt,
  ranks: [1, 2, 3, 4, 5].map(i => [x[`rnk${i}WnNope`], x[`rnk${i}WnAmt`]]),
}));

const errors = [];
rounds.forEach((r, i) => {
  const all = [...r.numbers, r.bonus];
  if (r.round !== i + 1) errors.push(`${r.round}: 회차 누락/중복`);
  if (new Set(all).size !== 7 || all.some(n => !Number.isInteger(n) || n < 1 || n > 45)) errors.push(`${r.round}: 번호 이상`);
  if (i && Date.parse(r.date) - Date.parse(rounds[i - 1].date) !== 7 * 864e5) errors.push(`${r.round}: 추첨일 간격`);
  if (r.ranks.flat().some(n => !Number.isFinite(n) || n < 0)) errors.push(`${r.round}: 당첨 정보 이상`);
});
// 기존 회차 번호가 바뀌었으면 의심: 갱신하지 않는다.
now.rounds.forEach(r => { if (String(rounds[r.round - 1]?.numbers) !== String(r.numbers)) errors.push(`${r.round}: 기존 번호와 다름`); });
if (errors.length) { console.log('검사 실패, 변경 없음\n' + errors.slice(0, 20).join('\n')); process.exit(1); }

const last = rounds.at(-1).round;
if (last <= have) { console.log(`새 회차 없음 (최신 ${have}회)`); process.exit(0); }

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
fs.writeFileSync(file, `{"updatedAt":"${today}","source":"동행복권","rounds":[\n${rounds.map(r => JSON.stringify(r)).join(',\n')}\n]}\n`);
console.log(`갱신: ${have}회 → ${last}회`);
