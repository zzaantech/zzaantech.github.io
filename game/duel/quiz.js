// AI3대장 계산 대결의 문제 만들기.
(function (root) {
  const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const frac = (n, d) => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
  const won = v => `${v.toLocaleString('ko-KR')}원`;

  // 정답과 다른 보기 3개. 흔한 실수(wrong)를 먼저 쓰고 모자라면 spare 로 채운다.
  function choices(rnd, answer, wrong, spare) {
    const set = new Set([answer]);
    for (const w of wrong) if (set.size < 4) set.add(w);
    for (let k = 1; set.size < 4; k++) set.add(spare(k));
    const list = [...set];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function money(rnd, type, params, text, value, wrong, why) {
    const answer = won(value);
    return { type, params, text, answer, why,
      choices: choices(rnd, answer, wrong.filter(w => w > 0).map(won), k => won(value + k * 1000)) };
  }

  function chance(rnd, type, params, text, n, d, wrong, why) {
    const answer = frac(n, d);
    return { type, params, text, answer, why,
      choices: choices(rnd, answer, wrong.filter(([a, b]) => a > 0 && a < b).map(([a, b]) => frac(a, b)), k => frac(1, d + k)) };
  }

  const MAKERS = {
    simple(rnd) {
      const p = pick(rnd, [100, 200, 300, 500]) * 10000, r = pick(rnd, [2, 3, 4, 5]), y = pick(rnd, [2, 3]);
      const v = p * r * y / 100;
      return money(rnd, 'simple', { p, r, y }, `${won(p)}을 연 ${r}% 단리로 ${y}년 맡기면 세금 떼기 전 이자는?`,
        v, [p * r / 100, v * 2, v + p * r / 100], `원금 × 이율 × 햇수 = ${won(v)}`);
    },
    compound(rnd) {
      const p = pick(rnd, [100, 200, 500]) * 10000, r = pick(rnd, [5, 10]);
      const v = p * (100 + r) * (100 + r) / 10000;
      return money(rnd, 'compound', { p, r }, `${won(p)}을 연 ${r}% 복리(1년마다)로 2년 맡기면 원금까지 얼마?`,
        v, [p + p * r * 2 / 100, p + p * r / 100, v + p * r / 100], `첫해 이자에도 이자가 붙어 ${won(v)}`);
    },
    tax(rnd) {
      const i = pick(rnd, [10, 20, 30, 50, 100]) * 1000, v = i * 846 / 1000;
      return money(rnd, 'tax', { i }, `예금 이자가 ${won(i)}일 때 이자소득세 15.4%를 떼고 받는 돈은?`,
        v, [i - v, i * 85 / 100, i * 9 / 10], `${won(i)} × (1 − 0.154) = ${won(v)}`);
    },
    sale(rnd) {
      const p = pick(rnd, [2, 3, 4, 6, 8]) * 10000, a = pick(rnd, [20, 30, 40]), b = pick(rnd, [10, 20]);
      const v = p * (100 - a) * (100 - b) / 10000;
      return money(rnd, 'sale', { p, a, b }, `${won(p)}짜리를 ${a}% 할인한 뒤, 그 값에서 ${b}% 더 할인하면?`,
        v, [p * (100 - a - b) / 100, p * (100 - a) / 100, p * (100 - b) / 100], `두 번 곱해요. 합쳐서 ${a + b}% 할인이 아니에요.`);
    },
    loan(rnd) {
      const p = pick(rnd, [1200, 2400, 3600, 6000]) * 10000, r = pick(rnd, [4, 5, 6]);
      const v = p * r / 1200;
      return money(rnd, 'loan', { p, r }, `대출 ${won(p)}, 연 ${r}%. 원금을 그대로 둔 첫 달 이자는?`,
        v, [p * r / 100, v * 2, v / 2], `1년 이자를 12로 나눠 ${won(v)}`);
    },
    dice(rnd) {
      const s = pick(rnd, [4, 5, 6, 7, 8, 9, 10]), n = 6 - Math.abs(s - 7);
      return chance(rnd, 'dice', { s }, `주사위 두 개를 던져 눈의 합이 ${s}일 확률은?`,
        n, 36, [[1, 11], [n + 1, 36], [n, 12]], `36가지 중 ${n}가지`);
    },
    coin(rnd) {
      const k = pick(rnd, [3, 4, 5]), d = 2 ** k;
      return chance(rnd, 'coin', { k }, `동전을 ${k}번 던져 모두 앞면일 확률은?`,
        1, d, [[1, 2], [1, k * 2], [1, d * 2]], `1/2을 ${k}번 곱해요.`);
    },
    balls(rnd) {
      const r = pick(rnd, [3, 4, 5]), b = pick(rnd, [2, 3, 4]), t = r + b;
      return chance(rnd, 'balls', { r, b }, `빨간 공 ${r}개, 파란 공 ${b}개에서 2개를 한 번에 뽑아 둘 다 빨간색일 확률은?`,
        r * (r - 1), t * (t - 1), [[r * r, t * t], [r, t], [2, t]], `${r}/${t} × ${r - 1}/${t - 1}`);
    },
  };

  function makeSet(rnd = Math.random, count = 6) {
    const types = Object.keys(MAKERS);
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    return types.slice(0, count).map(t => MAKERS[t](rnd));
  }

  root.DuelQuiz = { MAKERS, makeSet };
})(globalThis);
