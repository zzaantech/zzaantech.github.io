// 블로그 버튼을 누를 때마다 이 탭 분류의 최근 30일 글 중 하나를 고른다. 목록이 없으면 블로그 첫 화면.
(function () {
  const me = document.currentScript;
  const { category, src } = me.dataset;
  const BLOG = 'https://blog.naver.com/zzaantech';
  const buttons = [...document.querySelectorAll(`a.ib[href="${BLOG}"], .bot a[href="${BLOG}"]`)];

  fetch(src).then(r => r.json()).then(({ posts }) => {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const links = posts.filter(p => p.category === category && p.date >= since).map(p => p.link);
    if (!links.length) return;
    let last = '';
    const pick = () => {
      const rest = links.filter(l => l !== last);
      const list = rest.length ? rest : links;
      last = list[Math.floor(Math.random() * list.length)];
      return last;
    };
    for (const a of buttons) {
      a.href = pick();
      a.addEventListener('click', () => { a.href = pick(); });
    }
  }).catch(() => {});
})();
