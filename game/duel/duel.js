// 화면 진행. 문제와 정답은 quiz.js 가 만든다.
(function () {
  // rate: 그 친구가 문제를 맞힐 확률
  const FRIENDS = {
    gpt: { name: '지피티', rate: 0.75, desc: '차근차근 정리형',
      hello: '좋아, 순서대로 가자. 1번 조건 확인, 2번 계산, 3번 검산!',
      youRight: '정답이야. 풀이 순서까지 깔끔했어.', youWrong: '괜찮아. 어느 단계에서 어긋났는지 같이 보자.',
      win: '내가 앞섰네. 체크리스트의 힘이야. 한 판 더 할래?', lose: '졌다… 이건 다음 계획에 반영해 둘게.', draw: '동점이네. 우선순위를 다시 정해야겠어.' },
    claude: { name: '클로드', rate: 0.7, desc: '꼼꼼히 읽는 형',
      hello: '문장 끝까지 천천히 읽고 풀자. 함정이 숨어 있을 수 있어.',
      youRight: '맞았어. 조건을 놓치지 않았구나.', youWrong: '아깝다. 헷갈리기 쉬운 부분이었어.',
      win: '이번엔 내가 조금 더 맞혔네. 그래도 끝까지 푼 게 멋져.', lose: '네가 이겼어. 정말 잘 풀던걸.', draw: '똑같이 맞혔네. 왠지 기분 좋다.' },
    gemini: { name: '제미니', rate: 0.65, desc: '감으로 빠르게 푸는 형',
      hello: '오, 대결? 좋아! 머릿속에 그림부터 그려 볼게!',
      youRight: '우와, 딱 맞혔잖아!', youWrong: '에이, 나도 가끔 삼천포로 빠져. 다음!',
      win: '내가 이겼다! 인증샷 찍자, 찰칵!', lose: '헉, 졌어! 다시 해, 다시!', draw: '비겼네? 그럼 한 판 더지!' },
  };
  const box = document.getElementById('game');
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const face = key => Object.assign(el('img'), { src: `/game/duel/${key}.jpg`, alt: FRIENDS[key].name });
  const say = (key, text) => {
    const row = el('div', '', 'say card');
    row.append(face(key), el('div', `${FRIENDS[key].name}: “${text}”`));
    return row;
  };
  const button = (text, onClick, cls) => {
    const b = el('button', text, cls);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  };

  // 시간은 문제를 푸는 동안만 센다(해설을 읽는 시간은 뺀다)
  const secs = ms => {
    const s = ms / 1000;
    return s < 60 ? `${s.toFixed(1)}초` : `${Math.floor(s / 60)}분 ${Math.floor(s % 60)}초`;
  };
  let ticking = 0;

  function start() {
    clearInterval(ticking);
    const list = el('div', '', 'who');
    for (const [key, f] of Object.entries(FRIENDS)) {
      const b = button('', () => play(key));
      b.append(face(key), el('b', f.name), el('div', f.desc, 'muted'));
      list.append(b);
    }
    box.replaceChildren(el('h2', '누구와 겨룰까요?'), list);
  }

  function play(key) {
    const friend = FRIENDS[key];
    const quiz = DuelQuiz.makeSet();
    let index = 0, me = 0, them = 0, total = 0;
    clearInterval(ticking);

    function ask() {
      const q = quiz[index];
      const options = q.choices.map(c => button(c, () => answer(c), 'opt'));
      const after = el('div');
      const clock = el('p', '⏱ 0.0초', 'clock');
      clock.setAttribute('aria-live', 'off');
      const began = performance.now();
      clearInterval(ticking);
      ticking = setInterval(() => { clock.textContent = `⏱ ${secs(total + performance.now() - began)}`; }, 100);
      clock.textContent = `⏱ ${secs(total)}`;
      box.replaceChildren(
        el('p', `${index + 1} / ${quiz.length} · 나 ${me} : ${them} ${friend.name}`, 'muted'), clock,
        say(key, index ? '다음 문제!' : friend.hello),
        el('h2', q.text), ...options, after);

      function answer(chosen) {
        clearInterval(ticking);
        const spent = performance.now() - began;
        total += spent;
        clock.textContent = `⏱ ${secs(total)}`;
        const right = chosen === q.answer;
        const friendRight = Math.random() < friend.rate;
        if (right) me++;
        if (friendRight) them++;
        for (const o of options) {
          o.disabled = true;
          if (o.textContent === q.answer) o.classList.add('ok');
          else if (o.textContent === chosen) o.classList.add('no');
        }
        const next = button(++index < quiz.length ? '다음 문제' : '결과 보기', index < quiz.length ? ask : end, 'opt');
        after.replaceChildren(
          el('p', `${right ? '⭕ 정답' : '❌ 오답'} · 정답 ${q.answer}. ${q.why}`),
          el('p', `이 문제 ${secs(spent)}`, 'muted'),
          el('p', `${friend.name}도${friendRight ? '맞혔어요.' : '틀렸어요.'} (나 ${me} : ${them})`, 'muted'),
          say(key, right ? friend.youRight : friend.youWrong), next);
        next.scrollIntoView({ block: 'nearest' });
      }
    }

    function end() {
      const result = me > them ? ['이겼어요!', friend.lose] : me < them ? ['졌어요', friend.win] : ['비겼어요', friend.draw];
      box.replaceChildren(
        el('h2', `${result[0]} 나 ${me} : ${them} ${friend.name}`), el('p', `⏱ 푼 시간 ${secs(total)} · 문제당 평균 ${secs(total / quiz.length)}`), say(key, result[1]),
        button('같은 친구와 다시', () => play(key), 'opt'), button('다른 친구 고르기', start, 'opt'));
      window.addGameLog?.(`${friend.name} · 나 ${me}:${them} ${me > them ? '승' : me < them ? '패' : '무'} · ${secs(total)}`);
      window.scrollTo(0, 0);
    }
    ask();
    window.scrollTo(0, 0);
  }
  start();
})();
