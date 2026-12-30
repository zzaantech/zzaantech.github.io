(async function(){var $=function(i){return document.getElementById(i)},D;
try{D=await LC.load()}catch(e){$('msg').textContent='당첨번호 데이터를 불러오지 못했어요.';return}
$('rsel').innerHTML=D.all.slice(0,60).map(function(r){return '<option value="'+r.round+'">'+r.round+'회'+(r===D.all[0]?' (최신)':'')+'</option>'}).join('');
var NAME=['','1등','2등','3등','4등','5등'];
function games(){return $('nums').value.split(/\n+/).map(function(l){return LC.parse(l)}).filter(function(a){return a.length})}
function check(){$('res').innerHTML='';var gs=games();if(!gs.length){$('msg').textContent='번호 6개를 한 줄에 하나씩 입력해 주세요.';return}
 var bad=gs.findIndex(function(v){var u=v.filter(function(n,i){return v.indexOf(n)===i});return u.length!==6||u.some(function(n){return n<1||n>45})});
 if(bad>=0){$('msg').textContent=(bad+1)+'번째 줄: 1~45 사이 서로 다른 번호 6개를 입력해 주세요.';return}$('msg').textContent='';
 gs=gs.slice(0,10).map(function(v){return v.slice().sort(function(a,b){return a-b})});
 var r=D.by[+$('rsel').value],html='<div class="card"><h2>'+r.round+'회 결과 <span class="muted">('+r.date+')</span></h2><p class="muted" style="margin-bottom:6px">당첨번호</p><div class="balls">'+r.numbers.map(function(n){return LC.ball(n)}).join('')+(r.bonus?'<span class="plus">+</span>'+LC.ball(r.bonus):'')+'</div></div>';
 var total=0;
 gs.forEach(function(u,i){var k=LC.rank(r,u);html+='<div class="card"><h2>'+String.fromCharCode(65+i)+' 게임 · '+(k.k?NAME[k.k]+' 당첨':'낙첨')+'</h2>'+LC.balls(u,r.numbers)+'<p style="margin:6px 0 0">일치 <b>'+k.h+'개</b>'+(k.k===2?' (보너스 일치)':'')+'</p>';
  if(k.k&&r.ranks&&r.ranks[k.k-1]){var amt=r.ranks[k.k-1][1];total+=amt;html+='<p class="muted" style="margin:6px 0 0">'+NAME[k.k]+' 1인당 당첨금(세전) '+amt.toLocaleString()+'원</p>'}html+='</div>'});
 if(total)html+='<div class="card"><p style="margin:0">당첨금 합계(세전) <b>'+total.toLocaleString()+'원</b></p><p class="muted" style="margin:6px 0 0">공식 결과와 수령 방법은 동행복권에서 꼭 확인해 주세요.</p></div>';
 var cnt=[0,0,0,0,0,0];D.all.forEach(function(x){gs.forEach(function(u){var q=LC.rank(x,u);if(q.k)cnt[q.k]++})});
 html+='<div class="card"><h2>전 회차 대조 ('+D.all.length+'회, '+gs.length+'게임)</h2><p style="margin:0">'+[1,2,3,4,5].map(function(i){return NAME[i]+' '+cnt[i]+'회'}).join(' · ')+'</p><p class="muted" style="margin:8px 0 0">지난 결과는 다음 추첨에 영향을 주지 않아요.</p></div>';
 $('res').innerHTML=html}
$('go').addEventListener('click',check);
function apply(p){$('nums').value=p.games.map(function(g){return g.join(' ')}).join('\n');
 if(D.by[p.round]){$('rsel').value=String(p.round);$('msg').textContent='QR을 읽었어요. '+p.round+'회 '+p.games.length+'게임';check()}
 else{$('msg').textContent='QR을 읽었어요. '+p.round+'회는 아직 추첨 전이거나 데이터에 없어요. 최신 회차로 먼저 대조해 볼게요.';check()}}
var video=$('cam'),box=$('camBox');
$('scan').addEventListener('click',function(){box.hidden=false;$('msg').textContent='용지의 QR을 화면 안에 맞춰 주세요.';
 LQR.scan(video,function(p){box.hidden=true;apply(p)},function(m){box.hidden=true;$('msg').textContent=m})});
$('camStop').addEventListener('click',function(){LQR.stop(video);box.hidden=true;$('msg').textContent=''});
$('photo').addEventListener('change',async function(e){var f=e.target.files[0];e.target.value='';if(!f)return;$('msg').textContent='사진을 읽는 중이에요.';
 try{var p=await LQR.fromFile(f);if(p)apply(p);else $('msg').textContent='QR을 찾지 못했어요. QR이 크게 나오게 다시 찍어 주세요.'}catch(err){$('msg').textContent='사진을 읽지 못했어요.'}});
})();
