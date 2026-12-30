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
