(async function(){var el=document.getElementById('list');try{var D=await LC.load(),t=D.latest+1,c=LC.statCombos(D.by,t,5);
document.getElementById('target').textContent=t+'회 통계 참고 조합';
document.getElementById('range').textContent=(t-LC.WINDOW)+'~'+(t-1)+'회 출현 횟수 기준';
el.innerHTML=c.map(function(s,i){return '<div class="set"><span class="no">'+(i+1)+'</span>'+LC.balls(s)+'<span class="sum">합 '+LC.sum(s)+'</span></div>'}).join('')}catch(e){el.textContent='데이터를 불러오지 못했어요.'}})();
