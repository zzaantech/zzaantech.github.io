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
function statCombos(by,target,n){n=n||5;var w=counts(by,target).map(function(v){return 1+v}),rng=mulberry32(target),r=[];for(var i=0;i<n;i++)r.push(pick6(rng,w));return r}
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
// 번호 구간(1~10, 11~20 …)별로 나온 개수 합계 막대그래프 (보너스 제외)
LC.zoneChart=function(rounds){
  var zones=[[1,10],[11,20],[21,30],[31,40],[41,45]],c=[0,0,0,0,0];
  rounds.forEach(function(r){r.numbers.forEach(function(n){c[Math.min(4,Math.floor((n-1)/10))]++})});
  var avg=zones.map(function(z){return rounds.length*6*(z[1]-z[0]+1)/45}),max=Math.max.apply(null,c.concat(avg));
  return '<div class="zc">'+zones.map(function(z,i){return '<div class="zr"><span>'+z[0]+'~'+z[1]+'</span><i><b class="b'+(i+1)+'" style="width:'+(c[i]/max*100).toFixed(1)+'%"></b></i><span><strong>'+c[i]+'</strong> / '+Math.round(avg[i])+'</span></div>'}).join('')+
    '</div><p class="muted">최근 '+rounds.length+'회에 구간별로 나온 번호 개수예요(보너스 제외). 앞은 실제, 뒤는 고르게 나왔을 때의 개수예요. 41~45는 번호가 5개라 적게 나오는 게 정상이에요.</p>';
};
