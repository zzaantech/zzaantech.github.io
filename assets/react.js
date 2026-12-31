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

document.head.insertAdjacentHTML('beforeend',
  '<style>.react{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}' +
  '.react button{flex:1;min-height:48px;font:inherit;color:inherit;background:none;border:1px solid var(--line);border-radius:12px}' +
  '.react button[aria-pressed=true]{border-color:var(--accent);font-weight:700}' +
  '.react p{flex-basis:100%;margin:0}</style>');
box.innerHTML =
  (id.startsWith('tab-') ? `<p>${TITLES[id]}이 도움이 됐나요?</p>` : '') +
  '<button type="button" data-kind="like" disabled>👍 좋아요 <span>0</span></button>' +
  '<button type="button" data-kind="dislike" disabled>👎 싫어요 <span>0</span></button>' +
  '<p class="note muted" aria-live="polite">불러오는 중이에요.</p>';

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
