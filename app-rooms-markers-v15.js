(async()=>{"use strict";
const $=id=>document.getElementById(id), make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const EXTRA=Object.fromEntries(["courier","metro","terminal"].filter(k=>window.NRThemePresets?.[k]).map(k=>[k,window.NRThemePresets[k]]));
const extraShapes=fn=>Object.entries(EXTRA).map(([k,p])=>'<g class="nr-glyph-shape nr-glyph-'+k+'">'+(fn(p)||'')+'</g>').join('');
const C={coffee:["Кофе","☕","#ff91c2"],shop:["Покупки","◇","#ffcc88"],pickup:["Забрать / отвезти","↗","#98e7d4"],other:["Другое","✦","#c7bbff"],gift:["Подарок","◇","#ff9abd"],food:["Еда","⊙","#ffc479"],home:["Дом","⌂","#b8c8fa"],date:["Свидание","♡","#ff98ad"]};
const ICON={coffee:'<path d="M4 8h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zm12 1h2a3 3 0 0 1 0 6h-2M3 21h15M8 3v2m4-2v2"/>',shop:'<path d="M5 8h14l2 13H3zM9 9V6a3 3 0 0 1 6 0v3"/>',pickup:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10m-5-16 9 4"/>',other:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>'};
Object.assign(ICON,{gift:'<path d="M3 9h18v4H3zm2 4h14v8H5zm7-4v12m0-12C3 9 6 1 10 5l2 4c9 0 6-8 2-4z"/>',food:'<path d="M5 3v7m3-7v7m3-7v7M5 7h6M8 10v11m10 0V3c-3 2-4 5-4 8h4"/>',home:'<path d="m3 11 9-8 9 8M5 10v11h14V10m-9 11v-7h4v7"/>',date:'<path d="M12 20c-3-2-8-6-8-10a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 4-5 8-8 10Z"/>'});
const RELIC={
 coffee:'M3 8h14v3h4v6h-5v3H6v-3H3V8zm14 5v2h2v-2zM7 2h2v4H7zm5 1h2v3h-2z',
 shop:'M12 2 22 9l-4 12H6L2 9zm0 5-4 4 4 4 4-4z',
 pickup:'m12 2 8 5v10l-8 5-8-5V7zm0 3L8 8l4 2 4-2zm-5 6v5l3 2v-5zm10 0-3 2v5l3-2z',
 other:'M12 1 15 8 22 12 15 16 12 23 9 16 2 12 9 8zm0 7-2 4 2 4 2-4z',
 gift:'M12 7 7 2 3 4l2 5H2v4h3v8h14v-8h3V9h-3l2-5-4-2zm-2 6v6h4v-6z',
 food:'M11 2h2v8h3V4h2v8h-4v9h-4v-9H6V4h2v6h3z',
 home:'M12 2 2 10l2 3 2-1v9h12v-9l2 1 2-3zm-2 11h4v7h-4z',
 date:'M3 4h5v2h2v2h4V6h2V4h5v2h2v7h-2v2h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3v-2H1V6h2z'
};
const NEON={
 coffee:'M2 10h4l2-3 3 7 3-4h8M4 14l1 4h12l2-4M9 3l-1 2m7-2-1 2',
 shop:'M4 6h16v14H4zm4 0V4h8v2M4 11h16m-10 3h4',
 pickup:'M3 15V9h12v7H3m12-5h4l2 3v2h-6M6 16v3h3v-3m8 0v3h3v-3',
 other:'M13 2 4 13h7l-1 9 10-12h-7z',
 gift:'M4 9h16v11H4zm8 0v11M2 9V7h20v2M12 7c-4 0-7-1-6-3 2-3 6 2 6 3zm0 0c4 0 7-1 6-3-2-3-6 2-6 3z',
 food:'M3 19h18M5 16a7 7 0 0 1 14 0zM12 6V4',
 home:'m3 12 3-6h12l3 6M4 12v8h16v-8M9 20v-5h6v5M4 12h16',
 date:'M12 21 3 12a5 5 0 0 1 9-4 5 5 0 0 1 9 4zM6 12h3l2-2 2 4 2-2h3'
};
const glyph=k=>'<svg class="themed-glyph" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g class="shape-vi nr-glyph-legacy">'+ICON[k]+'</g><path class="shape-zelda" d="'+RELIC[k]+'" fill="currentColor" fill-rule="evenodd" stroke="none"/><path class="shape-vice" d="'+NEON[k]+'"/>'+extraShapes(p=>p.glyph?.(k))+'</svg>';
const heartGlyph='<svg class="heart-art" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path class="shape-vi nr-glyph-legacy" fill="currentColor" d="M12 21 3 12a5.4 5.4 0 0 1 9-5.7 5.4 5.4 0 0 1 9 5.7z"/><path class="shape-zelda" fill="currentColor" d="'+RELIC.date+'"/><path class="shape-vice" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" d="M12 21 3 12a5 5 0 0 1 9-4 5 5 0 0 1 9 4z"/>'+extraShapes(p=>p.heart||'<path fill="currentColor" d="M12 21 3 12a5 5 0 0 1 9-4 5 5 0 0 1 9 4z"/>')+'</svg>';
const PRESETS=[
 ["ozon","Ozon","Зайти в Ozon","Забери заказ в пункте выдачи Ozon.","pickup",2],
 ["wb","Wildberries","Зайти в Wildberries","Забери заказ в пункте выдачи Wildberries.","pickup",2],
 ["coffee","Кофе","Забрать кофе","Возьми любимый кофе с собой.","coffee",1],
 ["shop","Продукты","Зайти за продуктами","Купи продукты по списку и возьми пакет, если нужен.","shop",2],
 ["dinner","Ужин","Забрать ужин","Забери заказ из кафе и привези его домой.","food",3],
 ["flowers","Цветы","Купить цветы","Выбери свежий букет по пути.","gift",2],
 ["smoke","Пошли курить","Пошли курить","Встретимся у метки и выйдем на короткий перекур.","other",1],
 ["market","Яндекс Маркет","Зайти в Яндекс Маркет","Забери заказ в пункте выдачи Маркета.","pickup",2],
 ["pharmacy","Аптека","Зайти в аптеку","Забери заранее оформленный заказ.","shop",2],
 ["dessert","Десерт","Взять десерт","Возьми что-нибудь вкусное к чаю.","food",1],
 ["date","Свидание","Устроить свидание","Встреть меня в отмеченном месте. Остальное — сюрприз.","date",3],
 ["ride","Подхватить","Забрать по пути","Подъедь к отмеченной точке и напиши, когда будешь на месте.","pickup",2],
 ["home","Дом","Забежать домой","Загляни домой по пути и забери то, о чём договорились.","home",1],
 ["walk","Прогулка","Выйти прогуляться","Встретимся у метки и пройдёмся без спешки.","other",1],
 ["gift","Подарок","Забрать подарок","Забери подготовленный подарок и не раскрывай сюрприз.","gift",3]
];
const rewardOf=n=>Number.isInteger(n)&&n>=1&&n<=3?n:0;
function hearts(n){
 const e=make("span","reward-hearts");e.setAttribute("aria-label","Сердечки: "+n);
 e.innerHTML='<span class="heart-plus" aria-hidden="true">+</span>'+heartGlyph.repeat(n);return e;
}
const THEMES={zelda:["Зельда","АТЛАС РАЙОНА"],vice:["Vice City","НОЧНОЙ РАЙОН"],vi:["GTA VI","КАРТА РАЙОНА"],...Object.fromEntries(Object.entries(EXTRA).map(([k,p])=>[k,[p.label,p.mapLabel]]))};
const CENTER=[55.695017,37.662776], homeZoom=()=>matchMedia("(max-width: 760px)").matches?14:15, LIMIT=8, MAXCODE=6500, KEY="district-missions-v1";
const field=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now().toString(36);
const validPoint=(p)=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=85&&Math.abs(p[1])<=180;
const deadlineOf=t=>Number.isSafeInteger(t)&&t>=946684800000&&t<4102444800000?t:0;
const deadlineValue=s=>s?deadlineOf(new Date(s).getTime()):0;
const padTime=n=>String(n).padStart(2,"0");
function inputDate(t){
 if(!deadlineOf(t))return "";
 const d=new Date(t);
 return d.getFullYear()+"-"+padTime(d.getMonth()+1)+"-"+padTime(d.getDate())+"T"+padTime(d.getHours())+":"+padTime(d.getMinutes());
}
const dateShort=new Intl.DateTimeFormat("ru",{day:"numeric",month:"short"});
const clockShort=new Intl.DateTimeFormat("ru",{hour:"2-digit",minute:"2-digit"});
let deadlineTick=0;
function deadlineLabel(t,now){
 const date=new Date(t),today=new Date(now);
 return (date.toDateString()===today.toDateString()?"":dateShort.format(date)+", ")+clockShort.format(date);
}
function paintDeadline(e,now){
 const t=Number(e.dataset.deadline);
 const complete=e.dataset.complete==="yes";
 const seconds=Math.max(0,Math.ceil((t-now)/1000));
 const phase=complete?"done":t<=now?"expired":seconds<=60?"last-minute":"waiting";
 e.dataset.phase=phase;
 if(e.classList.contains("deadline-due")){
  e.textContent=(phase==="expired"||phase==="done"?"Срок был до ":"Успей до ")+deadlineLabel(t,now);
  return false;
 }
 const parts=[padTime(Math.floor(seconds/60)%60),padTime(seconds%60)];
 if(seconds>=3600)parts.unshift(padTime(Math.floor(seconds/3600)%24));
 const left=(seconds>=86400?Math.floor(seconds/86400)+" д · ":"")+parts.join(":");
 const readout=e.querySelector(".deadline-readout"),attention=e.querySelector(".deadline-attention");
 const active=phase==="last-minute"||phase==="waiting";
 const text=active?"Осталось "+left:phase==="done"?"Миссия выполнена":"Время вышло";
 if(readout.textContent!==text)readout.textContent=text;
 attention.hidden=phase!=="last-minute";
 return active;
}
function tickDeadlines(){
 clearTimeout(deadlineTick);deadlineTick=0;
 const now=Date.now();
 let active=false;
 document.querySelectorAll(".mission-deadline,.deadline-due").forEach(e=>{if(paintDeadline(e,now))active=true});
 if(active)deadlineTick=setTimeout(tickDeadlines,1000);
}
function deadlineBadge(r,mode){
 const t=deadlineOf(r.deadline);
 if(!t)return null;
 const isDue=mode==="due";
 const e=make(isDue?"time":"span",isDue?"deadline-due":"mission-deadline");
 e.dataset.deadline=String(t);e.dataset.complete=(r.status?r.status==="done":done.has(r.id))?"yes":"no";
 if(isDue)e.dateTime=new Date(t).toISOString();
 else{
  const readout=make("span","deadline-readout"),attention=make("span","deadline-attention","Время на исходе!");
  readout.setAttribute("role","timer");e.append(readout,attention);
 }
 if(paintDeadline(e,Date.now())&&!deadlineTick)deadlineTick=setTimeout(tickDeadlines,1000);
 return e;
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tickDeadlines()});
function clean(v){
 if(!v||typeof v!=="object")return null;
 const title=field(v.title,60),id=field(v.id,48);
 if(!title||!/^[\w-]{1,48}$/.test(id))return null;
 return {id,title,kind:Object.hasOwn(C,v.kind)?v.kind:"other",note:field(v.note,200),place:field(v.place,70),point:validPoint(v.point)?v.point.map(n=>+n.toFixed(5)):null,...(rewardOf(v.reward)?{reward:v.reward}:{}),...(field(v.sender,30)?{sender:field(v.sender,30)}:{}),...(field(v.recipient,30)?{recipient:field(v.recipient,30)}:{}),...(deadlineOf(v.deadline)?{deadline:v.deadline}:{})};
}
const PERSONAL_NEW_MS=24*60*60*1000;
const personalCreated=v=>Number.isSafeInteger(v)&&v>=946684800000&&v<=Date.now()?v:0;
function cleanPersonal(v){
 const row=clean(v),createdAt=personalCreated(v?.createdAt);
 return row&&createdAt?{...row,createdAt}:row;
}
let personalNewTimer=0;
function refreshPersonalNew(){
 clearTimeout(personalNewTimer);
 const now=Date.now();let next=Infinity;
 for(const node of document.querySelectorAll(".personal-mission-new")){
  const until=Number(node.dataset.newUntil);
  if(!Number.isFinite(until)||until<=now)node.remove();
  else next=Math.min(next,until);
 }
 if(Number.isFinite(next))personalNewTimer=setTimeout(refreshPersonalNew,Math.max(0,next-now));
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshPersonalNew()});
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
function token(rows){
 const value=new TextEncoder().encode(JSON.stringify({v:1,t:rows.map(clean)}));
 return btoa(String.fromCharCode(...value)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
}
function decode(code){
 if(!/^[A-Za-z0-9_-]{1,6500}$/.test(code))throw Error();
 const value=Uint8Array.from(atob(code.replaceAll("-","+").replaceAll("_","/")),x=>x.charCodeAt(0));
 const o=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(value));
 if(o?.v!==1||!Array.isArray(o.t)||o.t.length<1||o.t.length>LIMIT)throw Error();
 const cleaned=o.t.map(clean);if(cleaned.some(x=>!x)||new Set(cleaned.map(x=>x.id)).size!==cleaned.length)throw Error();return cleaned;
}
const kindOrder=["coffee","shop","pickup","other","gift","food","home","date"];
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
async function shortToken(rows){
 const legacy=token(rows);
 if(!globalThis.CompressionStream)return legacy;
 try{
  const data=rows.map(r=>[r.title,kindOrder.indexOf(r.kind),r.note,r.place,r.point?.map(n=>Math.round(n*1e5))??null,rewardOf(r.reward),...(r.deadline?[[r.sender||"",r.recipient||""],r.deadline]:r.sender||r.recipient?[[r.sender||"",r.recipient||""]]:[])]);
  const source=new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream("deflate"));
  const compact="z."+b64(new Uint8Array(await new Response(source).arrayBuffer()));
  return compact.length<legacy.length?compact:legacy;
 }catch{return legacy}
}
async function lengthLimitedText(stream,cap){
 const reader=stream.getReader(),dec=new TextDecoder("utf-8",{fatal:true});let size=0,text="";
 try{
  for(;;){const {value,done}=await reader.read();if(done)break;
   size+=value.length;if(size>cap)throw Error("Слишком длинная ссылка");
   text+=dec.decode(value,{stream:true});
  }
  return text+dec.decode();
 }catch(e){await reader.cancel().catch(()=>{});throw e}
}
async function decodeAny(code){
 if(!code.startsWith("z."))return decode(code);
 if(!/^z\.[A-Za-z0-9_-]{1,6498}$/.test(code))throw Error();
 const bin=Uint8Array.from(atob(code.slice(2).replaceAll("-","+").replaceAll("_","/")),x=>x.charCodeAt(0));
 const payload=JSON.parse(await lengthLimitedText(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate")),32000));
 if(!Array.isArray(payload)||!payload.length||payload.length>LIMIT)throw Error();
 const res=payload.map((r,i)=>{
  if(!Array.isArray(r)||(r.length<6||r.length>8)||!Number.isInteger(r[1])||!kindOrder[r[1]])return null;
  if(r[4]!==null&&(!Array.isArray(r[4])||r[4].length!==2||!r[4].every(Number.isInteger)))return null;
  const p=r[4]?.map(n=>n/1e5)??null;
  if(p&&!validPoint(p))return null;
  return clean({id:"mission-"+i,title:r[0],kind:kindOrder[r[1]],note:r[2],place:r[3],point:p,reward:r[5],sender:Array.isArray(r[6])?r[6][0]:null,recipient:Array.isArray(r[6])?r[6][1]:null,deadline:r[7]});
 });
 if(res.some(x=>!x))throw Error();return res;
}
function scopeKey(str){let a=2166136261,b=0x9e3779b9;for(let i=0;i<str.length;i++){a=Math.imul(a^str.charCodeAt(i),16777619);b=Math.imul(b+str.charCodeAt(i),31)}return (a>>>0).toString(36)+(b>>>0).toString(36)}
function ping(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(ping.timer);ping.timer=setTimeout(()=>$("toast").hidden=true,4500)}
let theme=read(KEY+":theme",null);
function setTheme(t,remember){
 if(!Object.hasOwn(THEMES,t))return;
 theme=t;
 document.documentElement.dataset.theme=t;
 document.querySelector(".map-hud b").textContent=THEMES[t][1];
 document.querySelectorAll("[data-style]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.style===t)));
 if(remember&&map){styleMap(t);drawMap();}
 if(remember){write(KEY+":theme",t);window.dispatchEvent(new Event("room-theme-change"));}
}
setTheme(Object.hasOwn(THEMES,theme)?theme:"vi",false);
$("theme-button").onclick=()=>$("theme-picker").showModal();
document.querySelectorAll("[data-style]").forEach(b=>b.onclick=()=>{
 setTheme(b.dataset.style,true);
 $("theme-picker").close();
});
const raw=location.hash.slice(1), isShared=raw.startsWith("missions=");
let rows=[], invalid=false;
if(isShared){try{rows=await decodeAny(raw.slice(9))}catch{invalid=true}}
else{const arr=read(KEY,[]);if(Array.isArray(arr))rows=arr.map(cleanPersonal).filter(Boolean).slice(0,60)}
const ns=isShared?"recv-"+scopeKey(raw):"owner";
let done=new Set(read(KEY+":"+ns+":done",[])), focus=null, editId=null, point=null, picking=false, photoId=null, bell=0;
const photoUrl=new Map();
const avatarKey="@profile/avatar";
let avatarUrl=null,avatarRevision=0,previewPin=null;
let dbPromise;
function db(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const q=indexedDB.open("district-local-media",1);q.onupgradeneeded=()=>q.result.createObjectStore("photos");q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error("Хранилище занято"))});
 return dbPromise;
}
async function media(method,id,value){
 const d=await db();return new Promise((ok,fail)=>{const tx=d.transaction("photos",method==="get"?"readonly":"readwrite"),s=tx.objectStore("photos"),key=ns+":"+id;
 const q=method==="put"?s.put(value,key):s[method](key);tx.oncomplete=()=>ok(q.result);tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error)});
}
async function readPhoto(r,img,del){
 if(photoUrl.has(r.id)){img.src=photoUrl.get(r.id);img.hidden=false;del.hidden=false;return}
 try{const blob=await media("get",r.id);if(!blob||!img.isConnected)return;
 if(!photoUrl.has(r.id))photoUrl.set(r.id,URL.createObjectURL(blob));
 img.src=photoUrl.get(r.id);img.hidden=false;del.hidden=false}catch{}
}
async function imageBlob(f){
 if(!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>15*1024*1024)throw Error();
 const i=await createImageBitmap(f);
 try{const c=document.createElement("canvas"),sc=Math.min(1,1280/Math.max(i.width,i.height));
 c.width=Math.max(1,Math.round(i.width*sc));c.height=Math.max(1,Math.round(i.height*sc));c.getContext("2d").drawImage(i,0,0,c.width,c.height);
 const blob=await new Promise(ok=>c.toBlob(ok,"image/webp",.83));if(!blob)throw Error();return blob
 }finally{i.close()}
}
function forgetPhoto(id){if(photoUrl.has(id)){URL.revokeObjectURL(photoUrl.get(id));photoUrl.delete(id)}}
const map=window.L?L.map("map",{zoomControl:false,scrollWheelZoom:true}).setView(CENTER,homeZoom()):null;
const markers=map?L.layerGroup().addTo(map):null;
const draftMarker=map?L.layerGroup().addTo(map):null;
const privateLocation=map?L.layerGroup().addTo(map):null;
const availableMark='<svg viewBox="0 0 20 28" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.5 2h7l-1.1 16H7.6z"/><circle fill="currentColor" cx="10" cy="23" r="3"/></svg>';
const edgeNodes=new Map();
let roomEdgeTasks=[],roomEdgeFocus="";
let edgeFrame=0;
function queueEdges(){
 if(!map||edgeFrame)return;
 edgeFrame=requestAnimationFrame(()=>{edgeFrame=0;drawEdges()});
}
function drawEdges(){
 const size=map.getSize(),cx=size.x/2,cy=size.y/2;
 const groups=[];
 const inRoom=document.body.classList.contains("room-active"),activeFocus=inRoom?roomEdgeFocus:focus;
 const available=inRoom?roomEdgeTasks.filter(r=>!$("editor").open||r.id!==editId):
  rows.filter(r=>r.point&&(r.id!==editId||!$("editor").open)).map(r=>({...r,edgeKey:"saved-"+r.id}));
 if(point&&$("editor").open){
  const m=$("mission-form").elements;
  available.unshift({point,kind:m.kind.value||"other",title:m.title.value||"Новая миссия",edgeKey:"draft",draft:true});
 }
 for(const r of available){
  const center=map.getCenter(), delta=((r.point[1]-center.lng)%360+540)%360-180;
  const screen=map.latLngToContainerPoint([r.point[0],center.lng+delta]);
  if(screen.x>=10&&screen.x<=size.x-10&&screen.y>=12&&screen.y<=size.y-8)continue;
  const dx=screen.x-cx,dy=screen.y-cy;
  if(size.x<125||size.y<175||!dx&&!dy)continue;
  const t=Math.min(dx?(cx-29)/Math.abs(dx):Infinity,dy?(cy-(dy<0?66:36))/Math.abs(dy):Infinity);
  const x=cx+dx*t,y=cy+dy*t;
  const candidate={r,x,y,angle:Math.atan2(dy,dx)*180/Math.PI,dist:Math.hypot(dx,dy),count:1};
  const group=groups.findIndex(g=>Math.hypot(g.x-x,g.y-y)<44);
  if(group<0)groups.push(candidate);
  else{
   const former=groups[group],n=former.count+1;
   if(r.draft||(!former.r.draft&&(r.id===activeFocus||(former.r.id!==activeFocus&&candidate.dist<former.dist))))groups[group]={...candidate,count:n};
   else former.count=n;
  }
 }
 const keep=new Set();
 for(const g of groups){
  const {r}=g,k=r.edgeKey;keep.add(k);
  let state=edgeNodes.get(k);
  if(!state){
   const b=make("button","edge-mission"),symbol=make("span","edge-symbol"),count=make("span","edge-count");
   b.type="button";b.append(symbol,count);
   b.onclick=()=>{
    const target=edgeNodes.get(k)?.target;
    if(!target)return;
    if(target.draft){travelTo(target.point);queueEdges()}
    else if(target.room)window.roomMapActions?.locate(target.id);
    else {
     // Edge arrows navigate only. The actual pin is what opens the mission.
     if(focus){focus=null;render()}
     travelTo(target.point);queueEdges();
    }
   };
   $("edge-missions").append(b);state={b,symbol,count,kind:null,target:r};edgeNodes.set(k,state);
  }
  state.target=r;
  state.b.classList.toggle("mission-pin-done",!r.draft&&(r.room?r.status==="done":done.has(r.id)));
  if(state.kind!==r.kind||state.alert!==!!r.edgeAlert){
   state.b.classList.toggle("room-edge-alert",!!r.edgeAlert);
   if(r.edgeAlert)state.symbol.innerHTML=availableMark;
   else state.symbol.innerHTML=glyph(r.kind);
   state.b.style.setProperty("--edge-tone",C[r.kind][2]);state.kind=r.kind;state.alert=!!r.edgeAlert;
  }
  const label=(r.room?"Показать миссию на краю карты: ":"Показать на карте: ")+r.title+(g.count>1?" (миссий в этом направлении: "+g.count+")":"");
  if(state.b.getAttribute("aria-label")!==label){state.b.setAttribute("aria-label",label);state.b.title=label;}
  state.count.hidden=g.count===1;
  if(g.count>1&&state.count.textContent!==String(g.count))state.count.textContent=String(g.count);
  state.b.style.setProperty("--edge-angle",g.angle+"deg");
  state.b.style.left=g.x+"px";state.b.style.top=g.y+"px";
 }
 for(const [k,s] of edgeNodes)if(!keep.has(k)){s.b.remove();edgeNodes.delete(k)}
}
const MAP_PALETTES={
 zelda:{paper:"#e8d8b4",land:"#dacaa5",park:"#b5ba85",water:"#8bafb1",major:"#faf0d2",road:"#f1e5c6",casing:"#b9a67c",building:"#cbb891",name:"#393022",halo:"#f8edce"},
 vice:{paper:"#242044",land:"#302954",park:"#385258",water:"#21437a",major:"#f18bb3",road:"#a3a4d4",casing:"#49406a",building:"#494270",name:"#f3dfff",halo:"#211b40"},
 vi:{paper:"#c6cbd8",land:"#bfc6d5",park:"#80aa7b",water:"#2d9abd",major:"#fff0cb",road:"#e7eaf2",casing:"#9ea8bd",building:"#aeb8c9",name:"#f7f9ff",halo:"#242c49"}
};
// Liberty uses an independent extrusion layer from z14; flat fills keep their
// existing palette, while these close-up tints preserve directional shading.
const MAP_CLOSE_BUILDINGS={
 zelda:"#aa8b64",vice:"#575181",vi:"#8797b0",courier:"#7f9a92",terminal:"#355b40"
};
let vector=null,raster=null,styleRevision=0,styleRaw=null,startTimer=0;
function colourStyle(raw,t){
 const spec=structuredClone(raw),p=EXTRA[t]?.palette||MAP_PALETTES[t]||MAP_PALETTES.vi;
 // OpenFreeMap supplies real vector layers; re-colour the layers independently.
 for(const l of spec.layers){
  const id=l.id, k=l["source-layer"], paint=l.paint||(l.paint={});
  if(l.type==="background")paint["background-color"]=p.paper;
  if(l.type==="fill"){
   if(id==="landcover_wetland"&&k==="landcover"){
    // Liberty's opaque yellow reed sprite masks the themed polygon underneath.
    delete paint["fill-pattern"];
    paint["fill-color"]=({vi:"#92b5aa",zelda:"#9fac87",vice:"#446771"})[t]||p.wet||p.park;
    paint["fill-opacity"]=.59;
   }
   else if(id==="water"||k==="water")paint["fill-color"]=p.water;
   else if(k==="park"||k==="landcover"||/pitch|cemetery/.test(id))paint["fill-color"]=p.park;
   else if(k==="building")paint["fill-color"]=p.building;
   else if(k==="landuse")paint["fill-color"]=p.land;
  }
  if(t==="vi"){
   // A quiet map underneath the mission markers: water and road hierarchy lead.
   if(id==="water"){
    paint["fill-outline-color"]="#59b2cd";
    const edge={id:"coast-soft",type:"line",source:l.source,"source-layer":k,paint:{"line-color":"#79c8dc","line-width":5,"line-blur":2,"line-opacity":.43}};
    if(l.filter)edge.filter=l.filter;
    spec.layers.splice(spec.layers.indexOf(l)+1,0,edge);
   }
   if(id==="park_outline")paint["line-color"]="#6a9f87";
   if(id==="landcover_wood")paint["fill-color"]="#91b497";
   if(id==="landcover_grass")paint["fill-color"]="#b8cfaa";
   if(id==="building")paint["fill-outline-color"]="#a08fa0";
   if(k==="poi"||(k==="transportation"&&l.type==="symbol")||/shield/.test(id))l.layout={...l.layout,visibility:"none"};
  }
  if(l.type==="line"&&k==="waterway")paint["line-color"]=p.water;
  if(l.type==="line"&&k==="transportation"&&/^(road|bridge|tunnel)_/.test(id)&&!/rail|hatching|path/.test(id))
   paint["line-color"]=id.endsWith("_casing")?p.casing:/motorway|trunk|primary/.test(id)?p.major:p.road;
  if(t==="vi"&&l.type==="line"&&k==="transportation"&&/rail|path_pedestrian/.test(id)){
   paint["line-color"]="#847b92";paint["line-opacity"]=/hatching/.test(id)?.45:.64;
  }
  if(l.type==="symbol"&&l.layout?.["text-field"]&&!/shield/.test(id)&&(t==="vi"||!/highway/.test(id))){
   paint["text-color"]=p.name;paint["text-halo-color"]=p.halo;paint["text-halo-width"]=t==="vi"?1.75:1.4;
   if(["place","water_name","poi"].includes(k))l.layout["text-field"]=["coalesce",["get","name:ru"],["get","name"],["get","name:en"],""];
  }
  EXTRA[t]?.modifyLayer?.(l);
  // Mini Metro intentionally keeps its flat schematic instead of 3D buildings.
  if(t!=="metro"&&k==="building"&&l.type==="fill-extrusion"){
   paint["fill-extrusion-color"]=MAP_CLOSE_BUILDINGS[t]||p.building;
   paint["fill-extrusion-vertical-gradient"]=true;
  }
 }
 return spec;
}
const MAP_SOURCES=new Set(["ofm","classic","osm"]);
const savedMapSource=read(KEY+":map-source","ofm");
let mapSource=MAP_SOURCES.has(savedMapSource)?savedMapSource:"ofm";
let tileTimer=0;
const showMapError=message=>{$("map-error").textContent=message;$("map-error").hidden=!message;};
const syncMapSource=()=>document.querySelectorAll("[data-map-source]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mapSource===mapSource)));
syncMapSource();
document.querySelectorAll("[data-map-source]").forEach(b=>b.onclick=()=>{
 const next=b.dataset.mapSource;if(!MAP_SOURCES.has(next)||next===mapSource)return;
 mapSource=next;write(KEY+":map-source",next);syncMapSource();if(map)styleMap(theme);
});
function clearBasemap(){
 clearTimeout(startTimer);clearTimeout(tileTimer);
 if(vector){map.removeLayer(vector);vector=null}
 if(raster){map.removeLayer(raster);raster=null}
 $("map").classList.remove("vector-map");
}
function useRaster(revision){
 clearBasemap();showMapError("");
 let received=false,failed=0;
 if(!map.getPane("osmTint")){const pane=map.createPane("osmTint");pane.classList.add("osm-tint");pane.style.zIndex=200;}
 const layer=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,pane:"osmTint",
  attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'});
 const unavailable=()=>{if(!received&&revision===styleRevision)showMapError("OpenStreetMap не отдаёт подложку. Выбери OpenFreeMap в меню тем. Поручения на месте.");};
 layer.on("tileload",()=>{if(revision===styleRevision){received=true;clearTimeout(tileTimer);showMapError("");}});
 layer.on("tileerror",()=>{if(++failed>=3)unavailable();});
 raster=layer.addTo(map);tileTimer=setTimeout(unavailable,10000);
}
async function styleMap(t){
 if(mapSource==="osm"&&raster)return;
 const revision=++styleRevision;
 if(mapSource==="osm"){useRaster(revision);return;}
 if(raster){map.removeLayer(raster);raster=null;clearTimeout(tileTimer);}
 showMapError("");
 const unavailable=()=>{if(revision===styleRevision)showMapError("Не загрузилась подложка OpenFreeMap. Попробуй OpenStreetMap в меню тем.");};
 if(!L.maplibreGL){unavailable();return}
 try{
  styleRaw??=fetch("https://tiles.openfreemap.org/styles/liberty",{signal:AbortSignal.timeout(6500)}).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{styleRaw=null;throw e});
  const raw=await styleRaw;if(revision!==styleRevision)return;
  const classic=mapSource==="classic"&&window.narClassicOsmStyle;
  const variant=classic&&!EXTRA[t]?window.narClassicOsmStyle(raw,t):colourStyle(classic?window.narClassicOsmStyle(raw,"vi"):raw,t);
  if(vector){
   const v=vector.getMaplibreMap();clearTimeout(startTimer);
   v.setStyle(variant,{diff:false});
   const ready=()=>{if(revision!==styleRevision)return;clearTimeout(startTimer);$("map").classList.add("vector-map");showMapError("");};
   v.once("idle",ready);startTimer=setTimeout(unavailable,15000);
   return;
  }
  const layer=L.maplibreGL({style:variant,interactive:false,attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'}).addTo(map);
  vector=layer;
  startTimer=setTimeout(unavailable,15000);
  layer.getMaplibreMap().once("load",()=>{
   if(vector!==layer||revision!==styleRevision)return;clearTimeout(startTimer);
   $("map").classList.add("vector-map");showMapError("");
  });
 }catch{unavailable()}
}
let fixedMissionPreview,fixedMissionDismiss,fixedMissionPin,fixedMissionObserver;
if(map){
 map.attributionControl.setPrefix(false);
 L.control.zoom({position:"bottomleft",zoomInTitle:"Приблизить",zoomOutTitle:"Отдалить"}).addTo(map);
 map.on("click",e=>useMapPoint(e.latlng));
 map.on("move zoom resize",()=>{queueEdges();positionPreview();positionMissionPreview()});
 styleMap(theme);
}else{$("map-error").hidden=false}
function fit(){if(!map)return;const points=rows.filter(x=>x.point).map(x=>x.point);if(points.length===1)map.setView(points[0],15);else if(points.length)map.fitBounds(points,{padding:[48,48],maxZoom:16});else map.setView(CENTER,homeZoom())}
const itinerary=map&&L.layerGroup().addTo(map), routeIndex=new Map();
const routeTheme=()=>theme==="courier"||theme==="metro";
const itineraryPrefs=Object.create(null);
for(const k of ["courier","metro"])itineraryPrefs[k]=read(KEY+":itinerary:"+k,false)===true;
function stopBadge(id){
 const n=routeIndex.get(id);
 return n?'<span class="nr-stop-number" aria-hidden="true">'+String(n).padStart(2,"0")+'</span>':"";
}
function drawItinerary(){
 if(!itinerary)return;
 itinerary.clearLayers();routeIndex.clear();
 const room=document.body.classList.contains("room-active");
 const points=(room?roomEdgeTasks.filter(t=>t.status!=="done"):rows.filter(t=>!done.has(t.id))).filter(t=>validPoint(t.point)).slice(0,30);
 const note=$("nr-theme-note"),toggle=$("nr-itinerary-toggle");
 const allowed=routeTheme(), enabled=allowed&&itineraryPrefs[theme]&&points.length>=2;
 note.hidden=!allowed;
 toggle.setAttribute("aria-disabled",String(points.length<2));toggle.setAttribute("aria-pressed",String(Boolean(enabled)));
 toggle.textContent=enabled?"Скрыть порядок дел":"Показать порядок дел";
 if(!enabled)return;
 const path=points.map((r,i)=>{routeIndex.set(r.id,i+1);return r.point;});
 const metro=theme==="metro",colors=metro?["#1b75aa","#985525","#546dad"]:["#e49654"];
 L.polyline(path,{interactive:false,weight:metro?8:6,color:metro?"#fff":"#182c32",opacity:.78,className:"nr-itinerary"}).addTo(itinerary);
 for(let i=1;i<path.length;i++){
  L.polyline([path[i-1],path[i]],{interactive:false,weight:metro?4.5:2.5,color:colors[(i-1)%colors.length],opacity:.97,dashArray:metro?null:"7 6",className:"nr-itinerary"}).addTo(itinerary);
 }
}
$("nr-itinerary-info")?.remove();
$("nr-itinerary-toggle")?.removeAttribute("aria-describedby");
$("nr-itinerary-toggle")?.addEventListener("click",event=>{
 if(!routeTheme()||event.currentTarget.getAttribute("aria-disabled")==="true")return;
 itineraryPrefs[theme]=!itineraryPrefs[theme];write(KEY+":itinerary:"+theme,itineraryPrefs[theme]);
 if(document.body.classList.contains("room-active"))window.dispatchEvent(new Event("room-theme-change"));else drawMap();
});
function pinIcon(r,cls){
 const complete=cls!=="drafting"&&(r.room?r.status==="done":done.has(r.id));
 const reward=rewardOf(r.reward);
 const createdAt=!isShared&&cls!=="drafting"?personalCreated(r.createdAt):0;
 const badge=!complete&&createdAt&&Date.now()-createdAt<PERSONAL_NEW_MS?'<b class="personal-mission-new" data-new-until="'+(createdAt+PERSONAL_NEW_MS)+'" aria-label="Новая миссия">NEW</b>':'';
 const markup='<span class="map-medallion"><svg class="mission-orbit" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="27" pathLength="100"/></svg><span class="pin '+cls+'" style="--pin:'+C[r.kind][2]+'">'+glyph(r.kind)+'</span>'+(reward?'<b class="pin-heart" aria-hidden="true">'+heartGlyph+'</b>':'')+badge+stopBadge(r.id)+'</span>';
 return L.divIcon({className:"mission-pin"+(cls==="drafting"?" pending-pin":"")+(complete?" mission-pin-done":""),html:markup,iconSize:[42,48],iconAnchor:[21,43],tooltipAnchor:[0,-20]});
}
function avatarContents(el,r){
 if(!r.room&&!isShared&&avatarUrl){const img=make("img");img.alt="";img.src=avatarUrl;el.append(img);return;}
 const from=field(r.sender,30);
 if(from)el.textContent=from.split(/\s+/u).slice(0,2).map(part=>Array.from(part)[0]).join("").toLocaleUpperCase("ru");
 else el.innerHTML=glyph(r.kind);
}
function syncAvatar(){
 const m=$("mission-form").elements,a=$("profile-preview");a.replaceChildren();
 avatarContents(a,{sender:m.sender.value,kind:m.kind.value||"other"});
 $("remove-avatar").hidden=!avatarUrl;
}
const gratefulFem=new Set(["ева","люсия","варя","варвара","елена","лена","анна","аня","мария","маша","екатерина","катя","ольга","настя","анастасия","алиса"]);
const gratefulMasc=new Set(["дмитрий","дима","данте","александр","алексей","кирилл","михаил","андрей","сергей","егор","иван","артём","артем"]);
function gratitude(sender){
 const name=field(sender,30);
 if(!name)return "Отправитель будет благодарен.";
 const first=name.split(/\s+/u)[0].toLocaleLowerCase("ru");
 if(gratefulFem.has(first))return name+" будет благодарна.";
 if(gratefulMasc.has(first))return name+" будет благодарен.";
 return name+" это оценит.";
}
function questPreview(r){
 const box=make("div","quest-preview"),head=make("header","quest-preview-head");
 if(routeIndex.has(r.id))box.append(make("span","nr-stop-caption","Остановка "+String(routeIndex.get(r.id)).padStart(2,"0")));
 const badge=make("span","quest-preview-badge");badge.setAttribute("aria-hidden","true");avatarContents(badge,r);
 const copy=make("div","quest-preview-copy");
 copy.append(make("strong","",r.title||"Название миссии"));
 if(r.sender)copy.append(make("small","quest-from","От: "+r.sender));
 head.append(badge,copy);const clock=deadlineBadge(r,"clock");if(clock)head.append(clock);box.append(head);
 if(rewardOf(r.reward)||r.recipient||r.sender){
  const meta=make("div","quest-meta");
  if(rewardOf(r.reward))meta.append(hearts(r.reward));
  if((rewardOf(r.reward)||r.sender)&&(!r.room||r.sender))meta.append(make("span","quest-gratitude",gratitude(r.sender)));
  if(r.recipient&&!r.room)meta.append(make("span","quest-to","Для: "+r.recipient));
  box.append(meta);
 }
 if(r.note)box.append(make("div","quest-text",r.note));
 const due=deadlineBadge(r,"due");if(due)box.append(due);
 if(r.recipient)box.append(make("small","quest-to-footer",r.room?(r.assignee?"Исполнитель: "+r.recipient:r.recipient):"Для: "+r.recipient));
 if(r.place)box.append(make("small","quest-place",r.place));
 return box;
}
function previewPlacement(pin){
 const p=map.latLngToContainerPoint(pin.getLatLng()),size=map.getSize();
 const ed=$("editor");
 const safeY=ed.open&&matchMedia("(max-width:760px)").matches
  ?Math.max(96,Math.min(size.y,ed.getBoundingClientRect().top-map.getContainer().getBoundingClientRect().top)):size.y;
 const width=Math.min(matchMedia("(max-width:760px)").matches?310:400,size.x-28),pad=14;
 if(size.x-p.x>=width+38+pad)return {direction:"right",offset:[32,0]};
 if(p.x>=width+38+pad)return {direction:"left",offset:[-32,0]};
 const shift=Math.min(size.x-pad-width/2,Math.max(pad+width/2,p.x))-p.x;
 return {direction:p.y>230||safeY-p.y<210?"top":"bottom",offset:[shift,p.y>230||safeY-p.y<210?-27:27]};
}
function positionPreview(){
 if(!previewPin?.getTooltip()?.isOpen())return;
 const tip=previewPin.getTooltip(),next=previewPlacement(previewPin);
 if(tip.options.direction===next.direction&&tip.options.offset[0]===next.offset[0]&&tip.options.offset[1]===next.offset[1])return;
 const el=tip.getElement();if(el)el.classList.remove("leaflet-tooltip-left","leaflet-tooltip-right","leaflet-tooltip-top","leaflet-tooltip-bottom");
 Object.assign(tip.options,next);tip.update();
}
function positionMissionPreview(){
 const dock=fixedMissionPreview;
 if(!dock?.isConnected||!fixedMissionPin||!map)return;
 const desktop=!matchMedia("(max-width:760px)").matches&&!document.body.classList.contains("android-shell");
 dock.classList.toggle("is-pin-anchored",desktop);
 if(!desktop){for(const property of ["left","top","--quest-card-fit","--quest-card-height"])dock.style.removeProperty(property);return}
 const el=fixedMissionPin.getElement();if(!el)return;
 const bounds=map.getContainer().getBoundingClientRect(),size=map.getSize(),p=el.getBoundingClientRect();
 const pad=12,gap=11,clamp=(n,max)=>Math.max(pad,Math.min(max-pad,n));
 const midX=(p.left+p.right)/2-bounds.left,midY=(p.top+p.bottom)/2-bounds.top;
 const l=p.left-bounds.left,r=p.right-bounds.left,t=p.top-bounds.top,b=p.bottom-bounds.top;
 const sideWidth=Math.floor(Math.max(l,size.x-r)-gap-pad);
 const fit=sideWidth>=220?sideWidth:size.x-pad*2;
 dock.style.setProperty("--quest-card-fit",Math.max(0,fit)+"px");
 if(sideWidth<220)dock.style.setProperty("--quest-card-height",Math.max(64,Math.floor(Math.max(t,size.y-b)-gap-pad))+"px");
 else dock.style.removeProperty("--quest-card-height");
 const w=dock.offsetWidth,h=dock.offsetHeight;if(!w||!h)return;
 const obstacles=[{left:l,right:r,top:t,bottom:b}];
 const leaders=$("nr-room-leaders");
 if(leaders?.getClientRects().length){
  const a=leaders.getBoundingClientRect();
  obstacles.push({left:a.left-bounds.left-6,right:a.right-bounds.left+6,top:a.top-bounds.top-6,bottom:a.bottom-bounds.top+6});
 }
 const candidates=[[r+gap,midY-h/2],[l-gap-w,midY-h/2],[midX-w/2,t-gap-h],[midX-w/2,b+gap]];
 let best;
 for(const [x,y] of candidates){
  const left=clamp(x,size.x-w),top=clamp(y,size.y-h);
  const overlap=obstacles.reduce((n,a)=>n+
   Math.max(0,Math.min(left+w,a.right)-Math.max(left,a.left))*
   Math.max(0,Math.min(top+h,a.bottom)-Math.max(top,a.top)),0);
  const score=(overlap?1e6+overlap:0)+Math.hypot(left-x,top-y);
  if(!best||score<best.score)best={left,top,score};
 }
 dock.style.left=Math.round(best.left)+"px";
 dock.style.top=Math.round(best.top)+"px";
}
function retireMissionPreview(dock){
 if(fixedMissionPreview===dock){
  fixedMissionPreview=null;fixedMissionDismiss=null;fixedMissionPin=null;
  fixedMissionObserver?.disconnect();fixedMissionObserver=null;
 }
 if(!dock.isConnected||dock.classList.contains("is-closing"))return;
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){dock.remove();return}
 dock.classList.add("is-closing");
 dock.setAttribute("aria-hidden","true");dock.inert=true;
 dock.addEventListener("animationend",()=>dock.remove(),{once:true});
 setTimeout(()=>dock.remove(),240);
}
function dismissOnMapGesture(){fixedMissionDismiss?.();}
if(map){
 map.on("dragstart",dismissOnMapGesture);
 const mapElement=map.getContainer();
 mapElement.addEventListener("wheel",e=>{
  if(e.isTrusted&&e.deltaY!==0&&map.scrollWheelZoom?.enabled()&&!e.target.closest?.(".fixed-mission-preview"))dismissOnMapGesture();
 },{passive:true});
 mapElement.addEventListener("touchmove",e=>{
  if(e.isTrusted&&e.touches.length>1&&map.touchZoom?.enabled()&&!e.target.closest?.(".fixed-mission-preview"))dismissOnMapGesture();
 },{passive:true});
}
function showPreview(pin,r,actions=null,close=null){
 const box=questPreview(r);
 if(actions){
  const row=make("div","room-quest-actions");row.setAttribute("role","group");row.setAttribute("aria-label","Действия с миссией");
  const take=make("button","accent room-quest-accept","Принять"),cancel=make("button","room-quest-cancel","Отмена");
  const status=make("p","room-quest-status");status.setAttribute("role","status");
  take.type=cancel.type="button";
  cancel.addEventListener("click",actions.cancel);
  take.addEventListener("click",async()=>{
   if(take.disabled)return;
   take.disabled=true;cancel.disabled=true;take.textContent="Принимаю…";status.textContent="";
   try{await actions.accept();}catch(e){
    const msg=e?.publicMessage??"Не удалось принять. Проверь подключение.";
    status.textContent=msg;ping(msg);
   }finally{take.disabled=false;cancel.disabled=false;take.textContent="Принять";}
  });
  row.append(take,cancel);box.append(row,status);
 }
 if(close||actions){
  const dock=make("div","fixed-mission-preview");
  dock.setAttribute("role","region");
  dock.setAttribute("aria-label","Карточка миссии: "+(r.title||"Миссия"));
  const dismiss=close||actions.cancel;
  if(dismiss){
   const cross=make("button","fixed-mission-close","×");cross.type="button";cross.setAttribute("aria-label","Закрыть карточку миссии");
   cross.addEventListener("click",dismiss);box.append(cross);
  }
  dock.append(box);
  L.DomEvent.disableClickPropagation(dock);L.DomEvent.disableScrollPropagation(dock);
  if(fixedMissionPreview)retireMissionPreview(fixedMissionPreview);
  fixedMissionPreview=dock;fixedMissionDismiss=dismiss;fixedMissionPin=pin;
  $("map").append(dock);
  positionMissionPreview();
  if(typeof ResizeObserver==="function"){
   fixedMissionObserver=new ResizeObserver(positionMissionPreview);
   fixedMissionObserver.observe(dock);
  }
  pin.once("remove",()=>retireMissionPreview(dock));
  return;
 }
 previewPin=pin;
 pin.bindTooltip(box,{...previewPlacement(pin),permanent:true,interactive:!!actions,className:"quest-tooltip"+(actions?" room-action-tooltip":""),opacity:1}).openTooltip();
}
function drawMap(){if(!map)return;drawItinerary();queueEdges();markers.clearLayers();
 for(const r of rows){if(!r.point)continue;
 const selected=r.id===focus;
 const pin=L.marker(r.point,{icon:pinIcon(r,selected?"focused":""),title:r.title}).addTo(markers);
 if(selected&&!$("editor").open)showPreview(pin,r,null,()=>{if(focus===r.id){focus=null;render()}});
 pin.on("click",e=>{if($("editor").open)useMapPoint(e.latlng);else activate(r,true)});
 }
 refreshPersonalNew();
}
function travelTo(point){
 const zoom=Math.max(map.getZoom(),15);
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){map.setView(point,zoom,{animate:false});return}
 const dist=map.latLngToContainerPoint(point).distanceTo(map.getSize().divideBy(2));
 const duration=Math.min(1.5,Math.max(.85,.82+dist/2300));
 map.stop().flyTo(point,zoom,{duration});
}
function activate(r,scroll=false,travel=false){
 focus=r.id;
 if(map&&r.point){
  if(travel)travelTo(r.point);else map.setView(r.point,Math.max(map.getZoom(),15));
 }
 render();
 if(scroll)document.querySelector(".card.active")?.scrollIntoView({block:"nearest",behavior:"smooth"});
}
function action(t,fn,group){const b=make("button","",t);b.type="button";b.addEventListener("click",fn);if(group)group.append(b);return b}
function render(){
 $("count").textContent=rows.length+" МИССИЙ · "+rows.filter(r=>done.has(r.id)).length+" ГОТОВО";
 $("share").disabled=!rows.length;
 $("list").replaceChildren();
 if(!rows.length){$("list").append(make("p","empty",invalid?"Ссылка повреждена или не поддерживается.":"Пока пусто. Добавь поручение или открой пример."));}
 for(const r of rows){
 const [label,sign,color]=C[r.kind],card=make("article","card"+(focus===r.id?" active":"")+(done.has(r.id)?" done":""));card.style.setProperty("--tag",color);card.dataset.kind=r.kind;
 const open=action("",e=>{activate(r);if(!e.detail)document.querySelector(".card.active .card-open")?.focus({preventScroll:true})});
 open.className="card-open";open.setAttribute("aria-label","Показать миссию: "+r.title);const b=make("span","badge");b.innerHTML=glyph(r.kind);b.setAttribute("aria-hidden","true");
 const name=make("div");name.append(make("span","type",label),make("h3","",r.title));open.append(b,name);const header=make("div","mission-list-head"),clock=deadlineBadge(r,"clock");header.append(open);if(clock)header.append(clock);card.append(header);
 if(rewardOf(r.reward))card.append(hearts(r.reward));
 if(r.note)card.append(make("p","",r.note));
 const due=deadlineBadge(r,"due");if(due)card.append(due);if(r.place||r.point)card.append(make("div","place",r.place||(r.point.join(", "))));
 const ops=make("div","card-ops");card.append(ops);
 action(done.has(r.id)?"Вернуть в список":"Готово",()=>{if(done.has(r.id))done.delete(r.id);else done.add(r.id);if(!write(KEY+":"+ns+":done",[...done]))ping("Отметка не сохранилась");render()},ops);
 action("Фото",()=>{photoId=r.id;$("photo").click()},ops);
 const del=action("Убрать фото",async()=>{try{await media("delete",r.id);forgetPhoto(r.id);render()}catch{ping("Не удалось удалить фото")}},ops);
 del.hidden=true;
 if(!isShared){
  action("Править",()=>openEditor(r),ops);
  action("Удалить",()=>{deleteId=r.id;$("delete-info").textContent="«"+r.title+"» и её метка исчезнут с этой доски. Уже отправленные копии не изменятся.";$("deletion").showModal()},ops).classList.add("remove-mission");
 }
 const img=make("img");img.hidden=true;img.alt="Фото к миссии";card.append(img);
 $("list").append(card);readPhoto(r,img,del);
 }
 drawMap();
}
function saveRows(next){if(!write(KEY,next)){ping("Браузер не сохранил изменения");return false}rows=next;return true}
let deleteId=null,roomDelete=null;
$("deletion").addEventListener("close",()=>{roomDelete=null;});
$("delete-confirm").onclick=async()=>{
 if(roomDelete){const remove=roomDelete;const btn=$("delete-confirm");if(btn.disabled)return;btn.disabled=true;
  try{await remove();$("deletion").close();}catch{ping("Не удалось удалить поручение. Проверь доступ и подключение.");}finally{btn.disabled=false;}return;
 }
 if(!deleteId||!rows.some(r=>r.id===deleteId)){$("deletion").close();return}
 const id=deleteId;
 if(!saveRows(rows.filter(r=>r.id!==id)))return;
 if(focus===id)focus=null;
 done.delete(id);write(KEY+":"+ns+":done",[...done]);
 media("delete",id).catch(()=>{});forgetPhoto(id);
 $("deletion").close();render();ping("Миссия удалена");
};
function icons(k){
 $("mission-form").elements.kind.value=k;
 $("icon-grid").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kind===k)));
 paintPoint();
}
for(const [k,[name,,color]] of Object.entries(C)){
 const b=action("",()=>{discardPresetUndo();icons(k)},$("icon-grid"));b.dataset.kind=k;b.style.setProperty("--icon-tone",color);
 const symbol=make("span","icon-symbol");symbol.innerHTML=glyph(k);b.append(symbol,make("span","icon-caption",name));b.setAttribute("aria-label",name);b.title=name;b.setAttribute("aria-pressed","false");
}
let activePreset=null,presetUndo=null;
function presetState(key){
 activePreset=key;
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===key)));
 $("undo-preset").hidden=!presetUndo;
}
function selectPreset(p){
 const [key,,title,note,kind,reward]=p,m=$("mission-form").elements;
 if(key===activePreset&&m.title.value===title&&m.note.value===note&&m.kind.value===kind&&Number(m.reward.value)===reward)return;
 presetUndo={title:m.title.value,note:m.note.value,kind:m.kind.value,reward:Number(m.reward.value),key:activePreset};
 m.title.value=title;m.note.value=note;m.kind.value=kind;m.reward.value=String(reward);
 icons(kind);setReward(reward);presetState(key);
}
function discardPresetUndo(){presetUndo=null;presetState(null)}
$("undo-preset").onclick=()=>{
 if(!presetUndo)return;
 const m=$("mission-form").elements,snapshot=presetUndo;
 m.title.value=snapshot.title;m.note.value=snapshot.note;
 m.kind.value=snapshot.kind;m.reward.value=String(snapshot.reward);
 icons(snapshot.kind);setReward(snapshot.reward);presetUndo=null;presetState(snapshot.key);
 document.querySelector('[data-preset="'+(snapshot.key??PRESETS[0][0])+'"]')?.focus({preventScroll:true});
};
PRESETS.forEach((p,i)=>{
 const [key,label,,,kind]=p;
 const b=action("",()=>selectPreset(p),$(i<7?"quick-quests":"extra-quests"));b.dataset.preset=key;b.setAttribute("aria-pressed","false");
 const g=make("span","quick-icon");g.innerHTML=glyph(kind);b.append(g,make("span","",label));
});
function setReward(n){
 $("mission-form").elements.reward.value=String(n);
 $("reward-grid").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.reward)===n)));
 paintPoint();
}
for(let n=0;n<=3;n++){
 const b=action(n?"":"Без награды",()=>{discardPresetUndo();setReward(n)},$("reward-grid"));b.dataset.reward=n;
 if(n){b.setAttribute("aria-label","Сердечки: "+n);b.append(hearts(n))}
}
const deadlinePicker=$("deadline-picker"), dueClock=$("due-clock");
const dueThemes={vi:"СРОК МИССИИ",vice:"ДЕДЛАЙН • VICE CITY",zelda:"ЖУРНАЛ ПОРУЧЕНИЙ"};
const dueDayFmt=new Intl.DateTimeFormat("ru",{day:"numeric",month:"long",year:"numeric"});
const dueMonthFmt=new Intl.DateTimeFormat("ru",{month:"long",year:"numeric"});
let dueDay,dueMonth;
function updateDeadlineSummary(){
 const time=deadlineValue($("mission-form").elements.deadline.value);
 $("deadline-summary").textContent=time?dueDayFmt.format(time)+" · "+clockShort.format(time):"Выбрать дату и время";
}
function dueDateOnly(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)}
function dueRender(){
 $("deadline-theme").textContent=dueThemes[document.documentElement.dataset.theme]||dueThemes.vi;
 $("due-month").textContent=dueMonthFmt.format(dueMonth).replace(/\s*г\.$/,"");
 $("due-prev").disabled=dueMonth.getFullYear()===2000&&dueMonth.getMonth()===0;
 $("due-next").disabled=dueMonth.getFullYear()===2099&&dueMonth.getMonth()===11;
 const grid=$("due-days"), y=dueMonth.getFullYear(),m=dueMonth.getMonth(),today=dueDateOnly(new Date());
 grid.replaceChildren();
 const offset=(new Date(y,m,1).getDay()+6)%7, last=new Date(y,m+1,0).getDate();
 for(let i=0;i<offset;i++)grid.append(make("span","day-empty"));
 for(let d=1;d<=last;d++){
  const date=new Date(y,m,d,12),b=make("button","due-day",String(d));
  b.type="button";b.dataset.day=d;b.tabIndex=(dueDay.getFullYear()===y&&dueDay.getMonth()===m?dueDay.getDate()===d:d===1)?0:-1;b.setAttribute("aria-label",dueDayFmt.format(date));b.setAttribute("aria-pressed",String(+dueDay===+date));
  if(+today===+date)b.setAttribute("aria-current","date");
  grid.append(b);
 }
 $("due-preview").textContent=dueDayFmt.format(dueDay).replace(/\s*г\.$/,"");
}
function dueDraft(date){
 dueDay=dueDateOnly(date);dueMonth=new Date(date.getFullYear(),date.getMonth(),1,12);
 dueClock.value=padTime(date.getHours())+":"+padTime(date.getMinutes());
 $("due-error").hidden=true;dueClock.removeAttribute("aria-invalid");dueRender();
}
$("deadline-open").onclick=()=>{
 const t=deadlineValue($("mission-form").elements.deadline.value),soon=new Date();
 soon.setMinutes(soon.getMinutes()+60,0,0);
 const todayEvening=new Date();todayEvening.setHours(20,0,0,0);
 deadlinePicker.querySelector('[data-due-quick="today"]').hidden=+todayEvening<=Date.now();
 dueDraft(t?new Date(t):soon);
 deadlinePicker.showModal();
};
for(const [id,delta] of [["due-prev",-1],["due-next",1]])$(id).onclick=()=>{
 dueMonth=new Date(dueMonth.getFullYear(),dueMonth.getMonth()+delta,1,12);dueRender();
 if($(id).disabled)$(delta===1?"due-prev":"due-next").focus();
};
$("due-days").onclick=e=>{
 const b=e.target.closest("button[data-day]");if(!b)return;
 dueDay=new Date(dueMonth.getFullYear(),dueMonth.getMonth(),Number(b.dataset.day),12);
 dueRender();$("due-days").querySelector('[aria-pressed="true"]')?.focus();
};
$("due-days").addEventListener("keydown",e=>{
 const button=e.target.closest("button[data-day]");
 const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
 if(!button||!move)return;
 e.preventDefault();
 const y=dueMonth.getFullYear(),m=dueMonth.getMonth(),next=new Date(y,m,Number(button.dataset.day)+move,12);
 if(next.getFullYear()<2000||next.getFullYear()>2099)return;
 if(next.getMonth()!==m){dueMonth=new Date(next.getFullYear(),next.getMonth(),1,12);dueRender()}
 const target=$("due-days").querySelector('[data-day="'+next.getDate()+'"]');
 $("due-days").querySelector('[tabindex="0"]')?.setAttribute("tabindex","-1");
 target.tabIndex=0;target.focus();
});
for(const b of deadlinePicker.querySelectorAll("[data-due-quick]"))b.onclick=()=>{
 const date=new Date(),value=b.dataset.dueQuick;
 if(value==="60")date.setMinutes(date.getMinutes()+60,0,0);
 else {
  if(value==="tomorrow")date.setDate(date.getDate()+1);
  date.setHours(20,0,0,0);
  if(value==="today"&&+date<=Date.now())return;
 }
 dueDraft(date);
};
function setMissionDeadline(value){
 const input=$("mission-form").elements.deadline;
 input.value=value;updateDeadlineSummary();input.dispatchEvent(new Event("input",{bubbles:true}));
 deadlinePicker.close();
}
$("due-clear").onclick=()=>setMissionDeadline("");
$("due-apply").onclick=()=>{
 const match=/^(\d{1,2}):?(\d{2})$/.exec(dueClock.value.trim());
 const h=match?Number(match[1]):-1, m=match?Number(match[2]):-1;
 const date=new Date(dueDay);date.setHours(h,m,0,0);
 if(!match||h>23||m>59||date.getHours()!==h||date.getMinutes()!==m||!deadlineOf(+date)){
  $("due-error").textContent="Укажи существующее местное время в формате ЧЧ:ММ, например 18:30.";
  $("due-error").hidden=false;dueClock.setAttribute("aria-invalid","true");dueClock.focus();return;
 }
 setMissionDeadline(inputDate(+date));
};
dueClock.addEventListener("input",()=>{
 const digits=dueClock.value.replace(/\D/g,"").slice(0,4);
 if(digits.length===4)dueClock.value=digits.slice(0,2)+":"+digits.slice(2); 
 $("due-error").hidden=true;dueClock.removeAttribute("aria-invalid");
});
dueClock.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("due-apply").click()}});
let pending=null,pendingSkin="";
function openEditor(r){const m=$("mission-form").elements;r=r||{title:"",kind:"other",note:"",place:"",point:null};
 discardPresetUndo();$("more-quests").open=false;editId=r.id??null;point=r.point;m.title.value=r.title;m.note.value=r.note;m.place.value=r.place;m.deadline.value=inputDate(r.deadline);updateDeadlineSummary();
 const profile=read(KEY+":last-profile",{sender:"Люсия",recipient:"Данте"});m.sender.value=r.sender??(!r.id?field(profile.sender,30):"");m.recipient.value=r.recipient??(!r.id?field(profile.recipient,30):"");
 $("quest-profile").open=false;syncAvatar();
 m.reward.value=String(rewardOf(r.reward));m.kind.value=r.kind;
 const room=document.body.classList.contains("room-active");
 $("editor").classList.toggle("room-editor",room);
 $("room-recipient").hidden=!room;
 $("room-editor-author").hidden=!room;
 $("room-editor-status").textContent="";
 m.roomAssignee.disabled=room&&!!r.id;
 if(room){
  m.roomAssignee.value=r.assignee??"";m.sender.value=r.sender||window.roomMapActions?.senderName()||"";m.recipient.value="";
  $("room-editor-author").textContent=m.sender.value?"От: "+m.sender.value:"Подставляю твой ник в комнате…";
 }
 $("edit-title").textContent=editId?"Правка миссии":"Новая миссия";
 if(!$("editor").open)$("editor").show();
 document.body.classList.add("editing-quest");drawMap();icons(r.kind);setReward(rewardOf(r.reward));
 if(!matchMedia("(max-width: 760px)").matches)m.title.focus({preventScroll:true});
}
function paintPoint(){
 queueEdges();
 $("coords").textContent=point?"Метка: "+point.join(", ")+" · можно перенести":"Кликни по карте, чтобы поставить метку.";
 if(!draftMarker)return;
 if(!point||!$("editor").open){draftMarker.clearLayers();pending=null;return}
 const m=$("mission-form").elements;
 const room=$("editor").classList.contains("room-editor");
 const r={kind:m.kind.value||"other",reward:Number(m.reward.value),title:m.title.value,note:m.note.value,place:m.place.value,sender:m.sender.value,recipient:room?(m.roomAssignee.value?m.roomAssignee.selectedOptions[0]?.textContent:"Общая миссия"):m.recipient.value,deadline:deadlineValue(m.deadline.value),status:room?window.roomMapActions?.editingStatus():undefined,assignee:room?m.roomAssignee.value:undefined,room};
 const skin=r.kind+":"+r.reward;
 if(!pending){
  pending=L.marker(point,{icon:pinIcon(r,"drafting"),interactive:false,keyboard:false}).addTo(draftMarker);pendingSkin=skin;showPreview(pending,r);
 }else{
  pending.setLatLng(point);
  if(pendingSkin!==skin){pending.setIcon(pinIcon(r,"drafting"));pendingSkin=skin}
  pending.setTooltipContent(questPreview(r));positionPreview();
 }
}
for(const n of ["title","note","place","sender","recipient","deadline","roomAssignee"])$("mission-form").elements[n].addEventListener("input",()=>{if(n==="title"||n==="note")discardPresetUndo();if(n==="sender")syncAvatar();paintPoint()});
$("add").onclick=()=>document.body.classList.contains("room-active")?window.roomMapActions?.open(null):openEditor();
$("fit").onclick=()=>document.body.classList.contains("room-active")?window.roomMapActions?.fit():fit();
const locateButton=$("locate-me");
locateButton.onclick=()=>{
 if(!map||!navigator.geolocation||!window.isSecureContext){ping("Геопозиция недоступна. Открой сайт по HTTPS.");return}
 locateButton.disabled=true;locateButton.textContent="Ищу…";
 const reset=()=>{locateButton.disabled=false;locateButton.textContent="Я на карте"};
 navigator.geolocation.getCurrentPosition(({coords})=>{
  reset();
  const p=[coords.latitude,coords.longitude],acc=coords.accuracy;
  if(!validPoint(p)){ping("Устройство не вернуло точную позицию.");return}
  privateLocation.clearLayers();
  if(Number.isFinite(acc)&&acc>0)L.circle(p,{radius:acc,weight:1,color:"#3f87e7",fillOpacity:.13,interactive:false}).addTo(privateLocation);
  const you=L.divIcon({className:"you-location",html:'<span class="you-dot"></span>',iconSize:[20,20],iconAnchor:[10,10]});
  L.marker(p,{icon:you,title:"Вы здесь",interactive:false,keyboard:false,zIndexOffset:900}).addTo(privateLocation);
  const bounds=Number.isFinite(acc)&&acc>120?L.latLng(p).toBounds(acc*2):null;
  const maxZoom=bounds?Math.max(3,Math.min(16,map.getBoundsZoom(bounds,false,[50,70]))):16;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce)map.setView(p,maxZoom,{animate:false});else map.flyTo(p,maxZoom,{duration:1.05});
  ping(Number.isFinite(acc)?"Вы здесь · точность около "+Math.max(1,Math.round(acc))+" м":"Вы здесь");
 },err=>{
  reset();
  if(err.code===1)ping("Доступ к геопозиции не разрешён. Его можно включить в настройках сайта.");
  else if(err.code===3)ping("Устройство не успело определить позицию. Попробуй ещё раз.");
  else ping("Не удалось определить позицию. Проверь, включена ли геолокация.");
 },{enableHighAccuracy:true,timeout:12000,maximumAge:0});
};

