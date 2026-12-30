// 로또 용지 QR 읽기. 카메라 영상과 사진은 이 기기 안에서만 처리하고 어디에도 저장·전송하지 않는다.
window.LQR=(function(){
// 용지 QR 주소 예: http://m.dhlottery.co.kr/?v=1253q010203040506q0708...<끝 숫자> → 회차 4자리 + (글자 + 12자리 = 6개 번호) 반복
function parse(text){var m=/[?&]v=(\d{4})((?:[A-Za-z]\d{12})+)/.exec(text||'');if(!m)return null;
 var games=[],re=/[A-Za-z](\d{12})/g,g;while((g=re.exec(m[2]))){var d=g[1],n=[];for(var i=0;i<12;i+=2)n.push(+d.slice(i,i+2));
  var u=n.filter(function(v,i){return n.indexOf(v)===i});if(u.length===6&&u.every(function(v){return v>=1&&v<=45}))games.push(u.sort(function(a,b){return a-b}))}
 return games.length?{round:+m[1],games:games}:null}
function loadJsQR(){return new Promise(function(res,rej){if(window.jsQR)return res();var s=document.createElement('script');s.src='/assets/vendor/jsQR.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
var stream=null,timer=null;
function stop(video){if(timer){clearInterval(timer);timer=null}if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}if(video){video.srcObject=null}}
async function decodeCanvas(c,ctx,w,h){if('BarcodeDetector' in window){try{var det=new BarcodeDetector({formats:['qr_code']}),r=await det.detect(c);if(r.length)return r[0].rawValue}catch(e){}}
 await loadJsQR();var d=ctx.getImageData(0,0,w,h),q=window.jsQR(d.data,w,h);return q?q.data:null}
async function scan(video,onText,onError){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){onError('이 브라우저는 카메라를 지원하지 않아요. 사진으로 읽기를 써 주세요.');return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}
 catch(e){onError(e&&e.name==='NotAllowedError'?'카메라 사용이 거부됐어요. 주소창 옆 설정에서 카메라를 허용하거나 사진으로 읽기를 써 주세요.':'카메라를 열 수 없어요. 사진으로 읽기를 써 주세요.');return}
 video.srcObject=stream;video.setAttribute('playsinline','');await video.play();
 var c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),busy=false;
 timer=setInterval(async function(){if(busy||!video.videoWidth)return;busy=true;try{var w=Math.min(video.videoWidth,720),h=Math.round(video.videoHeight*w/video.videoWidth);c.width=w;c.height=h;ctx.drawImage(video,0,0,w,h);
  var t=await decodeCanvas(c,ctx,w,h);if(t){var p=parse(t);if(p){stop(video);onText(p)}}}catch(e){}busy=false},350)}
function fromFile(file){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(file);img.onload=async function(){var w=Math.min(img.naturalWidth,1600),h=Math.round(img.naturalHeight*w/img.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h;var ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);URL.revokeObjectURL(u);try{var t=await decodeCanvas(c,ctx,w,h);res(t?parse(t):null)}catch(e){rej(e)}};img.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'))};img.src=u})}
return{parse:parse,scan:scan,stop:stop,fromFile:fromFile}})();
