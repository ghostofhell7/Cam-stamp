const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='camstamp.v1';
const DEF={pos:'br',size:2,color:'#ffffff',bgOp:0,fmt:0,lang:'en',showTime:true,showAddr:true,showMap:true,mapStyle:'dark',mapZoom:17,coord:0,note:'',showIdx:false,idx:1,prefix:'IMG',res:'4032x3024',q:92,timer:0,autoDl:false,mirror:true,grid:false,facing:'environment',mode:'gps',lat:-6.1754,lng:106.8272,addr:'',autoAddr:true,tmode:'live',tbase:0,tset:0,trun:true,places:[],ui:'id',theme:'aurora',uf:'sys',sf:'sys'};
let S;try{S={...DEF,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{S={...DEF}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const MS={en:'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),id:'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ')};
const ML={en:'January February March April May June July August September October November December'.split(' '),id:'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')};
const DN={en:'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),id:'Minggu Senin Selasa Rabu Kamis Jumat Sabtu'.split(' ')};
const now=()=>new Date(S.tmode==='live'?Date.now():S.trun?S.tbase+Date.now()-S.tset:S.tbase);
function fmtDate(d,f,l){const p=(n,z=2)=>String(n).padStart(z,'0'),D=d.getDate(),M=d.getMonth(),Y=d.getFullYear(),T=`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,o=-d.getTimezoneOffset(),z='GMT'+(o<0?'-':'+')+p(Math.floor(Math.abs(o)/60))+':'+p(Math.abs(o)%60),ms=MS[l][M],ml=ML[l][M];
return[`${D} ${ms} ${Y} ${T}`,`${p(D)}/${p(M+1)}/${Y} ${T.slice(0,5)}`,`${DN[l][d.getDay()]}, ${D} ${ml} ${Y} ${T}`,`${p(D)}/${p(M+1)}/${Y} ${T}`,`${D} ${ms} ${Y}`,`${D} ${ms} ${Y} ${T} ${z}`,T,`${D} ${ms} ${Y} ${T}.${p(d.getMilliseconds(),3)}`][f]||''}
const locStr=ms=>new Date(ms-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,19);
function dms(v,a,b){const x=Math.abs(v),d=Math.floor(x),m=Math.floor((x-d)*60),s=((x-d)*60-m)*60;return`${d}°${m}'${s.toFixed(2)}"${v<0?b:a}`}
function fmtCoord(){const{lat:a,lng:b,coord:c}=S;if(c==3)return'';if(c==1)return dms(a,'N','S')+' '+dms(b,'E','W');const k=c==0?6:4;return`${Math.abs(a).toFixed(k)}${a<0?'S':'N'} ${Math.abs(b).toFixed(k)}${b<0?'W':'E'}`}
let tt;function toast(x){const m=$('#msg');m.textContent=t(x);m.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>m.style.opacity=0,3000)}

/* ---- peta mini untuk stempel ---- */
let mapCv=null,mapKey='';
async function buildMap(){const{lat,lng,mapZoom:z,mapStyle:st}=S,key=[lat.toFixed(5),lng.toFixed(5),z,st].join();if(key===mapKey)return;mapKey=key;
const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');g.fillStyle='#2a3350';g.fillRect(0,0,512,512);
const n=2**z,r=lat*Math.PI/180,px=(lng+180)/360*n*256,py=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n*256,x0=px-256,y0=py-256,jobs=[];
for(let tx=Math.floor(x0/256);tx<=Math.floor((x0+511)/256);tx++)for(let ty=Math.floor(y0/256);ty<=Math.floor((y0+511)/256);ty++){if(ty<0||ty>=n)continue;const wx=((tx%n)+n)%n;
jobs.push(new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{g.drawImage(im,tx*256-x0,ty*256-y0);res()};im.onerror=res;
im.src=st==='dark'?`https://${'abc'[(tx+ty+3*n)%3]}.basemaps.cartocdn.com/dark_all/${z}/${wx}/${ty}.png`:`https://tile.openstreetmap.org/${z}/${wx}/${ty}.png`}))}
await Promise.all(jobs);if(key!==mapKey)return;
g.fillStyle='#e53935';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(256,196,30,0,7);g.moveTo(230,214);g.lineTo(256,258);g.lineTo(282,214);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(256,196,11,0,7);g.fill();
g.font='13px sans-serif';g.fillStyle='#fffc';g.fillText('© OpenStreetMap'+(st==='dark'?' © CARTO':''),6,506);mapCv=cv;drawMini()}

/* ---- gambar stempel ---- */
function wrap(c,t,mw){const out=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>mw&&l){out.push(l);l=w}else l=n}l&&out.push(l);return out}
function stamp(c,w,h){const u=Math.min(w,h),m=u*.025,fs=u*[.02,.026,.032,.04,.052,.066][S.size],lh=fs*1.28,p=S.pos,ms=S.showMap&&mapCv?u*.27:0;
c.save();c.font=`600 ${fs}px ${SF()}`;const mw=w*(ms?.62:.92),L=[],add=(t,b,i)=>wrap(c,t,mw).forEach(x=>L.push([x,b,i]));
if(S.showTime)add(fmtDate(now(),S.fmt,S.lang),1);if(S.showAddr)S.addr.split('\n').forEach(t=>t.trim()&&add(t.trim()));
const co=fmtCoord();co&&add(co);S.note.split('\n').forEach(t=>t.trim()&&add(t.trim(),0,1));S.showIdx&&add('#'+String(S.idx).padStart(4,'0'));
const bh=L.length*lh,al=/r$/.test(p)?'right':/l$/.test(p)?'left':'center',x=al=='right'?w-m:al=='left'?m:w/2,y0=p[0]=='t'?m:p=='c'?(h-bh)/2:h-m-bh;
if(S.bgOp>0&&L.length){let bw=0;L.forEach(([t,b,i])=>{c.font=`${i?'italic ':''}${b?800:600} ${fs}px ${SF()}`;bw=Math.max(bw,c.measureText(t).width)});const pd=fs*.45;
c.fillStyle=`rgba(0,0,0,${S.bgOp/100})`;c.fillRect((al=='right'?x-bw:al=='left'?x:x-bw/2)-pd,y0-pd,bw+pd*2,bh+pd*2)}
c.textAlign=al;c.textBaseline='top';c.fillStyle=S.color;c.shadowColor='#000b';c.shadowBlur=fs*.25;c.shadowOffsetY=fs*.05;
L.forEach(([t,b,i],j)=>{c.font=`${i?'italic ':''}${b?800:600} ${fs}px ${SF()}`;c.fillText(t,x,y0+j*lh)});c.restore();
if(ms){const mx=/l$/.test(p)?w-ms:0;c.drawImage(mapCv,mx,h-ms,ms,ms)}}
function frame(c,src,w,h,mir){c.save();if(mir){c.translate(w,0);c.scale(-1,1)}c.drawImage(src,0,0,w,h);c.restore()}

