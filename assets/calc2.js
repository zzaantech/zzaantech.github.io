(function(){
var $=function(i){return document.getElementById(i)},T=window.Tax;
function won(v){return Math.round(v).toLocaleString('ko-KR')+'원'}
function num(id){return Math.max(0,parseFloat($(id).value)||0)}
function li(k,v){return '<li>'+k+' <b>'+won(v)+'</b></li>'}
function bind(form,fn){var f=$(form);if(!f)return false;f.addEventListener('input',fn);f.addEventListener('submit',function(e){e.preventDefault()});fn();return true}
bind('lottoForm',function(){
  var p=num('lw'),r=T.lotto(p);
  $('lottoOut').innerHTML=p?li('당첨금',p)+li('세금',r.tax)+li('실수령액',r.net)+(p<=2e6?'<li>200만원 이하는 세금이 없어요.</li>':''):'<li>당첨금을 입력해 주세요.</li>';
});
[].forEach.call(document.querySelectorAll('[data-prize]'),function(b){b.addEventListener('click',function(){$('lw').value=b.getAttribute('data-prize');$('lottoForm').dispatchEvent(new Event('input'))})});
bind('salForm',function(){
  var a=num('ya')*10000;
  if(!a){$('salOut').innerHTML='<li>연봉을 입력해 주세요.</li>';return}
  var r=T.salary(a,num('yn')*10000,Math.floor(num('yf'))||1,Math.floor(num('yk')));
  $('salOut').innerHTML=li('월 급여(세전)',r.month)+li('국민연금',r.np)+li('건강보험',r.hi)+li('장기요양보험',r.lt)+li('고용보험',r.ei)+li('소득세',r.income)+li('지방소득세',r.local)+li('공제 합계',r.total)+li('월 예상 실수령액',r.net);
});
bind('sevForm',function(){
  var s=new Date($('es').value),e=new Date($('ee').value),m=num('em')*10000,out=$('sevOut');
  if(!(s<e)||!m){out.innerHTML='<li>입사일, 퇴직일, 월급을 입력해 주세요.</li>';return}
  var r=T.severance(s,e,m,num('eb')*10000,num('el')*10000);
  if(!r.pay){out.innerHTML='<li>재직 1년 미만은 법정 퇴직금 대상이 아니에요. (재직 '+r.days+'일)</li>';return}
  var t=T.retireTax(r.pay,r.years);
  out.innerHTML='<li>재직일수 <b>'+r.days.toLocaleString('ko-KR')+'일</b> · 세금 계산 근속연수 <b>'+r.years+'년</b></li>'+li('1일 평균임금',r.avg)+li('예상 퇴직금(세전)',r.pay)+li('퇴직소득세',t.tax)+li('지방소득세',t.local)+li('세후 예상액',r.pay-t.tax-t.local);
});
})();
