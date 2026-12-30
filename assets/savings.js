(function(){
// kind: dep 예금(한 번에), ins 적금(매달 초 납입). comp: 월복리 여부
function calc(kind,amount,rate,n,comp,tax){
  var r=rate/1200,principal=kind==='dep'?amount:amount*n,interest=0;
  if(kind==='dep')interest=comp?amount*(Math.pow(1+r,n)-1):amount*r*n;
  else if(comp){for(var k=1;k<=n;k++)interest+=amount*(Math.pow(1+r,k)-1)}
  else interest=amount*r*n*(n+1)/2;
  var t=interest*tax/100;
  return{principal:principal,interest:interest,tax:t,total:principal+interest-t};
}
window.Savings={calc:calc};
var $=function(i){return document.getElementById(i)};
if(!$('savForm'))return;
function won(v){return Math.round(v).toLocaleString('ko-KR')+'원'}
function num(id){return Math.max(0,parseFloat($(id).value)||0)}
function run(){
  var kind=$('sk').value,amount=num('sa')*10000,rate=num('sr'),n=Math.round(num('sm'));
  $('saLabel').textContent=kind==='dep'?'예치 금액 (만원)':'매달 납입액 (만원)';
  var ok=amount>0&&n>=1&&n<=600&&$('sr').value!==''&&rate<=30;
  $('savEmpty').hidden=ok;$('savOut').hidden=!ok;
  if(!ok)return;
  var x=calc(kind,amount,rate,n,$('sc').value==='comp',+$('st').value);
  $('savOut').innerHTML='<li>원금 <b>'+won(x.principal)+'</b></li><li>세전 이자 <b>'+won(x.interest)+'</b></li><li>이자 과세 <b>'+won(x.tax)+'</b></li><li>세후 만기 수령액 <b>'+won(x.total)+'</b></li>';
}
// 종류를 바꿀 때 금액이 예시값 그대로면 그 종류의 예시로 바꾼다 (예금 1000만원, 적금 매달 50만원)
$('sk').addEventListener('input',function(){var a=$('sa');if(a.value==='1000'&&this.value==='ins')a.value='50';else if(a.value==='50'&&this.value==='dep')a.value='1000'});
$('savForm').addEventListener('input',run);$('savForm').addEventListener('submit',function(e){e.preventDefault()});run();
})();