/* ---- kamera ---- */
const vid=$('#vid'),cv=$('#view'),cx=cv.getContext('2d');let stream,busy=false;
async function startCam(){stream&&stream.getTracks().forEach(t=>t.stop());let[a,b]=S.res.split('x').map(Number);const por=innerHeight>innerWidth,W=por?Math.min(a,b):Math.max(a,b),H=por?Math.max(a,b):Math.min(a,b);
try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:S.facing,width:{ideal:W},height:{ideal:H}},audio:false});vid.srcObject=stream;await vid.play()}catch(e){toast(t('Kamera tidak bisa diakses')+': '+e.message)}}
function loop(){requestAnimationFrame(loop);if(view!=='cam'||!vid.videoWidth)return;const sc=Math.min(1,1280/Math.max(vid.videoWidth,vid.videoHeight)),w=Math.round(vid.videoWidth*sc),h=Math.round(vid.videoHeight*sc);
if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}frame(cx,vid,w,h,S.facing==='user');stamp(cx,w,h);
if(S.grid){cx.strokeStyle='#fff6';cx.lineWidth=1;cx.beginPath();for(let i=1;i<3;i++){cx.moveTo(w*i/3,0);cx.lineTo(w*i/3,h);cx.moveTo(0,h*i/3);cx.lineTo(w,h*i/3)}cx.stroke()}}
const toBlob=c=>new Promise(r=>c.toBlob(r,'image/jpeg',S.q/100));
async function finish(c){await buildMap();const w=c.width,h=c.height;stamp(c.getContext('2d'),w,h);const blob=await toBlob(c),d=now(),p=n=>String(n).padStart(2,'0');
const name=`${S.prefix||'IMG'}_${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${S.showIdx?'_'+S.idx:''}.jpg`;
await tx('readwrite',s=>s.add({blob,name,t:Date.now()}));if(S.autoDl)dl(blob,name);S.idx++;save();thumb()}
async function shoot(){if(busy||!vid.videoWidth)return;busy=true;const cd=$('#cd');for(let i=S.timer;i>0;i--){cd.hidden=false;cd.textContent=i;await sleep(1000)}cd.hidden=true;
const w=vid.videoWidth,h=vid.videoHeight,c=document.createElement('canvas');c.width=w;c.height=h;frame(c.getContext('2d'),vid,w,h,S.mirror&&S.facing==='user');
$('#stage').classList.add('flash');setTimeout(()=>$('#stage').classList.remove('flash'),350);await finish(c);toast('Foto tersimpan di galeri ✔');busy=false}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#file').onchange=async e=>{const fs=[...e.target.files];let n=0;for(const f of fs){try{const im=await createImageBitmap(f,{imageOrientation:'from-image'}),sc=Math.min(1,4096/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);await finish(c);n++;toast(t('Memproses')+` ${n}/${fs.length}…`)}catch{toast(t('Gagal memproses')+' '+f.name)}}e.target.value='';if(n)toast(n+' '+t('foto distempel')+' ✔')};

