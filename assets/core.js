window.LC=(function(){
var WINDOW=52;
function cls(n){return 'b'+Math.min(5,Math.ceil(n/10))}
function ball(n,hit){return '<span class="ball '+cls(n)+(hit?' hit':'')+'">'+n+'</span>'}
function balls(a,win){return '<div class="balls">'+a.map(function(n){return ball(n,win&&win.indexOf(n)>=0)}).join('')+'</div>'}
async function load(){var r=await fetch('/data/rounds.json');if(!r.ok)throw new Error(r.status);var d=await r.json();
 var all=d.rounds.slice().sort(function(a,b){return b.round-a.round});var by={};all.forEach(function(x){by[x.round]=x});
 return{all:all,by:by,latest:all[0].round,updatedAt:d.updatedAt}}
function rint(n){var lim=Math.floor(4294967296/n)*n,a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%n}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function counts(by,target){var c=Array(46).fill(0);for(var r=target-WINDOW;r<target;r++){if(by[r])by[r].numbers.forEach(function(n){c[n]++})}return c}
function pick6(rng,w){var pool=[],out=[],i,n;for(n=1;n<=45;n++)pool.push(n);
 for(i=0;i<6;i++){var tot=0;pool.forEach(function(n){tot+=w[n]});var x=rng()*tot,k=0;for(;k<pool.length-1;k++){x-=w[pool[k]];if(x<0)break}out.push(pool.splice(k,1)[0])}
 return out.sort(function(a,b){return a-b})}
// 블로그 글(lotto_core.js statCombosBand)과 같은 방법. 한쪽만 바꾸면 번호가 달라진다.
function sumBand(by,target){var a=[];for(var r=target-WINDOW;r<target;r++)a.push(by[r]?sum(by[r].numbers):0);
 var m=sum(a)/a.length,sd=Math.sqrt(a.reduce(function(s,v){return s+(v-m)*(v-m)},0)/a.length);return{lo:Math.round(m-sd),hi:Math.round(m+sd)}}
function statCombos(by,target,n){n=n||5;var w=counts(by,target).map(function(v){return 1+v}),rng=mulberry32(target),b=sumBand(by,target),r=[];
 for(var i=0;i<n;i++){var x,k=0;do{x=pick6(rng,w);k++}while((sum(x)<b.lo||sum(x)>b.hi)&&k<500);r.push(x)}return r}
function sum(a){return a.reduce(function(s,v){return s+v},0)}
function rank(r,nums){var h=nums.filter(function(n){return r.numbers.indexOf(n)>=0}).length;
 if(h===6)return{h:h,k:1};if(h===5&&r.bonus&&nums.indexOf(r.bonus)>=0)return{h:h,k:2};if(h===5)return{h:h,k:3};if(h===4)return{h:h,k:4};if(h===3)return{h:h,k:5};return{h:h,k:0}}
function parse(s){return(s||'').split(/[^0-9]+/).filter(Boolean).map(Number)}
return{cls:cls,ball:ball,balls:balls,load:load,rint:rint,statCombos:statCombos,sum:sum,rank:rank,parse:parse,WINDOW:WINDOW}})();

// 금액을 억·만원 단위로: 1234560000 → 12억 3,456만원
LC.won=function(v){
  v=Math.round(v);if(v>=1e8)v=Math.round(v/1e4)*1e4;
  var e=Math.floor(v/1e8),m=Math.floor(v%1e8/1e4),r=v%1e4,a=[];
  if(e)a.push(e.toLocaleString('ko-KR')+'억');
  if(m)a.push(m.toLocaleString('ko-KR')+'만');
  if(r||!a.length)a.push(r.toLocaleString('ko-KR'));
  return a.join(' ')+'원';
};
// 회차별 당첨번호 6개 합계 꺾은선 (보너스 제외). 구간 상·하한 = 평균 ± 표준편차. rounds 는 순서 무관
LC.sumChart=function(rounds){
  var l=rounds.slice().sort(function(a,b){return a.round-b.round}),n=l.length;
  var v=l.map(function(r){return r.numbers.reduce(function(a,b){return a+b},0)});
  var avg=v.reduce(function(a,b){return a+b},0)/n,sd=Math.sqrt(v.reduce(function(a,b){return a+(b-avg)*(b-avg)},0)/n);
  var lo=Math.round(avg-sd),hi=Math.round(avg+sd),min=Math.min.apply(null,v),max=Math.max.apply(null,v);
  var x=function(i){return 58+i*236/Math.max(1,n-1)},y=function(s){return 22+(max-s)*176/Math.max(1,max-min)};
  var tx=function(px,py,s,size,color,anchor){return '<text x="'+px+'" y="'+py+'" font-size="'+size+'" font-weight="700" text-anchor="'+(anchor||'middle')+'" style="fill:'+color+'">'+s+'</text>'};
  var side=function(val,name,num,color){return tx(50,y(val)-3,name,11,color,'end')+tx(50,y(val)+13,num,15,color,'end')};
  var h='<svg viewBox="0 0 340 236" style="display:block;width:100%;height:auto" role="img" aria-label="'+l[0].round+'~'+l[n-1].round+'회 당첨번호 합계">'+
    '<rect x="55" y="'+y(hi)+'" width="242" height="'+(y(lo)-y(hi))+'" fill="#d6aa3c" opacity=".22"/>'+
    '<line x1="55" x2="297" y1="'+y(avg)+'" y2="'+y(avg)+'" stroke="#c4952c"/>'+
    '<polyline fill="none" stroke="#b07f17" stroke-width="1.8" stroke-linejoin="round" points="'+v.map(function(s,i){return x(i)+','+y(s)}).join(' ')+'"/>'+
    v.map(function(s,i){return '<circle cx="'+x(i)+'" cy="'+y(s)+'" r="2.2" fill="#b07f17"><title>'+l[i].round+'회 합계 '+s+'</title></circle>'}).join('')+
    side(hi,'구간 상한',hi,'#d8454f')+side(avg,'평균',avg.toFixed(1),'var(--muted)')+side(lo,'구간 하한',lo,'#3b73d1');
  var a=v.indexOf(max),b=v.indexOf(min);
  if(a!==n-1)h+=tx(x(a),y(max)-8,max,12,'var(--text)');
  if(b!==n-1)h+=tx(x(b),y(min)+17,min,12,'var(--text)');
  var ly=y(v[n-1]);
  h+='<circle cx="'+x(n-1)+'" cy="'+ly+'" r="5" fill="#e0732c"/>'+tx(302,ly-3,l[n-1].round+'회',11,'#e0732c','start')+tx(302,ly+13,v[n-1],15,'#e0732c','start');
  for(var k=0;k<5;k++){var i=Math.round(k*(n-1)/4);h+=tx(x(i),230,l[i].round,11,'var(--muted)')}
  return h+'</svg><p class="muted">띠는 평균 ± 표준편차 구간이에요. 최근 '+n+'회 중 '+v.filter(function(s){return s>=lo&&s<=hi}).length+'회가 구간 안이에요(보너스 제외). 출처 동행복권</p>';
};
