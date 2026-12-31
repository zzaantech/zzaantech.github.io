(function(){var $=function(i){return document.getElementById(i)},KEY='lc-gen-hist-v1',mode='random',cur=[],W=null;
LC.load().then(function(D){var c=Array(46).fill(0);for(var r=D.latest-LC.WINDOW+1;r<=D.latest;r++)if(D.by[r])D.by[r].numbers.forEach(function(n){c[n]++});W=c.map(function(v){return 1+v});$('wnote').textContent='가중치 기준: '+(D.latest-LC.WINDOW+1)+'~'+D.latest+'회'}).catch(function(){});
function bind(id,fn){[].forEach.call($(id).querySelectorAll('button'),function(b){b.addEventListener('click',function(){[].forEach.call($(id).querySelectorAll('button'),function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');fn(b.dataset.v)})})}
bind('modes',function(v){mode=v});
function ok(a){var s=LC.sum(a),o=a.filter(function(n){return n%2}).length,z={};a.forEach(function(n){z[Math.ceil(n/10)]=1});return s>=100&&s<=175&&o>=2&&o<=4&&Object.keys(z).length>=3}
function wpick(pool,k){var p=pool.slice(),out=[];for(var i=0;i<k;i++){var tot=0;p.forEach(function(n){tot+=W[n]});var x=Math.random()*tot,j=0;for(;j<p.length-1;j++){x-=W[p[j]];if(x<0)break}out.push(p.splice(j,1)[0])}return out}
function one(pool,fx){var need=6-fx.length;if(mode==='stat'){var o=fx.concat(wpick(pool,need));return o.sort(function(a,b){return a-b})}for(var t=0;t<3000;t++){var p=pool.slice(),out=fx.slice();for(var i=0;i<need;i++)out.push(p.splice(LC.rint(p.length),1)[0]);out.sort(function(a,b){return a-b});if(mode!=='balanced'||ok(out))return out}return null}
function hist(){var h=[];try{h=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}return h}
function renderHist(){var h=hist();$('hist').innerHTML=h.length?h.map(function(x){return '<p class="muted" style="margin:10px 0 4px">'+x.t+' · '+x.mode+'</p>'+x.sets.map(function(s){return '<div class="set"><div class="balls">'+s.map(function(n){return LC.ball(n)}).join('')+'</div></div>'}).join('')}).join(''):'<p class="muted">뽑은 번호가 여기에 쌓여요. 이 기기의 브라우저에만 저장돼요.</p>'}
function render(){$('out').innerHTML=cur.map(function(s,i){return '<div class="set"><span class="no">'+(i+1)+'</span>'+LC.balls(s)+'<span class="sum">합 '+LC.sum(s)+'</span></div>'}).join('');$('copy').hidden=!cur.length}
$('go').addEventListener('click',function(){if(mode==='stat'&&!W){$('msg').textContent='통계 데이터를 불러오는 중이에요. 잠시 뒤 다시 눌러 주세요.';return}var ex=LC.parse($('ex').value),fx=LC.parse($('fx').value),msg=$('msg');msg.textContent='';
 var bad=ex.concat(fx).some(function(n){return n<1||n>45});if(bad){msg.textContent='번호는 1~45 사이로 입력해 주세요.';return}
 if(new Set(fx).size!==fx.length||fx.length>5){msg.textContent='고정 번호는 서로 다른 번호 5개까지예요.';return}
 if(fx.some(function(n){return ex.indexOf(n)>=0})){msg.textContent='제외 번호와 고정 번호가 겹쳐요.';return}
 var pool=[];for(var n=1;n<=45;n++)if(ex.indexOf(n)<0&&fx.indexOf(n)<0)pool.push(n);
 if(pool.length<6-fx.length){msg.textContent='제외 번호가 너무 많아요.';return}
 var k=+$('sets').value,res=[];for(var i=0;i<k;i++){var s=one(pool,fx);if(!s){msg.textContent='조건에 맞는 조합을 찾지 못했어요. 제외·고정 번호를 줄여 보세요.';return}res.push(s)}
 cur=res;render();var h=hist();var d=new Date();h.unshift({t:('0'+(d.getMonth()+1)).slice(-2)+'/'+('0'+d.getDate()).slice(-2)+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2),mode:mode==='balanced'?'균형':mode==='stat'?'통계 가중':'무작위',sets:res});try{localStorage.setItem(KEY,JSON.stringify(h.slice(0,10)))}catch(e){}renderHist()});
$('copy').addEventListener('click',function(){var t='[로또 번호 · 재미용]\n'+cur.map(function(s,i){return(i+1)+'번: '+s.map(function(n){return('0'+n).slice(-2)}).join(', ')}).join('\n');
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){$('msg').textContent='복사했어요.'},function(){$('msg').textContent='복사에 실패했어요.'})});
$('clr').addEventListener('click',function(){try{localStorage.removeItem(KEY)}catch(e){}renderHist()});
renderHist()})();
(async function(){var el=document.getElementById('zoneChart');if(!el)return;try{var D=await LC.load();el.innerHTML=LC.zoneChart(D.all.slice(0,LC.WINDOW))}catch(e){el.textContent='데이터를 불러오지 못했어요.'}})();