/* ---- galeri (IndexedDB) ---- */
const db=new Promise((ok,no)=>{const r=indexedDB.open('camstamp',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=no});
const tx=async(m,f)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('p',m),r=f(t.objectStore('p'));t.oncomplete=()=>ok(r.result);t.onerror=no})};
const ic=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
let turl=[],urls=[];
async function recent(){const l=(await tx('readonly',s=>s.getAll())).reverse();turl.forEach(u=>URL.revokeObjectURL(u));turl=l.slice(0,8).map(p=>URL.createObjectURL(p.blob));
$('#rc').innerHTML=turl.map(u=>`<img src="${u}" data-g alt="">`).join('')||`<div class="empty">${esc(t('Belum ada foto'))}</div>`;$('#nPhotos').textContent=l.length}
const thumb=()=>recent();
async function gallery(){const l=(await tx('readonly',s=>s.getAll())).reverse();urls.forEach(u=>URL.revokeObjectURL(u));urls=l.map(p=>URL.createObjectURL(p.blob));
$('#gl').innerHTML=l.map((p,i)=>`<div class="ph"><img src="${urls[i]}" alt=""><div><a data-d="${p.id}">${ic('download')}</a><a data-s="${p.id}">${ic('share')}</a><a data-x="${p.id}">${ic('trash')}</a></div></div>`).join('')||`<div class="empty" style="grid-column:1/-1">${esc(t('Belum ada foto. Ketuk tombol kamera.'))}</div>`;$('#gl').l=l}
$('#gl').onclick=async e=>{const a=e.target.closest('a');if(!a)return;const id=+(a.dataset.d||a.dataset.s||a.dataset.x),p=$('#gl').l.find(x=>x.id===id);
if(a.dataset.d)dl(p.blob,p.name);else if(a.dataset.s){const f=new File([p.blob],p.name,{type:'image/jpeg'});navigator.canShare&&navigator.canShare({files:[f]})?navigator.share({files:[f]}).catch(()=>{}):dl(p.blob,p.name)}
else if(confirm(t('Hapus foto ini?'))){await tx('readwrite',s=>s.delete(id));gallery();thumb()}};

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
function fillFmt(){const s=$('#fmt');s.innerHTML=[0,1,2,3,4,5,6,7].map(i=>`<option value="${i}">${fmtDate(now(),i,S.lang)}</option>`).join('');s.value=S.fmt}
function syncTime(){$$('[name=tm]').forEach(r=>r.checked=r.value===S.tmode);$('#tin').value=locStr(S.tmode==='live'?Date.now():now().getTime());chips()}
function setCustom(ms){S.tmode='custom';S.tbase=ms;S.tset=Date.now();save();syncTime()}
$$('[name=tm]').forEach(r=>r.onchange=()=>{if(r.value==='live'){S.tmode='live';save();syncTime()}else setCustom(now().getTime())});
$('#tin').onchange=e=>{const v=new Date(e.target.value).getTime();if(!isNaN(v))setCustom(v)};
$$('[data-add]').forEach(b=>b.onclick=()=>setCustom(now().getTime()+ +b.dataset.add));
function chips(){const a=(S.addr.split('\n')[0]||'').slice(0,24)||fmtCoord();$('#cLoc').innerHTML=ic('pin')+esc(t(S.mode==='gps'?'GPS':'Manual')+' · '+a);$('#cTime').innerHTML=ic('clock')+esc(t(S.tmode==='live'?'Live':'Kustom')+' · '+fmtDate(now(),1,S.lang))}

