const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='camstamp.v1';
const DEF={pos:'br',size:3,color:'#ffffff',bgOp:0,fmt:0,lang:'en',showTime:true,showAddr:true,showMap:true,mapStyle:'dark',mapZoom:17,coord:3,note:'',showIdx:false,idx:1,prefix:'IMG',res:'4032x3024',q:92,timer:0,autoDl:false,mirror:true,grid:false,facing:'environment',mode:'gps',lat:-6.1754,lng:106.8272,addr:'',autoAddr:true,tmode:'live',tbase:0,tset:0,trun:true,places:[],ui:'id',theme:'putih',uf:'sys',sf:'sys',look:'klasik',icons:false,showCustom:true,showQR:false,qrText:'',logo:'',cmode:'photo',burst:5,fill:true,mapSize:30,margin:1.5,talign:'auto',presets:[],tpl:'none',tv:{},wm:'',wmMode:'none',wmOp:25,showBC:false,bcText:'',keepOrig:false,out:'jpeg'};
let S;try{S={...DEF,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{S={...DEF}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const MS={en:'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),id:'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ')};
const ML={en:'January February March April May June July August September October November December'.split(' '),id:'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')};
const DN={en:'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),id:'Minggu Senin Selasa Rabu Kamis Jumat Sabtu'.split(' ')};
const now=()=>new Date(S.tmode==='live'?Date.now():S.trun?S.tbase+Date.now()-S.tset:S.tbase);
function fmtDate(d,f,l){const p=(n,z=2)=>String(n).padStart(z,'0'),D=d.getDate(),M=d.getMonth(),Y=d.getFullYear(),T=`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,o=-d.getTimezoneOffset(),z='GMT'+(o<0?'-':'+')+p(Math.floor(Math.abs(o)/60))+':'+p(Math.abs(o)%60),ms=MS[l][M],ml=ML[l][M];
return[`${D} ${ms} ${Y} ${T}`,`${p(D)}/${p(M+1)}/${Y} ${T.slice(0,5)}`,`${DN[l][d.getDay()]}, ${D} ${ml} ${Y} ${T}`,`${p(D)}/${p(M+1)}/${Y} ${T}`,`${D} ${ms} ${Y}`,`${D} ${ms} ${Y} ${T} ${z}`,T,`${D} ${ms} ${Y} ${T}.${p(d.getMilliseconds(),3)}`,`${Y}-${p(M+1)}-${p(D)} ${T}`,`${p(D)}-${p(M+1)}-${Y}`][f]||''}
const locStr=ms=>new Date(ms-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,19);
function dms(v,a,b){const x=Math.abs(v),d=Math.floor(x),m=Math.floor((x-d)*60),s=((x-d)*60-m)*60;return`${d}°${m}'${s.toFixed(2)}"${v<0?b:a}`}
function ddm(v,a,b){const x=Math.abs(v),d=Math.floor(x),m=(x-d)*60;return`${d}°${m.toFixed(4)}'${v<0?b:a}`}
function fmtCoord(){const{lat:a,lng:b,coord:c}=S;if(c==3)return'';if(c==1)return dms(a,'N','S')+' '+dms(b,'E','W');if(c==4)return ddm(a,'N','S')+' '+ddm(b,'E','W');const k=c==0?6:4;return`${Math.abs(a).toFixed(k)}${a<0?'S':'N'} ${Math.abs(b).toFixed(k)}${b<0?'W':'E'}`}
let tt;function toast(x){const m=$('#msg');m.textContent=t(x);m.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>m.style.opacity=0,3000)}

/* ---- peta mini untuk stempel ---- */
let mapCv=null,mapKey='';
async function buildMap(){const{lat,lng,mapZoom:z,mapStyle:st}=S,key=[lat.toFixed(5),lng.toFixed(5),z,st].join();if(key===mapKey)return;mapKey=key;
const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');g.fillStyle='#2a3350';g.fillRect(0,0,512,512);
const n=2**z,r=lat*Math.PI/180,px=(lng+180)/360*n*256,py=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n*256,x0=px-256,y0=py-256,jobs=[];if(st==='dark')g.filter='invert(1) hue-rotate(180deg) brightness(.95) contrast(.9)';
for(let tx=Math.floor(x0/256);tx<=Math.floor((x0+511)/256);tx++)for(let ty=Math.floor(y0/256);ty<=Math.floor((y0+511)/256);ty++){if(ty<0||ty>=n)continue;const wx=((tx%n)+n)%n;
jobs.push(new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{g.drawImage(im,tx*256-x0,ty*256-y0);res()};im.onerror=()=>{if(im.dataset.f)return res();im.dataset.f=1;im.src=`https://a.tile.openstreetmap.fr/hot/${z}/${wx}/${ty}.png`};
im.src=st==='sat'?`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${wx}`:`https://tile.openstreetmap.org/${z}/${wx}/${ty}.png`}))}
await Promise.all(jobs);g.filter='none';if(key!==mapKey)return;
g.fillStyle='#e53935';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(256,196,30,0,7);g.moveTo(230,214);g.lineTo(256,258);g.lineTo(282,214);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(256,196,11,0,7);g.fill();
g.font='13px sans-serif';g.fillStyle='#fffc';g.fillText((st==='sat'?'© Esri':'© OpenStreetMap contributors'),6,506);mapCv=cv;drawMini()}

/* ---- gambar stempel ---- */
function wrap(c,t,mw){const out=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>mw&&l){out.push(l);l=w}else l=n}l&&out.push(l);return out}
const LOOKS={plain:null,glass:['rgba(14,12,34,.58)','#fff'],white:['rgba(255,255,255,.94)','#14142a'],blue:['rgba(37,99,235,.94)','#fff'],purple:['rgba(124,92,255,.94)','#fff'],green:['rgba(22,163,74,.93)','#fff'],orange:['rgba(249,115,22,.94)','#fff'],black:['rgba(0,0,0,.9)','#fff']};
const IC={store:'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',pin:'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 100 5 2.5 2.5 0 000-5z'};
function icon(c,k,x,y,s){c.save();c.translate(x,y);c.scale(s/24,s/24);c.lineWidth=2;c.lineCap=c.lineJoin='round';c.shadowColor='transparent';c.stroke(new Path2D(IC[k]));c.restore()}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
let qrCv=null,qrKey='',logoImg=null;
function buildQR(){if(!S.showQR||!window.qrcode){qrCv=null;qrKey='';return}const txt=(S.qrText||'').trim()||`https://maps.google.com/?q=${S.lat.toFixed(6)},${S.lng.toFixed(6)}`;if(txt===qrKey&&qrCv)return;qrKey=txt;
try{const q=qrcode(0,'M');q.addData(txt);q.make();const n=q.getModuleCount(),z=8,pad=2,sz=(n+pad*2)*z,c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,sz,sz);g.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))g.fillRect((k+pad)*z,(r+pad)*z,z,z);qrCv=c}catch{qrCv=null}}
function loadLogo(){if(!S.logo){logoImg=null;return}logoImg=new Image();logoImg.src=S.logo}
const TPL={none:{n:'Tanpa template',f:[]},toko:{n:'Kunjungan Toko',f:[['name','Nama Toko'],['code','Kode Toko'],['officer','Nama Petugas'],['purpose','Tujuan Kunjungan',['Kunjungan rutin','Penagihan','Pengiriman barang','Survey','Display/Merchandising','Lainnya']]]},absen:{n:'Absensi',f:[['name','Nama'],['role','Jabatan'],['status','Status (Masuk/Pulang)',['Masuk','Pulang']]]},survey:{n:'Survey / Proyek',f:[['proj','Proyek'],['task','Pekerjaan'],['officer','Petugas']]}};
let lastRows=[];
const tl=s=>S.lang==='en'&&EN[s]||s;
const extOf=b=>({'image/png':'png','image/webp':'webp'}[b.type]||'jpg');
function drawWM(c,w,h){if(!S.wm||S.wmMode==='none')return;const u=Math.min(w,h),fs=u*(S.wmMode==='tile'?.05:.09);c.save();c.globalAlpha=S.wmOp/100;c.fillStyle='#fff';c.strokeStyle='#0009';c.lineWidth=fs*.07;c.font=`800 ${fs}px ${SF()}`;c.textAlign='center';c.textBaseline='middle';c.translate(w/2,h/2);c.rotate(-Math.PI/6);
if(S.wmMode==='center'){c.strokeText(S.wm,0,0);c.fillText(S.wm,0,0)}else{const tw=c.measureText(S.wm).width+fs*2,th=fs*3.4,R=Math.hypot(w,h)/2;let r=0;for(let y=-R;y<=R;y+=th,r++)for(let x=-R-(r%2?tw/2:0);x<=R;x+=tw){c.strokeText(S.wm,x,y);c.fillText(S.wm,x,y)}}c.restore()}
const C128='212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112';
let bcCv=null,bcKey='';
function code128(txt){const P=C128.split(','),v=[104];let sum=104;for(const ch of txt){const c=ch.charCodeAt(0)-32;if(c<0||c>95)continue;v.push(c);sum+=c*(v.length-1)}v.push(sum%103,106);return v.map(x=>P[x]).join('')}
function buildBC(){if(!S.showBC){bcCv=null;bcKey='';return}const txt=(S.bcText||'').trim()||'CS'+String(S.idx).padStart(6,'0');if(txt===bcKey&&bcCv)return;bcKey=txt;
const pat=code128(txt),z=3,q=10;let total=0;for(const d of pat)total+=+d;const c=document.createElement('canvas');c.width=(total+q*2)*z;const bh=34*z,th=8*z;c.height=bh+th+z*3;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';let x=q*z,bar=true;
for(const d of pat){const wd=+d*z;if(bar)g.fillRect(x,z,wd,bh);x+=wd;bar=!bar}g.font=`${th*1.15}px monospace`;g.textAlign='center';g.textBaseline='top';g.fillText(txt,c.width/2,bh+z*1.5);bcCv=c}
function stamp(c,w,h){drawWM(c,w,h);const u=Math.min(w,h),m=u*S.margin/100,fs=u*[.02,.026,.032,.04,.052,.066][S.size],lh=fs*1.32,p=S.pos,ms=S.showMap&&mapCv?u*S.mapSize/100:0,cl=S.look==='klasik',lk=LOOKS[S.look]||null,box=!!lk||S.bgOp>0,pd=box?fs*.6:0,ind=S.icons&&!cl?fs*1.45:0,al=/r$/.test(p)?'r':/l$/.test(p)?'l':'c';
c.save();c.font=`600 ${fs}px ${SF()}`;
const mw=Math.min(w*.92,w-ms-m*3)-pd*2-ind,R=[],add=(t,o={})=>wrap(c,t,mw).forEach((x,j)=>R.push({t:x,ic:j?null:o.ic,b:o.b,i:o.i}));
if(S.tpl!=='none'&&TPL[S.tpl]){let first=true;TPL[S.tpl].f.forEach(([k,l])=>{const v=(S.tv[S.tpl+'.'+k]||'').trim();if(v){add(`${tl(l)}: ${tl(v)}`,{ic:first?'store':null,b:first});first=false}})}
if(S.showTime)add(fmtDate(now(),S.fmt,S.lang),{ic:'clock',b:1});
if(S.showAddr)S.addr.split('\n').forEach((t,j)=>t.trim()&&add(t.trim(),{ic:j?null:'pin'}));
const co=fmtCoord();co&&add(co);
if(S.showCustom)S.note.split('\n').forEach(t=>t.trim()&&add(t.trim(),{i:1}));
S.showIdx&&add('#'+String(S.idx).padStart(4,'0'));
lastRows=R.map(r=>r.t);const fnt=r=>`${r.i?'italic ':''}${r.b&&!cl?800:600} ${fs}px ${SF()}`;let tw=0;R.forEach(r=>{c.font=fnt(r);tw=Math.max(tw,c.measureText(r.t).width)});
const bw=tw+ind+pd*2,bh=R.length*lh+pd*2,top=p[0]==='t',bx=al==='r'?w-m-bw:al==='l'?m:(w-bw)/2,by=top?m:p==='c'?(h-bh)/2:h-m-bh;
const ex=u*.14,ey=top?h-m-ex-ms:m;
if(S.showCustom&&logoImg&&logoImg.complete&&logoImg.naturalWidth){const k=Math.min(ex*1.6/logoImg.naturalWidth,ex/logoImg.naturalHeight);c.drawImage(logoImg,m,ey,logoImg.naturalWidth*k,logoImg.naturalHeight*k)}
if(S.showQR&&qrCv)c.drawImage(qrCv,w-m-ex,ey,ex,ex);
if(S.showBC&&bcCv){const bw2=Math.min(w*.34,u*.5),bh2=bw2*bcCv.height/bcCv.width;c.drawImage(bcCv,(w-bw2)/2,top?h-m-bh2-ms:m,bw2,bh2)}
if(ms)c.drawImage(mapCv,/l$/.test(p)?w-ms:0,h-ms,ms,ms);
if(R.length){if(box){c.fillStyle=lk?lk[0]:`rgba(0,0,0,${S.bgOp/100})`;rr(c,bx,by,bw,bh,fs*.8);c.fill()}
const ta=S.talign==='auto'||!S.talign?((lk||S.icons&&!cl)?'l':al):({left:'l',right:'r',center:'c'}[S.talign]||'l');c.textBaseline='middle';c.textAlign=ta==='r'?'right':ta==='c'?'center':'left';const tx0=ta==='r'?bx+bw-pd:ta==='c'?bx+(bw+ind)/2:bx+pd+ind;c.fillStyle=c.strokeStyle=lk?lk[1]:S.color;
if(!box){c.shadowColor='#000b';c.shadowBlur=fs*.25;c.shadowOffsetY=fs*.05}
R.forEach((r,j)=>{const cy=by+pd+j*lh+lh/2;c.font=fnt(r);c.fillText(r.t,tx0,cy);if(r.ic&&S.icons&&!cl)icon(c,r.ic,bx+pd,cy-fs*.55,fs*1.1)})}
c.restore()}
function srcRect(src){const sw=src.videoWidth||src.width,sh=src.videoHeight||src.height;let cw=sw/zf,ch=sh/zf;const st=$('#stage'),ar=S.fill&&st&&st.clientHeight?st.clientWidth/st.clientHeight:0;if(ar){if(cw/ch>ar)cw=ch*ar;else ch=cw/ar}return{x:(sw-cw)/2,y:(sh-ch)/2,w:cw,h:ch}}
function frame(c,src,w,h,mir){const r=srcRect(src);c.save();if(mir){c.translate(w,0);c.scale(-1,1)}c.drawImage(src,r.x,r.y,r.w,r.h,0,0,w,h);c.restore()}

