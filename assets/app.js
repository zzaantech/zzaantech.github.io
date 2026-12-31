(function(){var m=document.getElementById('menu');if(!m)return;
function t(o){m.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''}
document.getElementById('menuOpen').addEventListener('click',function(){t(true)});
document.getElementById('menuClose').addEventListener('click',function(){t(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')t(false)});
m.addEventListener('click',function(e){if(e.target.closest('a'))t(false)})})();
(function(){var b=document.getElementById('theme');if(!b)return;var R=document.documentElement,O=['','light','dark'],I={'':'◐',light:'☀️',dark:'🌙'},N={'':'시스템 설정',light:'밝게',dark:'어둡게'};
function show(t){b.textContent=I[t];b.title='화면 색: '+N[t];b.setAttribute('aria-label',b.title+' (눌러서 바꾸기)')}
show(R.dataset.theme||'');
b.addEventListener('click',function(){var t=O[(O.indexOf(R.dataset.theme||'')+1)%3];if(t)R.dataset.theme=t;else delete R.dataset.theme;show(t);try{t?localStorage.setItem('theme',t):localStorage.removeItem('theme')}catch(e){}})})();
(function(){var a=document.querySelector('.stabs [aria-current]');if(a)a.parentNode.scrollLeft=a.offsetLeft-8})();
// 상단 바로가기: 홈 화면에 추가 + 외부 링크
(function(){var q=document.getElementById('quick');if(!q)return;
var btn=document.getElementById('install'),help=document.getElementById('installHelp'),ask=null;
function t(o){q.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''}
document.getElementById('quickOpen').addEventListener('click',function(){help.hidden=true;t(true)});
document.getElementById('quickClose').addEventListener('click',function(){t(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')t(false)});
q.addEventListener('click',function(e){if(e.target.closest('a'))t(false)});
addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e});
addEventListener('appinstalled',function(){ask=null;say('홈 화면에 추가했어요.')});
function say(s){help.textContent=s;help.hidden=false}
btn.addEventListener('click',function(){
  if(ask){ask.prompt();ask=null;return}
  if(matchMedia('(display-mode: standalone)').matches)return say('이미 홈 화면에서 열었어요.');
  var u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
  say(ios?'Safari 아래쪽의 공유 버튼(□↑)을 누르고 “홈 화면에 추가”를 고르세요.':/Android/.test(u)?'브라우저 메뉴(⋮ 또는 ≡)에서 “홈 화면에 추가”나 “앱 설치”를 고르세요. 카카오톡·네이버 앱 안이라면 먼저 Chrome으로 여세요.':'PC의 Chrome·Edge는 주소창 오른쪽의 설치 아이콘이나 메뉴(⋮)의 “앱 설치”를 누르세요. 다른 브라우저는 Ctrl+D로 즐겨찾기에 넣으세요.');
});
})();
// 상단 공유 버튼
(function(){
var b=document.getElementById('share');if(!b)return;
function toast(t){var d=document.createElement('div');d.setAttribute('role','status');d.textContent=t;
d.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99;background:#222;color:#fff;padding:10px 16px;border-radius:20px;font-size:14px;white-space:nowrap';
document.body.appendChild(d);setTimeout(function(){d.remove()},2000)}
function copyOld(u){var a=document.createElement('textarea');a.value=u;a.readOnly=true;a.style.cssText='position:fixed;opacity:0';
document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();
if(ok)toast('링크를 복사했어요');else prompt('아래 주소를 복사해 주세요',u)}
function copy(u){if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast('링크를 복사했어요')},function(){copyOld(u)});else copyOld(u)}
b.addEventListener('click',function(){var u=location.href;
if(navigator.share)navigator.share({title:document.title,url:u}).catch(function(e){if(e.name!=='AbortError')copy(u)});else copy(u)})})();
// 하단 버튼 줄: 지금 화면의 버튼이 보이게
(function(b,c){if(b&&c)b.scrollLeft=c.offsetLeft-(b.clientWidth-c.offsetWidth)/2})(document.querySelector('.bot .in'),document.querySelector('.bot [aria-current]'));
// 구글 애널리틱스. 게시된 사이트에서만 켠다 (미리보기 방문은 세지 않음)
(function(){if(location.hostname!=='zzaantech.github.io')return;var id='G-9KM1NMTCW7',s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);
window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',id)})();
