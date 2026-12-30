(function(){var m=document.getElementById('menu');if(!m)return;
function t(o){m.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''}
document.getElementById('menuOpen').addEventListener('click',function(){t(true)});
document.getElementById('menuClose').addEventListener('click',function(){t(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')t(false)});
m.addEventListener('click',function(e){if(e.target.closest('a'))t(false)})})();