/* ---- kamera ---- */
const vid=$('#vid'),cv=$('#view'),cx=cv.getContext('2d');let stream,busy=false;
let torch=false,zf=1;
async function startCam(){stopCam();torch=false;$('#cFlash')&&$('#cFlash').classList.remove('on');let[a,b]=S.res.split('x').map(Number);const por=innerHeight>innerWidth,W=por?Math.min(a,b):Math.max(a,b),H=por?Math.max(a,b):Math.min(a,b),v={facingMode:S.facing,width:{ideal:W},height:{ideal:H}};
try{try{stream=await navigator.mediaDevices.getUserMedia({video:v,audio:S.cmode==='video'})}catch(e){stream=await navigator.mediaDevices.getUserMedia({video:v,audio:false})}vid.srcObject=stream;await vid.play()}catch(e){toast(t('Kamera tidak bisa diakses')+': '+e.message)}}
function loop(){requestAnimationFrame(loop);if(view!=='cam'||!vid.videoWidth)return;const r0=srcRect(vid),sc=Math.min(1,1280/Math.max(r0.w,r0.h)),w=Math.round(r0.w*sc),h=Math.round(r0.h*sc);cv.style.objectFit=S.fill?'cover':'contain';
if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}frame(cx,vid,w,h,S.facing==='user');stamp(cx,w,h);
if(S.grid){cx.strokeStyle='#fff6';cx.lineWidth=1;cx.beginPath();for(let i=1;i<3;i++){cx.moveTo(w*i/3,0);cx.lineTo(w*i/3,h);cx.moveTo(0,h*i/3);cx.lineTo(w,h*i/3)}cx.stroke()}}
const toBlob=(c,ty)=>new Promise(r=>c.toBlob(r,'image/'+(ty||S.out||'jpeg'),S.q/100));
async function ensureAssets(){if(S.sf!=='sys'&&document.fonts)try{await document.fonts.load(`700 20px "${S.sf}"`)}catch{}buildQR();buildBC()}
async function finish(c){await buildMap();await ensureAssets();const orig=S.keepOrig?await toBlob(c,'jpeg'):undefined;stamp(c.getContext('2d'),c.width,c.height);await saveMedia(await toBlob(c),'photo',orig)}
async function saveMedia(blob,type,orig){const d=now(),p=n=>String(n).padStart(2,'0'),ext=type==='video'?(blob.type.includes('mp4')?'mp4':'webm'):extOf(blob),
name=`${S.prefix||'IMG'}_${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${S.showIdx?'_'+S.idx:''}.${ext}`,
lbl=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
await tx('readwrite',s=>s.add({blob,orig,txt:lastRows.join(' '),name,type,lbl,ad:S.addr.split('\n')[0]||fmtCoord(),gps:S.mode==='gps',t:Date.now()}));if(S.autoDl)dl(blob,name);S.idx++;save();thumb()}
let rec=null,recI,recT;
function startRec(){if(!window.MediaRecorder)return toast('Perekaman tidak didukung browser ini');
const cs=cv.captureStream(30),str=new MediaStream([...cs.getVideoTracks(),...(stream?stream.getAudioTracks():[])]),mt=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x)),ch=[];
rec=new MediaRecorder(str,mt?{mimeType:mt,videoBitsPerSecond:5e6}:{});rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
rec.onstop=async()=>{clearInterval(recI);$('#recL').hidden=true;$('#shut').classList.remove('rc');const blob=new Blob(ch,{type:(rec&&rec.mimeType)||mt||'video/webm'});rec=null;await saveMedia(blob,'video');toast('Video tersimpan di galeri ✔')};
rec.start(1000);recT=Date.now();$('#shut').classList.add('rc');$('#recL').hidden=false;
recI=setInterval(()=>{const s=Math.floor((Date.now()-recT)/1000);$('#recL').textContent='● '+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},500)}
function flash(){const s=$('#stage');s.classList.add('flash');setTimeout(()=>s.classList.remove('flash'),350)}
async function shoot(){if(!vid.videoWidth)return;
if(S.cmode==='video'){rec?rec.stop():startRec();return}
if(busy)return;busy=true;const cd=$('#cd');for(let i=S.timer;i>0;i--){cd.hidden=false;cd.textContent=i;await sleep(1000)}cd.hidden=true;
const n=S.cmode==='burst'?S.burst:1;
for(let k=0;k<n;k++){const r0=srcRect(vid),w=Math.round(r0.w),h=Math.round(r0.h),c=document.createElement('canvas');c.width=w;c.height=h;frame(c.getContext('2d'),vid,w,h,S.mirror&&S.facing==='user');flash();await finish(c);if(k<n-1)await sleep(250)}
toast(n>1?n+' '+t('foto burst tersimpan')+' ✔':'Foto tersimpan di galeri ✔');busy=false}
async function toggleFlash(){const tr=stream&&stream.getVideoTracks()[0];if(!tr)return;const cap=tr.getCapabilities?tr.getCapabilities():{};if(!cap.torch)return toast('Flash tidak didukung di kamera ini');torch=!torch;try{await tr.applyConstraints({advanced:[{torch}]});$('#cFlash').classList.toggle('on',torch)}catch{torch=false;toast('Flash tidak didukung di kamera ini')}}
function dl(blob,name){if(window.CamStampAndroid){const r=new FileReader();r.onload=()=>window.CamStampAndroid.save(name,blob.type||'application/octet-stream',String(r.result).split(',')[1]||'');r.readAsDataURL(blob);return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#file').onchange=async e=>{const fs=[...e.target.files];let n=0;for(const f of fs){try{const im=await createImageBitmap(f,{imageOrientation:'from-image'}),sc=Math.min(1,4096/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);await finish(c);n++;toast(t('Memproses')+` ${n}/${fs.length}…`)}catch{toast(t('Gagal memproses')+' '+f.name)}}e.target.value='';if(n)toast(n+' '+t('foto distempel')+' ✔')};

/* ---- galeri (IndexedDB) ---- */
const db=new Promise((ok,no)=>{const r=indexedDB.open('camstamp',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=no});
const tx=async(m,f)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('p',m),r=f(t.objectStore('p'));t.oncomplete=()=>ok(r.result);t.onerror=no})};
const ic=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
let turl=null,urls=[],gtab='all',gq='',gdesc=true,cur=null,vurl=null;
const lblOf=p=>p.lbl||new Date(p.t).toISOString().slice(0,16).replace('T',' ');
async function recent(){const l=(await tx('readonly',s=>s.getAll())).reverse(),p=l[0];turl&&URL.revokeObjectURL(turl);turl=null;const th=$('#rTh');
if(!p){th.innerHTML=ic('image');$('#rDate').textContent='—';$('#rLoc').textContent=t('Belum ada foto');$('#rGps').textContent='';$('#rGps').className='gps dyn';return}
turl=URL.createObjectURL(p.blob);th.innerHTML=p.type==='video'?`<video src="${turl}#t=0.1" muted preload="metadata"></video>`:`<img src="${turl}" alt="">`;
$('#rDate').textContent=lblOf(p);$('#rLoc').textContent=p.ad||'—';$('#rGps').textContent=p.gps?t('GPS: Aktif'):t('Lokasi manual');$('#rGps').className='gps dyn'+(p.gps?' ok':'')}
const thumb=()=>recent();
async function gallery(){let l=await tx('readonly',s=>s.getAll());l.sort((a,b)=>gdesc?b.id-a.id:a.id-b.id);
l=l.filter(p=>(gtab==='all'||(p.type||'photo')===gtab)&&(!gq||(lblOf(p)+' '+(p.ad||'')+' '+(p.txt||'')+' '+p.name).toLowerCase().includes(gq)));
urls.forEach(u=>URL.revokeObjectURL(u));urls=l.map(p=>URL.createObjectURL(p.blob));
$('#gl').innerHTML=l.map((p,i)=>`<div class="ph" data-id="${p.id}">${p.type==='video'?`<video src="${urls[i]}#t=0.1" muted preload="metadata"></video><b class="vi">${ic('video')}</b>`:`<img src="${urls[i]}" alt="">`}<span class="lbl">${ic('camera')}${esc(lblOf(p))}</span></div>`).join('')||`<div class="empty" style="grid-column:1/-1">${esc(t('Belum ada foto. Ketuk tombol kamera.'))}</div>`;$('#gl').l=l}
$('#gl').onclick=e=>{const d=e.target.closest('.ph');if(!d)return;const p=$('#gl').l.find(x=>x.id==d.dataset.id);if(!p)return;cur=p;vurl&&URL.revokeObjectURL(vurl);vurl=URL.createObjectURL(p.blob);
$('#vbox').innerHTML=p.type==='video'?`<video src="${vurl}" controls playsinline></video>`:`<img src="${vurl}" alt="">`;$('#vt').textContent=lblOf(p);$('#vm').textContent=(p.ad||'')+' · '+p.name;$('#vPhoto').hidden=p.type==='video';openSheet('view')};
$('#vDl').onclick=()=>cur&&dl(cur.blob,cur.name);
$('#vSh').onclick=()=>{if(!cur)return;const f=new File([cur.blob],cur.name,{type:cur.blob.type});navigator.canShare&&navigator.canShare({files:[f]})?navigator.share({files:[f]}).catch(()=>{}):dl(cur.blob,cur.name)};
$('#vDel').onclick=async()=>{if(cur&&confirm(t('Hapus item ini?'))){await tx('readwrite',s=>s.delete(cur.id));closeSheet();cur=null;gallery();thumb()}};

