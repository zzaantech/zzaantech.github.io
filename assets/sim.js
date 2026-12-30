(function(){
var COMB=8145060,PRICE=1000;
// 한 번 추첨: 내 번호(mine[n]=1)와 비교해 등수(0=낙첨) 반환. 당첨 6개 + 보너스 1개
var pool=[];for(var i=1;i<=45;i++)pool.push(i);
function draw(mine){
  var h=0,b=0;
  for(var i=0;i<7;i++){var j=i+Math.floor(Math.random()*(45-i)),n=pool[j];pool[j]=pool[i];pool[i]=n;if(i<6)h+=mine[n];else b=mine[n]}
  return h===6?1:h===5?(b?2:3):h===4?4:h===3?5:0;
}
function mask(a){var m=Array(46).fill(0);a.forEach(function(n){m[n]=1});return m}
window.Sim={draw:draw,mask:mask};
var $=function(i){return document.getElementById(i)};
if(!$('simForm'))return;
var picked=[],run=null,D=null;
function f(v){return Math.round(v).toLocaleString('ko-KR')}
function setNums(a){picked=a.slice().sort(function(x,y){return x-y});$('nums').value=picked.join(' ');show()}
function read(){var a=LC.parse($('nums').value);var ok=a.length===6&&new Set(a).size===6&&a.every(function(n){return n>=1&&n<=45});picked=ok?a.sort(function(x,y){return x-y}):[];return ok}
function show(){stop();var ok=read();$('mine').innerHTML=ok?LC.balls(picked):'<p class="muted">1~45에서 서로 다른 번호 6개를 넣어 주세요.</p>';
  [].forEach.call(document.querySelectorAll('[data-run]'),function(b){b.disabled=!ok});$('past').disabled=!ok;$('simOut').innerHTML='';$('pastOut').innerHTML=''}
function auto(){var p=[];while(p.length<6){var n=1+LC.rint(45);if(p.indexOf(n)<0)p.push(n)}setNums(p)}
function saved(){var h=[];try{h=JSON.parse(localStorage.getItem('lc-gen-hist-v1')||'[]')}catch(e){}return h.length?h[0].sets:[]}
var sets=saved();
if(sets.length){$('fromBox').hidden=false;$('from').innerHTML='<option value="">고르기</option>'+sets.map(function(s,i){return '<option value="'+i+'">'+(i+1)+'번: '+s.join(', ')+'</option>'}).join('');
  $('from').addEventListener('change',function(){if(this.value!=='')setNums(sets[+this.value])})}
$('auto').addEventListener('click',auto);
$('nums').addEventListener('input',show);
$('simForm').addEventListener('submit',function(e){e.preventDefault()});
function report(s,done){
  var spend=s.n*PRICE,years=s.n/(5*52),names=['','1등','2등','3등','4등','5등'];
  var rows='';for(var k=1;k<=5;k++)rows+='<tr><td>'+names[k]+'</td><td>'+f(s.c[k])+'번</td><td>'+(s.first[k]?f(s.first[k])+'번째':'아직 없음')+'</td></tr>';
  $('simOut').innerHTML='<p><b>'+f(s.n)+'번</b> 추첨 · 구입비로 치면 <b>'+f(spend)+'원</b>'+(years>=1?' · 매주 5게임이면 약 <b>'+f(years)+'년</b>':'')+'</p><div class="scroll"><table><thead><tr><th>등수</th><th>맞은 횟수</th><th>처음 맞은 때</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+(done?'<p class="muted" style="margin-top:8px">'+done+'</p>':'<p class="muted" style="margin-top:8px">추첨 중…</p>');
}
function stop(){if(run){run.stop=true;run=null}$('stop').hidden=true}
// limit: 최대 추첨 수, target: 이 등수가 나오면 멈춤(0=끝까지)
function start(limit,target){
  stop();var s={n:0,c:[0,0,0,0,0,0],first:[0,0,0,0,0,0],stop:false},m=mask(picked);run=s;$('stop').hidden=false;
  (function step(){
    if(s.stop)return;
    var t=Date.now(),hit=false;
    do{for(var i=0;i<5000&&s.n<limit;i++){var k=draw(m);s.n++;if(k){s.c[k]++;if(!s.first[k])s.first[k]=s.n;if(k===target){hit=true;break}}}}while(!hit&&s.n<limit&&Date.now()-t<50);
    if(hit||s.n>=limit){report(s,hit?target+'등이 '+f(s.n)+'번째에 나왔어요.':'추첨을 마쳤어요.');run=null;$('stop').hidden=true;return}
    report(s);setTimeout(step,0);
  })();
  $('stop').onclick=function(){report(s,'멈췄어요.');stop()};
}
[].forEach.call(document.querySelectorAll('[data-run]'),function(b){b.addEventListener('click',function(){if(!read())return;var p=b.getAttribute('data-run').split(':');start(+p[0]||Infinity,+p[1]||0)})});
$('past').addEventListener('click',async function(){
  var el=$('pastOut');if(!read())return;
  try{D=D||await LC.load()}catch(e){el.textContent='데이터를 불러오지 못했어요.';return}
  var c=[0,0,0,0,0,0],top=[];D.all.forEach(function(r){var k=LC.rank(r,picked).k;if(k){c[k]++;if(k<=3)top.push(r.round+'회 '+k+'등')}});
  el.innerHTML='<p>1~'+D.latest+'회에 매번 이 번호를 샀다면 (구입비 '+f(D.all.length*PRICE)+'원)</p><ul>'+[1,2,3,4,5].map(function(k){return '<li>'+k+'등 '+f(c[k])+'번</li>'}).join('')+'</ul>'+(top.length?'<p class="muted">'+top.join(', ')+'</p>':'');
});
if(sets.length)setNums(sets[0]);else auto();
})();
