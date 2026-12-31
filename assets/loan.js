(function(){
var $=function(i){return document.getElementById(i)};
function won(v){return Math.round(v).toLocaleString('ko-KR')+'원'}
function man(v){return Math.round(v/10000).toLocaleString('ko-KR')}
// 월별 상환표. type: eq 원리금균등, pr 원금균등, end 만기일시
function schedule(P,rate,n,type){
  var r=rate/1200,bal=P,rows=[],m=type==='eq'?(r?P*r/(1-Math.pow(1+r,-n)):P/n):0;
  for(var i=1;i<=n;i++){
    var int=bal*r,pri=type==='eq'?m-int:type==='pr'?P/n:(i===n?P:0);
    bal=Math.max(0,bal-pri);rows.push({pri:pri,int:int,pay:pri+int,bal:bal});
  }
  return rows;
}
function fee(amount,rate,period,passed){return period>0?amount*rate/100*Math.max(0,period-passed)/period:0}
window.Loan={schedule:schedule,fee:fee};
if(!$('loanForm'))return;
var last;
function compare(P,rate,n){
  var two=[schedule(P,rate,n,'eq'),schedule(P,rate,n,'pr')];
  function m1(v){return (v/10000).toLocaleString('ko-KR',{maximumFractionDigits:1})}
  function interest(r){return r.reduce(function(s,x){return s+x.int},0)}
  function row(name,f){return '<tr><td>'+name+'</td>'+two.map(function(r){return '<td>'+f(r)+'</td>'}).join('')+'</tr>'}
  $('cmpSum').innerHTML=row('첫 달',function(r){return m1(r[0].pay)})+row('마지막 달',function(r){return m1(r[n-1].pay)})+
    row('총 이자',function(r){return man(interest(r))})+row('총 상환액',function(r){return man(P+interest(r))});
  var html='';
  for(var y=0;y*12<n;y++){var end=Math.min(n,y*12+12)-1;
    html+='<tr><td>'+(y+1)+'년</td>'+two.map(function(r){return '<td>'+m1(r[y*12].pay)+'</td>'}).join('')+two.map(function(r){return '<td>'+man(r[end].bal)+'</td>'}).join('')+'</tr>'}
  $('cmpRows').innerHTML=html;
}
function num(id){return Math.max(0,parseFloat($(id).value)||0)}
function calc(){
  var P=num('lp')*10000,rate=num('lr'),n=Math.round(num('ly')*12),type=$('lt').value;
  var ok=P>0&&n>=1&&n<=600&&$('lr').value!==''&&rate<=30;
  $('loanEmpty').hidden=ok;$('loanOut').hidden=!ok;
  if(ok){
    var rows=schedule(P,rate,n,type),total=rows.reduce(function(s,x){return s+x.int},0),a=rows[0].pay,z=rows[n-1].pay;
    $('loanSum').innerHTML=(type==='eq'?'<li>매달 상환액 <b>'+won(a)+'</b> (전 기간 같음)</li>':type==='pr'?'<li>매달 상환액(첫 달 기준) <b>'+won(a)+'</b></li><li>마지막 달 <b>'+won(z)+'</b></li>':'<li>매달 이자(전 기간 같음) <b>'+won(a)+'</b>, 만기에 원금 <b>'+won(P)+'</b> 추가</li>')+
      '<li>총 이자 <b>'+won(total)+'</b></li><li>총 상환액 <b>'+won(P+total)+'</b></li>';
    var html='';
    for(var y=0;y*12<n;y++){var part=rows.slice(y*12,y*12+12),p=0,i=0;part.forEach(function(x){p+=x.pri;i+=x.int});
      html+='<tr><td>'+(y+1)+'년차</td><td>'+man(p)+'</td><td>'+man(i)+'</td><td>'+man(part[part.length-1].bal)+'</td></tr>'}
    $('loanRows').innerHTML=html;
    compare(P,rate,n);
    // 만기일시는 비교 대상이 아니라서 연차별 표를 펼쳐 둔다
    if(type!==last){$('loanDetail').open=type==='end';last=type}
  }
  var amt=num('pa')*10000;
  $('feeOut').textContent=amt&&$('pf').value!==''?'예상 중도상환 수수료: '+won(fee(amt,num('pf'),num('pp'),num('pm'))):'중도상환액과 수수료율을 넣으면 계산해요.';
}
$('loanForm').addEventListener('input',calc);$('loanForm').addEventListener('submit',function(e){e.preventDefault()});calc();
})();
