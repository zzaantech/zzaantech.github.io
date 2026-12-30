// 계산식 모음. 기준: 2027년 1월 적용 4대보험 요율, 2026년 말 현재 시행 중인 소득세법 (2026-12-30 확인)
(function(){
// 복권 당첨금(1장 기준): 200만원 이하 비과세, 초과하면 구입비 1,000원을 뺀 금액에 3억까지 22%, 초과분 33%
function lotto(p){
  if(p<=2000000)return{tax:0,net:p};
  var t=p-1000,tax=Math.floor(Math.min(t,3e8)*0.22+Math.max(0,t-3e8)*0.33);
  return{tax:tax,net:p-tax};
}
function bracket(b){
  var T=[[14e6,.06,0],[5e7,.15,126e4],[88e6,.24,576e4],[15e7,.35,1544e4],[3e8,.38,1994e4],[5e8,.40,2594e4],[1e9,.42,3594e4],[Infinity,.45,6594e4]];
  for(var i=0;;i++)if(b<=T[i][0])return Math.max(0,b*T[i][1]-T[i][2]);
}
// 근로소득공제
function wageDeduct(s){
  var d=s<=5e6?s*.7:s<=15e6?35e5+(s-5e6)*.4:s<=45e6?75e5+(s-15e6)*.15:s<=1e8?12e6+(s-45e6)*.05:1475e4+(s-1e8)*.02;
  return Math.min(d,2e7);
}
// 근로소득세액공제
function wageCredit(tax,s){
  var c=tax<=13e5?tax*.55:715e3+(tax-13e5)*.3;
  var cap=s<=33e6?74e4:s<=7e7?Math.max(66e4,74e4-(s-33e6)*.008):s<=12e7?Math.max(5e5,66e4-(s-7e7)*.5):Math.max(2e5,5e5-(s-12e7)*.5);
  return Math.min(c,cap);
}
// annual 연봉, nontax 월 비과세액, family 공제대상 가족(본인 포함), kids 8~20세 자녀 수
function salary(annual,nontax,family,kids){
  var month=annual/12,pay=Math.max(0,month-nontax),s=pay*12;
  var np=pay?Math.min(Math.max(pay,41e4),659e4)*.05:0;
  var hi=pay*.03595,lt=pay*.009994/2,ei=pay*.01;
  var base=Math.max(0,s-wageDeduct(s)-15e5*Math.max(1,family)-(np+hi+lt+ei)*12);
  var calc=bracket(base);
  var child=kids<=0?0:kids===1?25e4:55e4+(kids-2)*4e5;
  var inc=Math.max(0,calc-wageCredit(calc,s)-child)/12,local=inc*.1;
  var total=np+hi+lt+ei+inc+local;
  return{month:month,np:np,hi:hi,lt:lt,ei:ei,income:inc,local:local,total:total,net:month-total};
}
// 퇴직소득세. pay 퇴직금, years 근속연수(1년 미만 올림)
function retireTax(pay,years){
  var n=Math.max(1,years);
  var d=n<=5?1e6*n:n<=10?5e6+2e6*(n-5):n<=20?15e6+25e5*(n-10):4e7+3e6*(n-20);
  var conv=Math.max(0,pay-d)*12/n;
  var cd=conv<=8e6?conv:conv<=7e7?8e6+(conv-8e6)*.6:conv<=1e8?452e5+(conv-7e7)*.55:conv<=3e8?617e5+(conv-1e8)*.45:1517e5+(conv-3e8)*.35;
  var tax=bracket(Math.max(0,conv-cd))*n/12;
  return{tax:tax,local:tax*.1};
}
// 퇴직금: start 입사일, end 마지막 근무일 다음 날(퇴직일), month3 최근 3개월 월급(세전), bonus 연간 상여금, leave 연차수당
function severance(start,end,month,bonus,leave){
  var day=864e5,days=Math.round((end-start)/day);
  var from=new Date(end);from.setUTCMonth(from.getUTCMonth()-3);
  var span=Math.round((end-from)/day);
  var avg=(month*3+(bonus+leave)*3/12)/span;
  var pay=days>=365?avg*30*days/365:0;
  var y=new Date(start),n=0;while(y<end){y.setUTCFullYear(y.getUTCFullYear()+1);n++}
  return{days:days,avg:avg,pay:pay,years:n};
}
globalThis.Tax={lotto:lotto,salary:salary,retireTax:retireTax,severance:severance};
})();
