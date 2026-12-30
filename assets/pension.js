// 연금복권720+ 가상 추첨. 규칙 출처: 동행복권 연금복권720+ 소개 (2026-12-30 확인)
(function(){
// 0 1등, 1 2등, 2 보너스, 3 3등 … 7 7등
var NAME=['1등','2등','보너스','3등','4등','5등','6등','7등'];
var PRIZE=[7e6*240,1e6*120,1e6*120,1e6,1e5,5e4,5e3,1e3];
var P=[2e-7,8e-7,1e-6,9e-6,9e-5,9e-4,9e-3,9e-2]; // 1장당 확률
function draw(){
  var g=1+Math.floor(Math.random()*5),n=Math.floor(Math.random()*1e6),b=Math.floor(Math.random()*1e6);
  while(b===n)b=b-b%10+Math.floor(Math.random()*10); // 보너스가 1등 번호와 같으면 끝자리만 다시 뽑는다
  return{g:g,n:n,b:b};
}
// 1장의 등수 (NAME 의 위치), 낙첨은 -1. 여러 등위에 해당하면 가장 높은 것만
function rank(d,g,n){
  if(n===d.n)return g===d.g?0:1;
  if(n===d.b)return 2;
  for(var k=5,m=1e5;k>=1;k--,m/=10)if(n%m===d.n%m)return 8-k;
  return -1;
}
window.Pension={draw:draw,rank:rank,P:P,PRIZE:PRIZE};
var $=function(i){return document.getElementById(i)};
if(!$('penForm'))return;
var run=null;
function f(v){return Math.round(v).toLocaleString('ko-KR')}
function money(v){return v>=1e8?(Math.round(v/1e7)/10).toLocaleString('ko-KR')+'억원':f(v)+'원'}
function pick(){
  var set=$('pm').value==='set',g=+$('pg').value,s=$('pn').value.trim(),ok=/^\d{6}$/.test(s);
  return ok?{n:+s,s:s,groups:set?[1,2,3,4,5]:[g]}:null;
}
function show(){
  stop();var p=pick();$('pg').disabled=$('pm').value==='set';
  $('penMine').innerHTML=p?'<b>'+(p.groups.length>1?'1~5조':p.groups[0]+'조')+' '+p.s+'</b> · '+p.groups.length+'장 '+f(p.groups.length*1000)+'원':'6자리 숫자를 넣어 주세요.';
  [].forEach.call(document.querySelectorAll('[data-run]'),function(b){b.disabled=!p});$('penOut').innerHTML='';plan();
}
function auto(){$('pg').value=1+Math.floor(Math.random()*5);$('pn').value=('00000'+Math.floor(Math.random()*1e6)).slice(-6);show()}
function span(w){var y=w/52;if(y>=100)return f(y)+'년';if(y>=1)return y.toFixed(1)+'년';if(w>=8)return Math.round(w/4.345)+'개월';return (Math.round(Math.max(1,w)*10)/10)+'주'}
// 매주 같은 방식으로 살 때 등수별 평균 기간 (세트는 번호가 같아 1·2등이 함께 나온다)
function plan(){
  var set=$('pm').value==='set',rows='';
  for(var k=0;k<8;k++){
    var p=P[k];if(set)p=k<=1?1e-6:k===2?1e-6:P[k];
    rows+='<tr><td>'+NAME[k]+'</td><td>'+span(1/p)+'</td></tr>';
  }
  $('penPlan').innerHTML=rows;
}
function report(s,msg){
  var spend=s.n*s.cost,rows='';
  for(var k=0;k<8;k++)rows+='<tr><td>'+NAME[k]+'</td><td>'+f(s.c[k])+'번</td><td>'+(s.first[k]?f(s.first[k])+'회째':'아직 없음')+'</td></tr>';
  $('penOut').innerHTML='<p><b>'+f(s.n)+'회</b> 추첨 · 구입비 <b>'+money(spend)+'</b>'+(s.n>=52?' · 매주 사면 약 <b>'+f(s.n/52)+'년</b>':'')+'</p><p>당첨금 합계(세전, 연금은 총액) <b>'+money(s.won)+'</b> · 구입비의 '+(spend?f(s.won/spend*100):0)+'%</p><div class="scroll"><table><thead><tr><th>등수</th><th>맞은 장수</th><th>처음 맞은 때</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="muted" style="margin-top:8px">'+msg+'</p>';
}
function stop(){if(run){clearTimeout(run.timer);run=null}$('penStop').hidden=true}
function start(limit,target){
  var p=pick();if(!p)return;stop();
  var s={n:0,c:[0,0,0,0,0,0,0,0],first:[0,0,0,0,0,0,0,0],won:0,cost:p.groups.length*1000};run=s;$('penStop').hidden=false;
  $('penStop').onclick=function(){stop();report(s,'멈췄어요.')};
  (function step(){
    var t=Date.now(),hit=false;
    do{for(var i=0;i<2000&&s.n<limit&&!hit;i++){var d=draw();s.n++;
      for(var j=0;j<p.groups.length;j++){var k=rank(d,p.groups[j],p.n);if(k<0)continue;s.c[k]++;s.won+=PRIZE[k];if(!s.first[k])s.first[k]=s.n;if(k===target)hit=true}
    }}while(!hit&&s.n<limit&&Date.now()-t<50);
    if(hit||s.n>=limit){stop();report(s,hit?NAME[target]+'이 '+f(s.n)+'회째에 나왔어요.':'추첨을 마쳤어요.');return}
    report(s,'추첨 중…');s.timer=setTimeout(step,0);
  })();
}
[].forEach.call(document.querySelectorAll('[data-run]'),function(b){b.addEventListener('click',function(){var a=b.getAttribute('data-run').split(':');start(+a[0]||Infinity,a[1]===undefined?-2:+a[1])})});
['pm','pg','pn'].forEach(function(i){$(i).addEventListener('input',show)});
$('penAuto').addEventListener('click',auto);
$('penForm').addEventListener('submit',function(e){e.preventDefault()});
auto();
})();