/* ---- lokasi ---- */
let map,mk,rt;
function initMap(){if(!window.L){toast('Peta butuh internet saat pertama dibuka');return}
if(!map){map=L.map('map').setView([S.lat,S.lng],16);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
mk=L.marker([S.lat,S.lng],{draggable:true,icon:L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[0,0]})}).addTo(map);
mk.on('dragend',()=>{const q=mk.getLatLng();setLoc(q.lat,q.lng)});map.on('click',e=>setLoc(e.latlng.lat,e.latlng.lng))}
setTimeout(()=>{map.invalidateSize();map.setView([S.lat,S.lng])},60)}
function setLoc(lat,lng,o={}){S.lat=+lat;S.lng=+lng;if(!o.gps)S.mode='manual';if(o.addr!=null)S.addr=o.addr;syncLoc();save();buildMap();if(S.autoAddr&&o.addr==null)rev();else addPlace()}
function syncLoc(){$('#addr').value=S.addr;$('#lat').value=S.lat.toFixed(6);$('#lng').value=S.lng.toFixed(6);mk&&mk.setLatLng([S.lat,S.lng]);chips()}
function addrLines(r){const a=r.address||{},u=[];[(a.road||a.pedestrian||a.path||'')+(a.house_number?' '+a.house_number:''),a.village||a.suburb,a.city_district||a.town,a.county||a.city||a.municipality,a.state].forEach(x=>x&&x.trim()&&!u.includes(x)&&u.push(x));return(u.length?u:(r.display_name||'').split(', ').slice(0,4)).join('\n')}
function rev(){clearTimeout(rt);rt=setTimeout(async()=>{try{const r=await(await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=${S.lang}&lat=${S.lat}&lon=${S.lng}`)).json();if(r.error)return;S.addr=addrLines(r);syncLoc();addPlace();save()}catch{toast('Alamat otomatis butuh internet — isi manual')}},700)}
function addPlace(){if(S.mode!=='manual')return;const k=x=>x.toFixed(5),i=S.places.findIndex(p=>k(p.lat)==k(S.lat)&&k(p.lng)==k(S.lng)),old=i>=0?S.places.splice(i,1)[0]:{};
S.places.unshift({n:S.addr.split('\n')[0]||fmtCoord()||'Titik',lat:S.lat,lng:S.lng,a:S.addr,fav:old.fav});let n=0;S.places=S.places.filter(p=>p.fav||++n<=15);renderPlaces();save()}
function renderPlaces(){$('#places').innerHTML=S.places.map((p,i)=>`<div class="pl"><span data-go="${i}">${esc(p.n)}<small>${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}</small></span><b data-fav="${i}">${p.fav?'⭐':'☆'}</b><b data-del="${i}">✕</b></div>`).join('')||'<small>'+t('Belum ada tempat. Pilih titik di peta.')+'</small>'}
$('#places').onclick=e=>{const t=e.target.closest('[data-go],[data-fav],[data-del]');if(!t)return;const d=t.dataset;
if(d.go!=null){const p=S.places[d.go];setLoc(p.lat,p.lng,{addr:p.a});map&&map.setView([p.lat,p.lng],17)}
else if(d.fav!=null){S.places[d.fav].fav=!S.places[d.fav].fav;save();renderPlaces()}else{S.places.splice(d.del,1);save();renderPlaces()}};
$('#addr').oninput=e=>{S.addr=e.target.value;save();chips()};
$('#bll').onclick=()=>{let a=$('#lat').value,b=$('#lng').value;if(a.includes(',')){[a,b]=a.split(',')}a=parseFloat(a);b=parseFloat(b);if(isNaN(a)||isNaN(b)||Math.abs(a)>90||Math.abs(b)>180)return toast('Koordinat tidak valid');setLoc(a,b);map&&map.setView([a,b],17)};
$('#bq').onclick=async()=>{const q=$('#q').value.trim();if(!q)return;try{const r=await(await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q='+encodeURIComponent(q))).json();$('#res').innerHTML=r.map((x,i)=>`<div class="pl" data-i="${i}">${esc(x.display_name)}</div>`).join('')||'<small>'+t('Tidak ditemukan')+'</small>';$('#res').r=r}catch{toast('Pencarian butuh internet')}};
$('#q').onkeydown=e=>e.key==='Enter'&&$('#bq').click();
$('#res').onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;const x=$('#res').r[i];setLoc(+x.lat,+x.lon);map&&map.setView([x.lat,x.lon],17);$('#res').innerHTML=''};
let last;function gps(){S.mode='gps';last=null;save();navigator.geolocation.getCurrentPosition(p=>{setLoc(p.coords.latitude,p.coords.longitude,{gps:true});map&&map.setView([S.lat,S.lng],17);toast('GPS aktif ✔')},()=>toast('GPS tidak aktif — pilih lokasi lewat peta'),{enableHighAccuracy:true,timeout:15000})}
$('#bgps').onclick=gps;
navigator.geolocation&&navigator.geolocation.watchPosition(p=>{if(S.mode!=='gps')return;const a=p.coords.latitude,b=p.coords.longitude;if(last&&Math.hypot(a-last[0],b-last[1])<.0002)return;last=[a,b];setLoc(a,b,{gps:true})},()=>{},{enableHighAccuracy:true,maximumAge:5000});

/* ---- waktu ---- */
function fillFmt(){$$('[data-k=fmt]').forEach(s=>{s.innerHTML=[8,9,0,1,2,3,4,5,6,7].map(i=>`<option value="${i}">${fmtDate(now(),i,S.lang)}</option>`).join('');s.value=S.fmt})}
function syncTime(){$$('[name=tm]').forEach(r=>r.checked=r.value===S.tmode);$('#tin').value=locStr(S.tmode==='live'?Date.now():now().getTime());chips()}
function setCustom(ms){S.tmode='custom';S.tbase=ms;S.tset=Date.now();save();syncTime()}
$$('[name=tm]').forEach(r=>r.onchange=()=>{if(r.value==='live'){S.tmode='live';save();syncTime()}else setCustom(now().getTime())});
$('#tin').onchange=e=>{const v=new Date(e.target.value).getTime();if(!isNaN(v))setCustom(v)};
$$('[data-add]').forEach(b=>b.onclick=()=>setCustom(now().getTime()+ +b.dataset.add));
function chips(){const a=(S.addr.split('\n')[0]||'').slice(0,24)||fmtCoord();$('#cLoc').innerHTML=ic('pin')+esc(t(S.mode==='gps'?'GPS':'Manual')+' · '+a);$('#cTime').innerHTML=ic('clock')+esc(t(S.tmode==='live'?'Live':'Kustom')+' · '+fmtDate(now(),1,S.lang))}

/* ---- UI umum ---- */
let view='home';
const EN={'Selamat pagi':'Good morning','Selamat siang':'Good afternoon','Selamat sore':'Good evening','Selamat malam':'Good night','Foto dengan Timestamp lebih mudah & profesional':'Photos with timestamps, easier & professional','Ambil Foto':'Take Photo','Pilih dari Galeri':'Pick from Gallery','Pengaturan Waktu & Tanggal':'Time & Date Settings','Lokasi (GPS)':'Location (GPS)','Stempel Logo/Custom':'Logo/Custom Stamp','Fitur Utama':'Main Features','Ambil Foto + Stamp':'Take Photo + Stamp','Pilih & Edit Foto':'Pick & Edit Photo','Video + Stamp':'Video + Stamp','Buat QR & Stamp':'Create QR & Stamp','Foto Terbaru':'Recent Photos','Lihat Semua':'See All','Pengaturan Cepat':'Quick Settings','Format Tanggal':'Date Format','Foto':'Photo','Video':'Video','Burst':'Burst','Gaya':'Style','Opsi':'Options','Galeri':'Gallery','Semua':'All','Cari tanggal / lokasi…':'Search date / location…','Pengaturan':'Settings','Setelan':'Settings','Beranda':'Home','Lokasi':'Location','Waktu':'Time','Umum':'General','Tampilkan Lokasi (GPS)':'Show Location (GPS)','Stempel Logo':'Logo Stamp','Pilih Logo':'Choose Logo','Kualitas Gambar':'Image Quality','Tinggi':'High','Sedang':'Medium','Rendah':'Low','Tampilan':'Appearance','Bahasa':'Language','Font aplikasi':'App font','Sistem':'System','Tema Aplikasi':'App Theme','Edit Stempel':'Edit Stamp','Gaya & posisi stempel':'Stamp style & position','Opsi kamera':'Camera options','Tentang Aplikasi':'About App','Pilih Style':'Choose Style','Opsi Tambahan':'Extra Options','Tanggal & Waktu':'Date & Time','Mini peta':'Mini map','Kode QR':'QR code','Isi QR (kosong = tautan peta lokasi)':'QR content (empty = location map link)','Logo / Teks Custom':'Logo / Custom Text','Teks custom: catatan / proyek / nama petugas':'Custom text: note / project / officer name','Pilih logo':'Choose logo','Hapus logo':'Remove logo','Atur lokasi':'Set location','Atur waktu':'Set time','Lanjutan':'Advanced','Simpan':'Save','Unduh':'Download','Bagikan':'Share','Hapus':'Delete',
'Polos':'Plain','Kaca':'Glass','Putih':'White','Biru':'Blue','Ungu':'Purple','Hijau':'Green','Oranye':'Orange','Hitam':'Black','Terang':'Light','Gelap':'Dark','Sunset':'Sunset',
'Cari alamat / tempat…':'Search address / place…','Cari':'Search','Pakai GPS saya (live)':'Use my GPS (live)','Alamat otomatis dari titik peta':'Auto address from map point','Alamat — bisa diedit. 1 baris = 1 baris di foto':'Address — editable. 1 line = 1 line on photo','Ketuk peta atau geser pin. Tempel “lat, lng” di kolom Lat juga bisa.':'Tap the map or drag the pin. You can also paste “lat, lng” into Lat.','Riwayat & favorit (tersimpan otomatis)':'History & favorites (auto-saved)','Waktu terus berjalan':'Keep clock running','−1 hari':'−1 day','−1 jam':'−1 hour','+1 jam':'+1 hour','+1 hari':'+1 day','Bahasa tanggal':'Date language','Tampilkan waktu':'Show time','Kustom':'Custom','Style':'Style','Font stempel':'Stamp font','Warna teks':'Text color','Ukuran teks':'Text size','Posisi':'Position','Kanan bawah':'Bottom right','Tengah bawah':'Bottom center','Kiri bawah':'Bottom left','Kanan atas':'Top right','Tengah atas':'Top center','Kiri atas':'Top left','Tengah':'Center','Latar teks':'Text background','Ikon pada stempel':'Icons on stamp','Gaya peta':'Map style','Zoom peta':'Map zoom','Koordinat':'Coordinates','Desimal':'Decimal','Derajat-menit-detik':'Degrees-minutes-seconds','Pendek':'Short','Sembunyikan':'Hide','Nomor urut foto':'Photo serial number','Garis bantu':'Grid lines','Cermin kamera depan':'Mirror front camera','Resolusi':'Resolution','Maks 4:3 (12MP)':'Max 4:3 (12MP)','Kualitas JPEG':'JPEG quality','Mati':'Off','3 detik':'3 seconds','5 detik':'5 seconds','10 detik':'10 seconds','Jumlah foto burst':'Burst photo count','Unduh otomatis tiap jepret':'Auto-download each shot','Awalan nama file':'File name prefix','Reset nomor urut':'Reset serial number','Ekspor pengaturan':'Export settings','Impor':'Import','Reset semua pengaturan':'Reset all settings','Semua perubahan peta, waktu, dan gaya tersimpan otomatis di perangkat.':'All map, time and style changes are auto-saved on this device.',
'Kamera tidak bisa diakses':'Camera unavailable (needs HTTPS & camera permission)','Memproses':'Processing','Gagal memproses':'Failed to process','foto distempel':'photos stamped','Foto tersimpan di galeri ✔':'Photo saved to gallery ✔','Video tersimpan di galeri ✔':'Video saved to gallery ✔','foto burst tersimpan':'burst photos saved','Perekaman tidak didukung browser ini':'Recording is not supported by this browser','Flash tidak didukung di kamera ini':'Flash is not supported on this camera','Peta butuh internet saat pertama dibuka':'Map needs internet on first load','Alamat otomatis butuh internet — isi manual':'Auto address needs internet — fill manually','Koordinat tidak valid':'Invalid coordinates','Pencarian butuh internet':'Search needs internet','Tidak ditemukan':'Not found','GPS aktif ✔':'GPS on ✔','GPS tidak aktif — pilih lokasi lewat peta':'GPS unavailable — pick a location on the map','Nomor urut direset':'Serial number reset','File tidak valid':'Invalid file','Hapus item ini?':'Delete this item?','Reset semua pengaturan? (galeri tidak dihapus)':'Reset all settings? (gallery is kept)','Belum ada tempat. Pilih titik di peta.':'No places yet. Pick a point on the map.','Belum ada foto':'No photos yet','Belum ada foto. Ketuk tombol kamera.':'No photos yet. Tap the camera button.','GPS: Aktif':'GPS: Active','Lokasi manual':'Manual location','Logo tersimpan ✔':'Logo saved ✔','Tersimpan ✔':'Saved ✔','Terbaru dulu':'Newest first','Terlama dulu':'Oldest first','Preset Saya':'My Presets','Simpan preset':'Save preset','Backup preset':'Backup presets','Restore preset':'Restore presets','Belum ada preset':'No presets yet','Nama preset?':'Preset name?','Preset diterapkan ✔':'Preset applied ✔','Preset tersimpan ✔':'Preset saved ✔','Preset dipulihkan ✔':'Presets restored ✔','Template Stempel':'Stamp Template','Template':'Template','Tanpa template':'No template','Kunjungan Toko':'Store Visit','Absensi':'Attendance','Survey / Proyek':'Survey / Project','Nama Toko':'Store Name','Kode Toko':'Store Code','Nama Petugas':'Officer Name','Tujuan Kunjungan':'Visit Purpose','Nama':'Name','Jabatan':'Position','Status (Masuk/Pulang)':'Status (In/Out)','Proyek':'Project','Pekerjaan':'Task','Petugas':'Officer','Kunjungan rutin':'Routine visit','Penagihan':'Collection','Pengiriman barang':'Delivery','Survey':'Survey','Display/Merchandising':'Display/Merchandising','Lainnya':'Other','Masuk':'In','Pulang':'Out','Watermark':'Watermark','Teks watermark (mis. nama perusahaan)':'Watermark text (e.g. company name)','Mode watermark':'Watermark mode','Tanpa':'None','Tengah (besar)':'Center (large)','Ulang (pola)':'Tiled (pattern)','Transparansi':'Opacity','Barcode':'Barcode','Isi barcode (kosong = nomor urut)':'Barcode content (empty = serial no.)','Edit':'Edit','Ekspor':'Export','Edit Foto':'Edit Photo','Putar':'Rotate','Balik':'Flip','Asli':'Original','Kecerahan':'Brightness','Kontras':'Contrast','Saturasi':'Saturation','Terapkan stempel ulang':'Re-apply stamp','Simpan sebagai baru':'Save as new','Timpa':'Overwrite','Reset':'Reset','Hitam Putih':'B&W','Sepia':'Sepia','Cerah':'Vivid','Dingin':'Cool','Hangat':'Warm','Format simpan':'Save format','Simpan foto asli (untuk edit & stempel ulang)':'Keep original photo (for edit & re-stamp)','Pratinjau layar penuh (hasil foto dipotong sesuai layar)':'Full-screen preview (photo cropped to screen)','Klasik':'Classic','Abu':'Gray','Putih':'White','Navy':'Navy','Rata teks':'Text align','Otomatis':'Auto','Kiri':'Left','Kanan':'Right','Ukuran peta':'Map size','Margin':'Margin','Satelit':'Satellite','DD (desimal)':'DD (decimal)','DMS (derajat-menit-detik)':'DMS (deg-min-sec)','DDM (derajat-menit desimal)':'DDM (deg-decimal min)'};
const t=s=>S.ui==='en'&&EN[s]||s;
const THEMES={putih:['#2f4a6d','#7b9cc6'],abu:['#4b5563','#9aa3af'],biru:['#3b6fd4','#8db4ef'],hitam:['#0d0e11','#3a3f4b'],navy:['#0b1220','#7ea6e8']};
const FONTS={sys:'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',Poppins:'sans-serif',Montserrat:'sans-serif',Inter:'sans-serif',Nunito:'sans-serif','Space Grotesk':'sans-serif',Oswald:'sans-serif','Bebas Neue':'sans-serif','Playfair Display':'serif',Pacifico:'cursive','Roboto Mono':'monospace','Courier New':'monospace'};
const stack=k=>k==='sys'||!FONTS[k]?FONTS.sys:`"${k}",${FONTS[k]}`,SF=()=>stack(S.sf);
const LNAME={klasik:'Klasik',plain:'Polos',glass:'Kaca',white:'Putih',blue:'Biru',purple:'Ungu',green:'Hijau',orange:'Oranye',black:'Hitam'};
const LCOL={klasik:['#3a3f4b','#fff'],plain:['#2a2a3c','#fff'],glass:['#1e1b3a','#fff'],white:['#fff','#14142a'],blue:['#2563eb','#fff'],purple:['#7c5cff','#fff'],green:['#16a34a','#fff'],orange:['#f97316','#fff'],black:['#000','#fff']};
function loadFont(k){if(k!=='sys'&&document.fonts)['400','700'].forEach(w=>document.fonts.load(`${w} 20px "${k}"`).catch(()=>{}))}
function fillSel(){$$('[data-k=uf],[data-k=sf]').forEach(s=>{s.innerHTML=Object.keys(FONTS).map(k=>`<option value="${k}">${k==='sys'?esc(t('Sistem')):k}</option>`).join('');s.value=S[s.dataset.k]});
$$('[data-k=tpl]').forEach(s=>{s.innerHTML=Object.keys(TPL).map(k=>`<option value="${k}">${esc(t(TPL[k].n))}</option>`).join('');s.value=S.tpl});$$('[data-k=look]').forEach(s=>{s.innerHTML=Object.keys(LNAME).map(k=>`<option value="${k}">${esc(t(LNAME[k]))}</option>`).join('');s.value=S.look})}
function applyFonts(){document.documentElement.style.setProperty('--ui',stack(S.uf));loadFont(S.uf);loadFont(S.sf)}
function applyTheme(){if(!THEMES[S.theme])S.theme='putih';document.documentElement.dataset.theme=S.theme;$('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}
function renderThemes(){$('#themes').innerHTML=Object.entries(THEMES).map(([k,[a,b]])=>`<button class="th${k===S.theme?' on':''}" data-th="${k}"><i style="background:linear-gradient(135deg,${a},${b})">${k===S.theme?ic('check'):''}</i><small>${esc(t(k[0].toUpperCase()+k.slice(1)))}</small></button>`).join('')}
function applyLang(){document.documentElement.lang=S.ui;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
ns.forEach(n=>{const p=n.parentElement;if(!p||/SCRIPT|STYLE/.test(p.tagName)||p.closest('.dyn'))return;const m=n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!m[2])return;n.__o??=m[2];n.nodeValue=m[1]+t(n.__o)+m[3]});
$$('[placeholder]').forEach(e=>{e.dataset.p0??=e.placeholder;e.placeholder=t(e.dataset.p0)});
fillSel();fillFmt();syncBind();renderThemes();renderPlaces();renderLooks();renderTpl();renderPresets();recent();if(view==='gal')gallery();tick()}
function syncBind(){$$('[data-k]').forEach(el=>{const k=el.dataset.k;if(el.type==='checkbox')el.checked=!!S[k];else if(el.value!==String(S[k]))el.value=S[k]})}
function hook(k){if(view==='edit')drawEdit();if(k==='ui'){S.lang=S.ui;save();applyLang();syncTime()}if(k==='uf'||k==='sf')applyFonts();if(k==='showQR'||k==='qrText')buildQR();if(k==='look'){if(S.look==='klasik')klasikBundle();renderLooks()}if(k==='tpl')renderTpl();if(k==='showBC'||k==='bcText')buildBC();syncBind()}
function drawMini(){}
function tick(){chips();buildQR();buildBC();const d=now(),h=new Date().getHours();
if(view==='home'){$('#greet').textContent=t(h>=4&&h<11?'Selamat pagi':h>=11&&h<15?'Selamat siang':h>=15&&h<18?'Selamat sore':'Selamat malam');
$('#tTime').textContent=fmtDate(d,6,S.lang);$('#tLoc').textContent=S.addr.split('\n')[0]||fmtCoord()||'—';$('#tStyle').textContent=t(LNAME[S.look]||'Polos')}
if(view==='edit')drawEdit()}
function stopCam(){if(rec&&rec.state!=='inactive')rec.stop();stream&&stream.getTracks().forEach(x=>x.stop());vid.srcObject=null}
function renderModes(){$$('.modes [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===S.cmode));$('#shut').classList.toggle('vid',S.cmode==='video')}
function go(n){if(view==='cam'&&n!=='cam')stopCam();view=n;$$('.view').forEach(v=>v.hidden=v.id!=='v-'+n);$('#tabs').hidden=n==='cam'||n==='edit';
$$('#tabs [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===n));syncBind();
if(n==='cam'){renderModes();startCam()}if(n==='home'){recent();tick()}if(n==='gal')gallery();if(n==='edit'){renderLooks();renderTpl();renderPresets();loadEd().then(drawEdit);drawEdit()}$$('.scroll').forEach(s=>s.scrollTop=0)}
function openSheet(id){$$('.panel').forEach(p=>p.hidden=p.id!=='p-'+id);$('#sheet').hidden=false;syncBind();if(id==='loc'){syncLoc();renderPlaces();initMap()}if(id==='time'){fillFmt();syncTime()}}
const closeSheet=()=>$('#sheet').hidden=true;
/* ---- edit stempel ---- */
let edImg=null;
async function loadEd(){const l=await tx('readonly',s=>s.getAll()),p=[...l].reverse().find(x=>(x.type||'photo')==='photo');edImg=p?await createImageBitmap(p.blob).catch(()=>null):null}
function drawEdit(){const c=$('#pvE');if(!c)return;const w=c.width=960,h=c.height=720,g=c.getContext('2d');
if(edImg){const k=Math.max(w/edImg.width,h/edImg.height);g.drawImage(edImg,(w-edImg.width*k)/2,(h-edImg.height*k)/2,edImg.width*k,edImg.height*k)}
else{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b3a52');gr.addColorStop(.6,'#6f8fb8');gr.addColorStop(1,'#1b2638');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#ffffff18';g.beginPath();g.arc(w*.7,h*.32,h*.16,0,7);g.fill();g.fillStyle='#00000030';g.beginPath();g.moveTo(0,h);g.lineTo(w*.3,h*.55);g.lineTo(w*.55,h);g.fill();g.beginPath();g.moveTo(w*.35,h);g.lineTo(w*.75,h*.5);g.lineTo(w,h);g.fill()}
stamp(g,w,h)}
function renderLooks(){const d=fmtDate(now(),8,'en').split(' ');$('#looks').innerHTML=Object.keys(LNAME).map(k=>`<button class="lk${S.look===k?' on':''}" data-lk="${k}" style="background:${LCOL[k][0]};color:${LCOL[k][1]}">${ic('camera')}<span>${d[0]}<br>${d[1]}</span><small>${esc(t(LNAME[k]))}</small></button>`).join('')}
$('#looks').onclick=e=>{const b=e.target.closest('[data-lk]');if(!b)return;S.look=b.dataset.lk;if(S.look==='klasik')klasikBundle();save();renderLooks();drawEdit();syncBind()};
$('#bAllLooks').onclick=()=>$('#looks').classList.toggle('all');
const saved=()=>{toast('Tersimpan ✔');go('home')};$('#bSaveE').onclick=saved;$('#bSave2').onclick=saved;
$$('.logob').forEach(b=>b.onclick=()=>$('#flogo').click());
$('#flogo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const im=await createImageBitmap(f),k=Math.min(1,256/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.logo=c.toDataURL('image/png');S.showCustom=true;save();loadLogo();syncBind();toast('Logo tersimpan ✔')}catch{toast('File tidak valid')}e.target.value=''};
$('#bLogoX').onclick=()=>{S.logo='';save();loadLogo();if(view==='edit')drawEdit()};
/* ---- event umum ---- */
$('#sheet').onclick=e=>{if(e.target.id==='sheet')closeSheet()};$$('.x').forEach(b=>b.onclick=closeSheet);
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$$('[data-o]').forEach(b=>b.onclick=()=>openSheet(b.dataset.o));
$$('[data-cm]').forEach(b=>b.onclick=()=>{S.cmode=b.dataset.cm;save();go('cam')});$('#fQR').onclick=()=>{S.showQR=true;save();buildQR();go('edit')};
$$('.modes [data-m]').forEach(b=>b.onclick=()=>{const was=S.cmode;S.cmode=b.dataset.m;save();renderModes();if((was==='video')!==(S.cmode==='video'))startCam()});
$('#cZoom').onclick=()=>{zf=zf>=3?1:zf+1;$('#cZoom').textContent=zf+'x'};$('#cFlash').onclick=toggleFlash;
$('#bFlip').onclick=()=>{S.facing=S.facing==='user'?'environment':'user';save();startCam()};$('#shut').onclick=shoot;$$('.imp').forEach(b=>b.onclick=()=>$('#file').click());
$$('[data-gt]').forEach(b=>b.onclick=()=>{gtab=b.dataset.gt;$$('[data-gt]').forEach(x=>x.classList.toggle('on',x===b));gallery()});
$('#bSearch').onclick=()=>{$('#gsr').hidden=!$('#gsr').hidden;if(!$('#gsr').hidden)$('#gsi').focus()};$('#gsi').oninput=e=>{gq=e.target.value.toLowerCase();gallery()};
$('#bFilter').onclick=()=>{gdesc=!gdesc;toast(gdesc?'Terbaru dulu':'Terlama dulu');gallery()};
$('#themes').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;S.theme=b.dataset.th;save();applyTheme();renderThemes()};
function bind(){$$('[data-k]').forEach(el=>{const k=el.dataset.k;
el.oninput=el.onchange=()=>{S[k]=el.type==='checkbox'?el.checked:el.dataset.n!=null?+el.value:el.value;save();if(k==='mapStyle'||k==='mapZoom')buildMap();if(k==='res'&&view==='cam')startCam();if(k==='lang'||k==='fmt')fillFmt();if(k==='autoAddr'&&S.autoAddr)rev();chips();hook(k)}});syncBind()}
$('#rIdx').onclick=()=>{S.idx=1;save();toast('Nomor urut direset')};
$('#bExp').onclick=()=>dl(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),'camstamp-pengaturan.json');
$('#bJson').onclick=()=>$('#fjson').click();
$('#fjson').onchange=async e=>{try{S={...DEF,...JSON.parse(await e.target.files[0].text())};save();location.reload()}catch{toast('File tidak valid')}};
$('#bReset').onclick=()=>{if(confirm(t('Reset semua pengaturan? (galeri tidak dihapus)'))){localStorage.removeItem(KEY);location.reload()}};

$$('ico').forEach(e=>e.outerHTML=ic(e.getAttribute('n')));
fillSel();applyTheme();renderThemes();applyFonts();fillFmt();bind();loadLogo();buildQR();buildBC();syncTime();buildMap();loop();setInterval(tick,1000);applyLang();renderModes();go('home');
if(S.mode==='gps')gps();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!window.CamStampAndroid)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---- fitur tambahan: template, preset, editor, ekspor ---- */
function renderTpl(){const T=TPL[S.tpl]||TPL.none;$('#tplF').innerHTML=T.f.map(([k,l,o])=>{const key=S.tpl+'.'+k,v=S.tv[key]||'';return o?`<label class="row"><span>${esc(t(l))}</span><select data-tf="${key}"><option value=""></option>${o.map(x=>`<option value="${esc(x)}"${v===x?' selected':''}>${esc(t(x))}</option>`).join('')}</select></label>`:`<label class="row"><span>${esc(t(l))}</span><input data-tf="${key}" value="${esc(v)}"></label>`}).join('')}
$('#tplF').oninput=$('#tplF').onchange=e=>{const k=e.target.dataset.tf;if(!k)return;S.tv[k]=e.target.value;save();if(view==='edit')drawEdit()};
const PKEYS=['look','color','size','pos','bgOp','icons','showMap','mapStyle','mapZoom','coord','fmt','lang','showTime','showAddr','showCustom','showQR','qrText','showBC','bcText','showIdx','note','tpl','tv','wm','wmMode','wmOp','sf','logo','mapSize','margin','talign'];
function renderPresets(){$('#presets').innerHTML=S.presets.map((p,i)=>`<span class="pc"><b data-pa="${i}">${esc(p.name)}</b><i data-pd="${i}">${ic('x')}</i></span>`).join('')||`<small>${esc(t('Belum ada preset'))}</small>`}
$('#presets').onclick=e=>{const a=e.target.closest('[data-pa]'),d=e.target.closest('[data-pd]');if(a)applyPreset(+a.dataset.pa);else if(d){S.presets.splice(+d.dataset.pd,1);save();renderPresets()}};
$('#bPSave').onclick=()=>{const name=(prompt(t('Nama preset?'))||'').trim();if(!name)return;const data={};PKEYS.forEach(k=>data[k]=JSON.parse(JSON.stringify(S[k]===undefined?null:S[k])));const i=S.presets.findIndex(p=>p.name===name);i>=0?S.presets[i]={name,data}:S.presets.push({name,data});save();renderPresets();toast('Preset tersimpan ✔')};
function applyPreset(i){const p=S.presets[i];if(!p)return;Object.assign(S,JSON.parse(JSON.stringify(p.data)));save();loadLogo();qrKey='';buildQR();buildBC();applyFonts();fillSel();fillFmt();syncBind();renderLooks();renderTpl();drawEdit();toast('Preset diterapkan ✔')}
$('#bPBk').onclick=()=>dl(new Blob([JSON.stringify({app:'camstamp-presets',presets:S.presets},null,1)],{type:'application/json'}),'camstamp-preset-backup.json');
$('#bPRs').onclick=()=>$('#fpre').click();
$('#fpre').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.app!=='camstamp-presets'||!Array.isArray(j.presets))throw 0;j.presets.forEach(p=>{if(!p||!p.name||!p.data)return;const i=S.presets.findIndex(x=>x.name===p.name);i>=0?S.presets[i]=p:S.presets.push(p)});save();renderPresets();toast('Preset dipulihkan ✔')}catch{toast('File tidak valid')}e.target.value=''};
/* editor foto */
let E=null;const CROPS=['orig','1:1','4:3','3:4','16:9','9:16'],FLT={none:'',bw:'grayscale(1)',sepia:'sepia(.85)',vivid:'saturate(1.5) contrast(1.1)',cool:'hue-rotate(18deg) saturate(1.1)',warm:'sepia(.3) saturate(1.25)'};
function resetEd(){Object.assign(E,{rot:0,flip:false,crop:'orig',b:0,c:0,s:0,flt:'none'});$('#edB').value=$('#edC').value=$('#edSat').value=0;$('#cropL').textContent=t('Asli');$$('[data-fl]').forEach(x=>x.classList.toggle('on',x.dataset.fl==='none'))}
async function openEd(){if(!cur||cur.type==='video')return;await buildMap();E={rec:cur,src:await createImageBitmap(cur.orig||cur.blob),hasO:!!cur.orig};resetEd();$('#edSr').hidden=!E.hasO;$('#edS').checked=true;openSheet('ed');edDraw()}
function edBase(maxD,nostamp){const im=E.src,w=im.width,h=im.height,r=E.rot%2,rw=r?h:w,rh=r?w:h,ar={orig:0,'1:1':1,'4:3':4/3,'3:4':3/4,'16:9':16/9,'9:16':9/16}[E.crop];let cw=rw,ch=rh;if(ar){if(rw/rh>ar)cw=rh*ar;else ch=rw/ar}
const k=Math.min(1,maxD/Math.max(cw,ch)),c=document.createElement('canvas');c.width=Math.round(cw*k);c.height=Math.round(ch*k);const g=c.getContext('2d');
g.filter=`brightness(${100+E.b}%) contrast(${100+E.c}%) saturate(${100+E.s}%) ${FLT[E.flt]}`;g.translate(c.width/2,c.height/2);g.rotate(E.rot*Math.PI/2);if(E.flip)g.scale(-1,1);g.drawImage(im,-w*k/2,-h*k/2,w*k,h*k);g.setTransform(1,0,0,1,0,0);g.filter='none';
if(E.hasO&&!nostamp&&$('#edS').checked)stamp(g,c.width,c.height);return c}
function edDraw(){if(!E)return;const c=edBase(900),o=$('#edc');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0)}
async function edSave(rep){if(!E)return;await buildMap();await ensureAssets();const blob=await toBlob(edBase(4096)),r=E.rec,orig=E.hasO?await toBlob(edBase(4096,true),'jpeg'):undefined,ext=extOf(blob);
if(rep)await tx('readwrite',s=>s.put({...r,blob,orig,name:r.name.replace(/\.\w+$/,'.'+ext)}));else{const{id,...rest}=r;await tx('readwrite',s=>s.add({...rest,blob,orig,t:Date.now(),name:r.name.replace(/\.\w+$/,'_edit.'+ext)}))}
toast('Tersimpan ✔');closeSheet();E=null;cur=null;gallery();thumb()}
$('#vEd').onclick=openEd;$('#edSave').onclick=()=>edSave(false);$('#edRep').onclick=()=>edSave(true);$('#edS').onchange=edDraw;
$$('[data-ed]').forEach(b=>b.onclick=()=>{if(!E)return;const a=b.dataset.ed;if(a==='rot')E.rot=(E.rot+1)%4;if(a==='flip')E.flip=!E.flip;if(a==='crop'){E.crop=CROPS[(CROPS.indexOf(E.crop)+1)%CROPS.length];$('#cropL').textContent=E.crop==='orig'?t('Asli'):E.crop}if(a==='reset')resetEd();edDraw()});
['edB','edC','edSat'].forEach(id=>$('#'+id).oninput=()=>{if(!E)return;E.b=+$('#edB').value;E.c=+$('#edC').value;E.s=+$('#edSat').value;edDraw()});
$$('[data-fl]').forEach(b=>b.onclick=()=>{if(!E)return;E.flt=b.dataset.fl;$$('[data-fl]').forEach(x=>x.classList.toggle('on',x===b));edDraw()});
/* ekspor */
async function exportAs(f){if(!cur||cur.type==='video')return;const im=await createImageBitmap(cur.blob),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);const b=await toBlob(c,f);dl(b,cur.name.replace(/\.\w+$/,'.'+extOf(b)))}
$$('[data-ex]').forEach(b=>b.onclick=()=>exportAs(b.dataset.ex));
function klasikBundle(){Object.assign(S,{icons:false,coord:3,fmt:0,size:3,showMap:true,mapSize:30,margin:1.5,talign:'auto',bgOp:0,showAddr:true,showTime:true});fillFmt();save();syncBind()}
