// 좋아요·싫어요. Firestore 에는 화면마다 제목과 숫자 두 개만 저장한다.
// 아래 설정값은 브라우저에 공개되는 웹 앱 값이다. 보호는 Firestore 보안 규칙이 한다.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getFirestore, doc, getDoc, setDoc, increment }
  from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js';

// 콘솔에 보이는 제목. Firestore 보안 규칙의 목록과 글자까지 같아야 저장된다.
const TITLES = {
  'tab-lotto': '로또 탭',
  'tab-calc': '계산기 탭',
  'tab-game': '게임 탭',
  'tab-webtoon': '웹툰 탭',
  'tab-about': '소개 탭',
  'w-20261231': '웹툰: 연재 안내',
  'w-20261231-special': '웹툰: 휴양지 특별편',
};

const app = initializeApp({
  apiKey: 'AIzaSyBpeThmd0wJoC1rOaXclUvP-7WEYeuMfdg',
  authDomain: 'zzaantech-a3136.firebaseapp.com',
  projectId: 'zzaantech-a3136',
  appId: '1:474665775510:web:bffdd97aab2f14b1d5adb7',
});

const box = document.querySelector('.react');
const id = box.dataset.post;
const ref = doc(getFirestore(app), 'reactions', id);
const KEY = `vote-${id}`;

// 화면 오른쪽 아래(하단 버튼 줄 위)에 작게 떠 있다. 게임판·주요 버튼과 겹치면 잠시 숨는다.
document.head.insertAdjacentHTML('beforeend',
  '<style>.react{position:fixed;right:10px;bottom:calc(var(--bot) + 10px);z-index:15;display:flex;flex-direction:column;gap:6px;transition:opacity .2s}' +
  '.react.away{opacity:0;pointer-events:none}footer{padding-right:60px}' +
  '.react button{width:48px;height:48px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--text);font:12px/1.2 inherit;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}' +
  '.react button b{display:block;font-size:17px;font-weight:400}' +
  '.react button[aria-pressed=true]{border:2px solid var(--accent);font-weight:700}' +
  '.react .note{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>');
box.setAttribute('role', 'group');
box.setAttribute('aria-label', id.startsWith('tab-') ? `${TITLES[id]} 평가` : '이 글 평가');
box.innerHTML =
  '<button type="button" data-kind="like" aria-label="좋아요" disabled><b>👍</b><span>0</span></button>' +
  '<button type="button" data-kind="dislike" aria-label="싫어요" disabled><b>👎</b><span>0</span></button>' +
  '<p class="note" aria-live="polite"></p>';

const PLAY = 'main canvas, main .btn, .ladder .board, .mrg .board, .mem .pad, .ord .pad, .dice .box, .stp #stpButton';
function dodge() {
  const me = box.getBoundingClientRect();
  box.classList.toggle('away', [...document.querySelectorAll(PLAY)].some(el => {
    const r = el.getBoundingClientRect();
    return r.width && r.left < me.right && r.right > me.left && r.top < me.bottom && r.bottom > me.top;
  }));
}
addEventListener('scroll', dodge, { passive: true });
addEventListener('resize', dodge);
new ResizeObserver(dodge).observe(document.querySelector('main'));
document.addEventListener('click', () => setTimeout(dodge, 50));
dodge();
const buttons = [...box.querySelectorAll('button')];
const note = box.querySelector('.note');
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let voted = saved();

async function refresh() {
  const data = (await getDoc(ref)).data() || {};
  for (const b of buttons) {
    b.querySelector('span').textContent = data[b.dataset.kind] || 0;
    b.disabled = Boolean(voted);
    b.setAttribute('aria-pressed', String(voted === b.dataset.kind));
  }
  note.textContent = voted ? '의견을 남겼어요. 고마워요.' : '';
}

function fail(error) {
  console.warn(error.code || error.message);
  buttons.forEach(b => { b.disabled = true; });
  note.textContent = `아직 연결되지 않았어요. (${error.code || '오류'})`;
}

for (const b of buttons) {
  b.addEventListener('click', async () => {
    buttons.forEach(x => { x.disabled = true; });
    try {
      const kind = b.dataset.kind;
      await setDoc(ref, {
        title: TITLES[id],
        like: increment(kind === 'like' ? 1 : 0),
        dislike: increment(kind === 'dislike' ? 1 : 0),
      }, { merge: true });
      voted = kind;
      try { localStorage.setItem(KEY, kind); } catch {}
      await refresh();
    } catch (error) { fail(error); }
  });
}

refresh().catch(fail);