$("pick").onclick=()=>{if(!map){ping("Карта не загрузилась");return}picking=true;map.getContainer().classList.add("choosing-point");$("map-mode").textContent="КЛИК ПО КАРТЕ · ПОСТАВИТЬ МЕТКУ";$("map").scrollIntoView({block:"nearest"})};
function stopPicking(){picking=false;map?.getContainer().classList.remove("choosing-point");$("map-mode").textContent=isShared?"ОТКРОЙ МИССИЮ":"КЛИК ПО КАРТЕ · НОВАЯ МИССИЯ";paintPoint()}
function useMapPoint(latlng){
 if((isShared&&!document.body.classList.contains("room-active"))||$("theme-picker").open||$("sharing").open||$("deletion").open)return;
 const p=map.wrapLatLng(latlng);
 if(!validPoint([p.lat,p.lng])){ping("Выбери точку ближе к городу");return}
 const selected=[+p.lat.toFixed(5),+p.lng.toFixed(5)];
 if(document.body.classList.contains("room-active")&&!$("editor").open){window.roomMapActions?.open(selected);return}
 if($("editor").open){point=selected;stopPicking()}
 else openEditor({point:selected,title:"",kind:"other",note:"",place:""});
}
$("editor").addEventListener("close",()=>{if(deadlinePicker.open)deadlinePicker.close();document.body.classList.remove("editing-quest");point=null;stopPicking();drawMap()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!deadlinePicker.open&&$("editor").open&&!$("theme-picker").open&&!$("sharing").open&&!$("deletion").open){e.preventDefault();$("editor").close()}});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).close()));
$("mission-form").onsubmit=e=>{
 e.preventDefault();const m=e.currentTarget.elements;
 if($("editor").classList.contains("room-editor")){
  window.roomMapActions?.submit({id:editId,title:m.title.value,note:m.note.value,assignee:m.roomAssignee.value,point,kind:m.kind.value,reward:Number(m.reward.value),place:m.place.value,deadline:deadlineValue(m.deadline.value)},$("editor-save"));return;
 }
 const r=clean({id:editId||uid(),title:m.title.value,kind:m.kind.value,note:m.note.value,place:m.place.value,reward:Number(m.reward.value),sender:m.sender.value,recipient:m.recipient.value,deadline:deadlineValue(m.deadline.value),point});
 if(!r){ping("Добавь название");return}
 if(!editId&&rows.length>=60){ping("В доске помещается до 60 миссий");return}
 const createdAt=editId?personalCreated(rows.find(x=>x.id===editId)?.createdAt):Date.now();
 if(createdAt)r.createdAt=createdAt;
 if(saveRows(editId?rows.map(x=>x.id===editId?r:x):[...rows,r])){write(KEY+":last-profile",{sender:r.sender||"",recipient:r.recipient||""});$("editor").close();activate(r)}
};
$("sample").onclick=()=>{
 if(rows.length+3>60){ping("В доске помещается до 60 миссий");return}
 const demo=[
 {kind:"coffee",title:"Кофе на двоих",note:"Два капучино. Себе тоже возьми.",place:"Рядом с Технопарком",point:[55.69445,37.6640]},
 {kind:"shop",title:"Снабжение штаба",note:"Забрать что-нибудь к чаю.",place:"У метро",point:[55.69542,37.66455]},
 {kind:"pickup",title:"Встретиться после работы",note:"Отметь как выполнено, когда будете на месте.",place:"Точка встречи",point:[55.69635,37.66085]}].map(x=>({...x,id:uid()}));
 if(saveRows([...rows,...demo])){render();fit()}
};
$("choose-avatar").onclick=()=>$("quest-avatar").click();
function installAvatar(blob){
 if(avatarUrl)URL.revokeObjectURL(avatarUrl);
 avatarUrl=blob?URL.createObjectURL(blob):null;
 syncAvatar();if($("editor").open)paintPoint();else drawMap();
}
if(!isShared)media("get",avatarKey).then(blob=>{if(blob&&avatarRevision===0)installAvatar(blob)}).catch(()=>{});
$("quest-avatar").onchange=async e=>{
 const f=e.target.files?.[0];e.target.value="";if(!f)return;
 const revision=++avatarRevision;
 try{const blob=await imageBlob(f);if(revision!==avatarRevision)return;await media("put",avatarKey,blob);if(revision===avatarRevision)installAvatar(blob)}
 catch{ping("Не удалось сохранить аватар. Подойдёт JPG, PNG или WebP до 15 МБ.")}
};
$("remove-avatar").onclick=async()=>{
 const revision=++avatarRevision;
 try{await media("delete",avatarKey);if(revision===avatarRevision)installAvatar(null)}
 catch{ping("Не удалось убрать аватар.")}
};
$("photo").onchange=async e=>{
 const f=e.target.files?.[0],id=photoId;e.target.value="";if(!f||!id)return;
 try{const b=await imageBlob(f);await media("put",id,b);forgetPhoto(id);render();ping("Фото сохранено только в этом браузере")}catch{ping("Фото не сохранилось. Нужен JPG, PNG или WebP до 15 МБ и доступное хранилище.")}
};
let shareRevision=0;
async function updateURL(){
 const rev=++shareRevision;
 const checked=[...$("share-list").querySelectorAll("input:checked")].map(x=>x.value),selection=rows.filter(x=>checked.includes(x.id));let msg="",url="";
 $("share-url").value="";$("copy").disabled=true;
 if(!selection.length)msg="Выбери хотя бы одну миссию.";
 else if(selection.length>LIMIT)msg="На одну ссылку можно выбрать до восьми миссий.";
 else{
  $("share-note").textContent="Собираю короткую ссылку…";
  const code=await shortToken(selection);if(rev!==shareRevision)return;
  if(code.length>MAXCODE)msg="Ссылка слишком длинная. Выбери меньше миссий или сократи описания.";
  else{const u=new URL(location.href);u.search="";u.hash="missions="+code;url=u.href;msg="Данные миссий находятся в самой ссылке. Фото и отметки не передаются."}
 }
 $("share-url").value=url;$("share-note").textContent=msg;$("copy").disabled=!url;
}
$("share").onclick=()=>{
 $("share-list").replaceChildren();
 for(const r of rows){const l=make("label"),i=document.createElement("input");i.type="checkbox";i.value=r.id;i.checked=focus?focus===r.id:rows.length===1;i.addEventListener("change",updateURL);l.append(i,document.createTextNode(r.title));$("share-list").append(l)}
 updateURL();$("sharing").showModal();
};
$("copy").onclick=async()=>{
 const u=$("share-url");u.focus();u.select();
 try{await navigator.clipboard.writeText(u.value);$("share-note").textContent="Ссылка скопирована. Фото и отметки не передаются."}catch{$("share-note").textContent="Ссылка выделена. Нажми Ctrl+C, чтобы её скопировать."}
};
if(isShared){
 document.body.classList.add("shared-board");
 $("title").textContent=invalid?"Нет миссий":"Полученные поручения";
 ["mode","lede","add","share","sample"].forEach(k=>$(k).hidden=true);
 document.querySelector(".board .local").hidden=true;
 $("home").hidden=false;
}
window.addEventListener("hashchange",()=>location.reload());
stopPicking();render();fit();
function guessKind(title){
 const preset=PRESETS.find(p=>p[2]===title);
 return preset?.[4]&&Object.hasOwn(C,preset[4])?preset[4]:"other";
}
function roomKind(task){return Object.hasOwn(C,task.kind)?task.kind:guessKind(task.title);}
window.roomMapHost={
 map,isShared,
 openRoomEditor(point,entry){
  openEditor(entry?{...entry,kind:roomKind(entry),place:entry.place??"",note:entry.note??"",point:entry.point??null}:{title:"",note:"",place:"",kind:"other",point});
 },
 deleteRoomTask(title,remove){
  roomDelete=remove;$("delete-info").textContent="«"+title+"» исчезнет с доски и карты у всех участников комнаты.";$("deletion").showModal();
 },
 kindFor:roomKind,
 details(t){return {clock:deadlineBadge(t,"clock"),due:deadlineBadge(t,"due"),reward:rewardOf(t.reward)?hearts(t.reward):null};},
 closeRoomEditor(){if($("editor").open&&$("editor").classList.contains("room-editor"))$("editor").close();},
 pinFor(task,_unread,focused){
  if(task.status!=="open")return pinIcon({id:task.id,kind:roomKind(task),reward:task.reward,status:task.status,room:true},focused?"focused":"");
  const markup='<span class="map-medallion available-mission-medallion"><span class="available-mission-pin">'+availableMark+'</span>'+(rewardOf(task.reward)?'<b class="pin-heart" aria-hidden="true">'+heartGlyph+'</b>':'')+stopBadge(task.id)+'</span>';
  return L.divIcon({className:"mission-pin room-mission-open"+(focused?" room-mission-focused":""),html:markup,iconSize:[48,48],iconAnchor:[24,43],tooltipAnchor:[0,-21]});
 },
 glyphFor(task){return glyph(roomKind(task));},
 refreshRoomAuthor(){
  if(!$("editor").open||!$("editor").classList.contains("room-editor"))return;
  const m=$("mission-form").elements,name=window.roomMapActions?.senderName();
  if(!name||m.sender.value===name)return;
  m.sender.value=name;$("room-editor-author").textContent="От: "+name;paintPoint();
 },
 previewRoom(pin,task,actions,close){if(!$("editor").open)showPreview(pin,{...task,kind:roomKind(task),room:true},actions,close);},
 announceRoom:ping,
 pickRoomPoint(p){if(!$("editor").open)return false;useMapPoint(p);return true;},

 setActive(active){
  if(!map)return;
  if(active){markers.remove();drawItinerary();queueEdges();}
  else{roomEdgeTasks=[];roomEdgeFocus="";markers.addTo(map);drawMap();}
 },
 setRoomEdges(tasks,selected){
  roomEdgeTasks=tasks.map(r=>({...r,edgeAlert:r.status==="open",kind:roomKind(r),room:true,edgeKey:"room-"+r.id}));
  roomEdgeFocus=selected;drawItinerary();queueEdges();
 },
 travelRoom(point){if(map)travelTo(point);
 }
};
window.dispatchEvent(new Event("room-map-ready"));

})();
