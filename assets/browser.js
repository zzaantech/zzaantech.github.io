// 브라우저·기기 점검. 값은 화면에만 보여 주고 보내지 않는다.
(function(){var el=document.getElementById('btRows');if(!el)return;
var n=navigator,u=n.userAgent;
function yn(v){return v?'✅ 지원':'❌ 안 됨'}
function pick(list){for(var i=0;i<list.length;i++){var m=u.match(list[i][1]);if(m)return list[i][0]+(m[1]?' '+m[1].replace(/_/g,'.').split('.')[0]:'')}return '알 수 없음'}
var browser=pick([['카카오톡 앱 안',/KAKAOTALK ?([\d.]+)?/],['네이버 앱 안',/NAVER\(inapp/],['삼성 인터넷',/SamsungBrowser\/([\d.]+)/],['Edge',/Edg(?:e|A|iOS)?\/([\d.]+)/],['웨일',/Whale\/([\d.]+)/],['Opera',/OPR\/([\d.]+)/],['Firefox',/(?:Firefox|FxiOS)\/([\d.]+)/],['Chrome',/(?:Chrome|CriOS)\/([\d.]+)/],['Safari',/Version\/([\d.]+).*Safari/]]);
var mac=/Macintosh/.test(u),ipad=mac&&n.maxTouchPoints>1;
var os=ipad?'iPadOS':pick([['Android',/Android ?([\d.]+)?/],['iOS',/(?:iPhone|iPad|iPod).*?OS ([\d_]+)/],['Windows',/Windows NT/],['macOS',/Macintosh/],['Linux',/Linux/]]);
function store(){try{localStorage.setItem('bt','1');localStorage.removeItem('bt');return true}catch(e){return false}}
function webgl(){try{return !!document.createElement('canvas').getContext('webgl')}catch(e){return false}}
function mq(q){return matchMedia(q).matches}
function rows(){return [
['브라우저',browser],['운영체제',os],['언어',n.language],
['화면 크기',screen.width+' × '+screen.height],['창 크기',innerWidth+' × '+innerHeight],['화면 배율',(Math.round(devicePixelRatio*100)/100)+'배'],
['기기 화면 색',mq('(prefers-color-scheme: dark)')?'어둡게':'밝게'],['터치',yn(n.maxTouchPoints>0)],['인터넷 연결',n.onLine?'✅ 연결됨':'❌ 끊김'],
['쿠키',yn(n.cookieEnabled)],['저장소',yn(store())],['앱으로 실행 중',mq('(display-mode: standalone)')?'예':'아니요 (브라우저)'],
['카메라(QR 읽기)',yn(n.mediaDevices&&n.mediaDevices.getUserMedia)],['공유 버튼',yn(n.share)],['복사 기능',yn(n.clipboard&&n.clipboard.writeText)],['3D 그래픽(WebGL)',yn(webgl())]
]}
function show(){el.innerHTML=rows().map(function(r){return '<tr><th>'+r[0]+'</th><td>'+String(r[1]).replace(/</g,'&lt;')+'</td></tr>'}).join('')}
show();document.getElementById('btUa').textContent=u;
['resize','online','offline'].forEach(function(e){addEventListener(e,show)});
var c=document.getElementById('btCopy');
c.addEventListener('click',function(){var t=rows().map(function(r){return r[0]+': '+r[1]}).join('\n')+'\nUA: '+u;
  if(!n.clipboard){c.textContent='복사를 지원하지 않아요';return}
  n.clipboard.writeText(t).then(function(){c.textContent='복사했어요'},function(){c.textContent='복사하지 못했어요'})});
})();