/* ---- UI umum ---- */
let view='home';
const EN={'Selamat pagi':'Good morning','Selamat siang':'Good afternoon','Selamat sore':'Good evening','Selamat malam':'Good night','Abadikan momen dengan stempel waktu & lokasi':'Capture moments with time & location stamps','Ambil Foto':'Take Photo','Kamera dengan stempel waktu & lokasi':'Camera with time & location stamp','Stamp foto galeri':'Stamp gallery photos','Pilih di peta':'Pick on map','Lokasi':'Location','Waktu':'Time','Gaya':'Style','Opsi':'Options','Foto':'Photos','Berikutnya':'Next no.','Tempat':'Places','Foto terbaru':'Recent photos','Lihat semua':'See all','Belum ada foto':'No photos yet','Belum ada foto. Ketuk tombol kamera.':'No photos yet. Tap the camera button.','Beranda':'Home','Galeri':'Gallery','Pengaturan':'Settings','Kamera':'Camera','Tampilan':'Appearance','Bahasa':'Language','Tema':'Theme','Font aplikasi':'App font','Sistem':'System','Pengaturan stempel':'Stamp settings','Gaya stempel':'Stamp style','Opsi kamera':'Camera options','Tentang':'About','Kamera stempel waktu & lokasi':'Time & location stamp camera',
'Cari alamat / tempat…':'Search address / place…','Cari':'Search','Pakai GPS saya (live)':'Use my GPS (live)','Alamat otomatis dari titik peta':'Auto address from map point','Alamat — bisa diedit. 1 baris = 1 baris di foto':'Address — editable. 1 line = 1 line on photo','Ketuk peta atau geser pin. Tempel “lat, lng” di kolom Lat juga bisa.':'Tap the map or drag the pin. You can also paste “lat, lng” into Lat.','Riwayat & favorit (tersimpan otomatis)':'History & favorites (auto-saved)','Waktu terus berjalan':'Keep clock running','−1 hari':'−1 day','−1 jam':'−1 hour','+1 jam':'+1 hour','+1 hari':'+1 day','Bahasa tanggal':'Date language','Tampilkan waktu':'Show time','Kustom':'Custom','Warna teks':'Text color','Ukuran teks':'Text size','Posisi':'Position','Kanan bawah':'Bottom right','Tengah bawah':'Bottom center','Kiri bawah':'Bottom left','Kanan atas':'Top right','Tengah atas':'Top center','Kiri atas':'Top left','Tengah':'Center','Latar teks':'Text background','Mini peta':'Mini map','Gaya peta':'Map style','Gelap':'Dark','Terang':'Light','Zoom peta':'Map zoom','Koordinat':'Coordinates','Desimal':'Decimal','Derajat-menit-detik':'Degrees-minutes-seconds','Pendek':'Short','Sembunyikan':'Hide','Tampilkan alamat':'Show address','Nomor urut foto':'Photo serial number','Catatan/proyek/nama petugas (multi-baris)':'Note / project / officer name (multi-line)','Garis bantu':'Grid lines','Cermin kamera depan':'Mirror front camera','Font stempel':'Stamp font','Resolusi':'Resolution','Maks 4:3 (12MP)':'Max 4:3 (12MP)','Kualitas JPEG':'JPEG quality','Mati':'Off','3 detik':'3 seconds','5 detik':'5 seconds','10 detik':'10 seconds','Unduh otomatis tiap jepret':'Auto-download each shot','Awalan nama file':'File name prefix','Reset nomor urut':'Reset serial number','Ekspor pengaturan':'Export settings','Impor':'Import','Reset semua pengaturan':'Reset all settings','Semua perubahan peta, waktu, dan gaya tersimpan otomatis di perangkat.':'All map, time and style changes are auto-saved on this device.',
'Kamera tidak bisa diakses':'Camera unavailable (needs HTTPS & camera permission)','Memproses':'Processing','Gagal memproses':'Failed to process','foto distempel':'photos stamped','Foto tersimpan di galeri ✔':'Photo saved to gallery ✔','Peta butuh internet saat pertama dibuka':'Map needs internet on first load','Alamat otomatis butuh internet — isi manual':'Auto address needs internet — fill manually','Koordinat tidak valid':'Invalid coordinates','Pencarian butuh internet':'Search needs internet','Tidak ditemukan':'Not found','GPS aktif ✔':'GPS on ✔','GPS tidak aktif — pilih lokasi lewat peta':'GPS unavailable — pick a location on the map','Nomor urut direset':'Serial number reset','File tidak valid':'Invalid file','Hapus foto ini?':'Delete this photo?','Reset semua pengaturan? (galeri tidak dihapus)':'Reset all settings? (gallery is kept)','Belum ada tempat. Pilih titik di peta.':'No places yet. Pick a point on the map.'};
const t=s=>S.ui==='en'&&EN[s]||s;
const THEMES={aurora:['#ff4d6d','#ffb703'],ocean:['#00d4ff','#3a7bff'],sunset:['#ff5f9e','#ffa94d'],forest:['#2ee59d','#c6f432'],amoled:['#f5f5f5','#6f6f6f'],light:['#ff4d6d','#ff9f1c']};
const FONTS={sys:'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',Poppins:'sans-serif',Montserrat:'sans-serif',Inter:'sans-serif',Nunito:'sans-serif','Space Grotesk':'sans-serif',Oswald:'sans-serif','Bebas Neue':'sans-serif','Playfair Display':'serif',Pacifico:'cursive','Roboto Mono':'monospace','Courier New':'monospace'};
const stack=k=>k==='sys'||!FONTS[k]?FONTS.sys:`"${k}",${FONTS[k]}`,SF=()=>stack(S.sf);
function loadFont(k){if(k!=='sys'&&document.fonts)['400','700'].forEach(w=>document.fonts.load(`${w} 20px "${k}"`).catch(()=>{}))}
function fillFontSel(){$$('[data-k=uf],[data-k=sf]').forEach(s=>{s.innerHTML=Object.keys(FONTS).map(k=>`<option value="${k}">${k==='sys'?esc(t('Sistem')):k}</option>`).join('');s.value=S[s.dataset.k]})}
function applyFonts(){document.documentElement.style.setProperty('--ui',stack(S.uf));loadFont(S.uf);loadFont(S.sf)}
function applyTheme(){document.documentElement.dataset.theme=S.theme;$('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}
function renderThemes(){$('#themes').innerHTML=Object.entries(THEMES).map(([k,[a,b]])=>`<button class="th${k===S.theme?' on':''}" data-th="${k}"><i style="background:linear-gradient(135deg,${a},${b})"></i><small>${k[0].toUpperCase()+k.slice(1)}</small></button>`).join('')}
function applyLang(){document.documentElement.lang=S.ui;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
ns.forEach(n=>{const p=n.parentElement;if(!p||/SCRIPT|STYLE/.test(p.tagName)||p.closest('.dyn'))return;const m=n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!m[2])return;n.__o??=m[2];n.nodeValue=m[1]+t(n.__o)+m[3]});
$$('[placeholder]').forEach(e=>{e.dataset.p0??=e.placeholder;e.placeholder=t(e.dataset.p0)});
fillFontSel();renderPlaces();recent();if(view==='gal')gallery();tick()}
function hook(k){if(k==='ui'){S.lang=S.ui;save();$('[data-k=lang]').value=S.lang;applyLang();fillFmt();syncTime()}if(k==='uf'||k==='sf')applyFonts()}
function drawMini(){const c=$('#miniMap');if(!c||!mapCv)return;c.width=c.height=256;c.getContext('2d').drawImage(mapCv,0,0,256,256)}
function tick(){chips();if(view!=='home')return;const d=now(),h=new Date().getHours();
$('#greet').textContent=t(h>=4&&h<11?'Selamat pagi':h>=11&&h<15?'Selamat siang':h>=15&&h<18?'Selamat sore':'Selamat malam');
$('#hTime').textContent=fmtDate(d,6,S.lang);$('#hDate').textContent=`${DN[S.lang][d.getDay()]}, ${d.getDate()} ${ML[S.lang][d.getMonth()]} ${d.getFullYear()}`;
$('#hTm').textContent=t(S.tmode==='live'?'Live':'Kustom');$('#hMode').textContent=t(S.mode==='gps'?'GPS':'Manual');
$('#hLoc').textContent=S.addr.split('\n')[0]||fmtCoord()||'—';$('#hCoord').textContent=fmtCoord()||`${S.lat.toFixed(5)}, ${S.lng.toFixed(5)}`;
$('#nIdx').textContent=S.idx;$('#nPlaces').textContent=S.places.length}
function stopCam(){stream&&stream.getTracks().forEach(x=>x.stop());vid.srcObject=null}
function go(n){if(view==='cam'&&n!=='cam')stopCam();view=n;$$('.view').forEach(v=>v.hidden=v.id!=='v-'+n);$('#tabs').hidden=n==='cam';
$$('#tabs [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===n));
if(n==='cam')startCam();if(n==='home'){recent();drawMini();tick()}if(n==='gal')gallery();$$('.scroll').forEach(s=>s.scrollTop=0)}
function openSheet(id){$$('.panel').forEach(p=>p.hidden=p.id!=='p-'+id);$('#sheet').hidden=false;if(id==='loc'){syncLoc();renderPlaces();initMap()}if(id==='time'){fillFmt();syncTime()}}
const closeSheet=()=>$('#sheet').hidden=true;
$('#sheet').onclick=e=>{if(e.target.id==='sheet')closeSheet()};$$('.x').forEach(b=>b.onclick=closeSheet);
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$$('[data-o]').forEach(b=>b.onclick=()=>openSheet(b.dataset.o));
$('#bFlip').onclick=()=>{S.facing=S.facing==='user'?'environment':'user';save();startCam()};$('#shut').onclick=shoot;$$('.imp').forEach(b=>b.onclick=()=>$('#file').click());
$('#themes').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;S.theme=b.dataset.th;save();applyTheme();renderThemes()};
$('#rc').onclick=e=>{if(e.target.dataset.g!=null)go('gal')};
function bind(){$$('[data-k]').forEach(el=>{const k=el.dataset.k;if(el.type==='checkbox')el.checked=!!S[k];else el.value=S[k];
el.oninput=el.onchange=()=>{S[k]=el.type==='checkbox'?el.checked:el.dataset.n!=null?+el.value:el.value;save();if(k==='mapStyle'||k==='mapZoom')buildMap();if(k==='res'&&view==='cam')startCam();if(k==='lang'||k==='fmt')fillFmt();if(k==='autoAddr'&&S.autoAddr)rev();chips();hook(k)}})}
$('#rIdx').onclick=()=>{S.idx=1;save();toast('Nomor urut direset')};
$('#bExp').onclick=()=>dl(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),'camstamp-pengaturan.json');
$('#bJson').onclick=()=>$('#fjson').click();
$('#fjson').onchange=async e=>{try{S={...DEF,...JSON.parse(await e.target.files[0].text())};save();location.reload()}catch{toast('File tidak valid')}};
$('#bReset').onclick=()=>{if(confirm(t('Reset semua pengaturan? (galeri tidak dihapus)'))){localStorage.removeItem(KEY);location.reload()}};

$$('ico').forEach(e=>e.outerHTML=ic(e.getAttribute('n')));
fillFontSel();applyTheme();renderThemes();applyFonts();fillFmt();bind();syncTime();buildMap();loop();setInterval(tick,1000);applyLang();go('home');
if(S.mode==='gps')gps();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
