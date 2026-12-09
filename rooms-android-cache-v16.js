import {memberContact,setMemberContact} from './room-member-contact.js?v=1';
import {createRoomUnread,renderRoomUnread} from './room-unread.js?v=1';
import {createRoomRatingUI} from './room-rating-ui.js?v=32';
import {prepareRatingWrite} from './room-rating.js?v=28';
import {createRoomRetention} from './room-retention.js?v=20';
import {displayInvite,invitationUrl} from './invite-link.js?v=8';
import {firebaseConfig} from './firebase-config.js?v=2';
import {createBoardCache} from './rooms-board-cache-v15.js?v=16';

const $=id=>document.getElementById(id);
const inline=!!$('room-dialog');
const dialog=$('room-dialog');
const legacyEntry=document.body.hasAttribute('data-room-entry');
const guestKey='rooms.local-mode';
const guestSelected=()=>{try{return localStorage.getItem(guestKey)==='1';}catch{return false;}};
const guestButton=$('room-guest');
if(dialog&&guestButton){
 guestButton.onclick=()=>{
  if(dialog.dataset.step!=='app'){
   try{localStorage.setItem(guestKey,'1');}catch{}
  }
  dialog.close();
 };
 dialog.addEventListener('cancel',e=>{if(dialog.dataset.step!=='app')e.preventDefault();});
}
const message=t=>{$('message').textContent=t;if(inline)$('room-notice').textContent=t;};
const authFeedback=(value,kind='info')=>{
 const login=$('login'), verify=$('verify'), targets=[$('auth-feedback'),$('verify-feedback')];
 const target=verify&&!verify.hidden?targets[1]:login&&!login.hidden?targets[0]:null;
 targets.forEach(other=>{if(other&&other!==target)other.textContent='';});
 if(!target){if(value)message(value);return;}
 target.dataset.kind=kind;
 target.textContent=value;
 if(value&&kind==='error'){
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest',inline:'nearest'});
 }
};
const button=(label,fn)=>{
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;
};
async function run(e,fn,feedback=message) {
 e?.preventDefault();
 const b=e?.submitter;
 if(b)b.disabled=true;
 try { message('');if(feedback!==message)feedback('');await fn(); }
 catch(err) {
  const explanations={'permission-denied':'Нет доступа. Проверь приглашение или обратись к владельцу комнаты.',
   'auth/email-already-in-use':'Эта почта уже используется. Войди или сбрось пароль.',
   'auth/weak-password':'Пароль слишком короткий. Введи не меньше 6 символов.',
   'auth/invalid-email':'Проверь, правильно ли написан адрес почты.',
   'auth/too-many-requests':'Слишком много попыток. Попробуй позже.',
   'auth/invalid-credential':'Не удалось войти. Проверь почту и пароль. Если пароль не помнишь, нажми «Сбросить пароль».',
   'auth/network-request-failed':'Не удалось связаться с сервисом. Проверь подключение.',
   'unavailable':'Нет связи с базой. Попробуй ещё раз, когда появится сеть.'};
  const code=['auth/wrong-password','auth/user-not-found','auth/invalid-login-credentials'].includes(err.code)?'auth/invalid-credential':err.code;
  feedback(explanations[code]||(err.publicMessage??'Не получилось. Проверь подключение и попробуй ещё раз.'),'error');
 } finally {if(b)b.disabled=false;}
}
const publicError=publicMessage=>({publicMessage});
let audio;
function play() {
 if(audio?.state!=='running')return;
 const osc=audio.createOscillator(), gain=audio.createGain();
 osc.frequency.setValueAtTime(590,audio.currentTime);osc.frequency.setValueAtTime(790,audio.currentTime+.09);
 gain.gain.setValueAtTime(.08,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.30);
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.31);
}
const nativeSound=()=>typeof window.RoomsNative?.postMessage==='function';
const nativeV3=()=>window.top===window&&location.origin==='https://jeronimo701.github.io'
 && location.pathname==='/na-rayone-rooms/rooms.html'&&window.__roomsAndroidV3===true&&nativeSound();
// Android's WebMessageListener exposes its object at document start; the tab
// helper's v3 marker is only set at onPageFinished.
const nativeCache=window.top===window&&location.origin==='https://jeronimo701.github.io'
 &&location.pathname==='/na-rayone-rooms/rooms.html'&&nativeSound();
let deviceCache=null;
if(nativeCache){
 try{deviceCache=createBoardCache(localStorage)}catch{}
 if('serviceWorker' in navigator)window.addEventListener('load',()=>{
  // Only this entry point is controlled; the main website and admin remain unchanged.
  navigator.serviceWorker.register('./rooms-app-cache.js',{scope:'./rooms.html'}).then(r=>r.update()).catch(()=>{});
 },{once:true});
}
function sendNativeV3(value){
 if(!nativeV3())return false;
 try{window.RoomsNative.postMessage(typeof value==='string'?value:JSON.stringify(value));return true;}
 catch{return false;}
}
$('sound').onclick=()=>run(null,async()=>{
 if(nativeSound()){window.RoomsNative.postMessage('enable');return;}
 if(audio){await audio.close();audio=null;$('sound').textContent='Включить звук';return;}
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw publicError('В этом браузере звуковой сигнал недоступен.');
 audio=new Audio();await audio.resume();play();$('sound').textContent='Выключить звук';
});
const invitePattern=/^([a-zA-Z0-9]{20})\.([a-f0-9]{48})$/;
const tokenInput=$('join').elements.code;
const sharedEntry=location.hash.startsWith('#missions=');
const inviteHash=new URLSearchParams(location.hash.slice(1)).get('join');
const inviteKey='rooms.pending-invite';
let inviteFragment=inviteHash;
try{
 if(inviteFragment&&invitePattern.test(inviteFragment))sessionStorage.setItem(inviteKey,inviteFragment);
 else if(!sharedEntry)inviteFragment=sessionStorage.getItem(inviteKey);
}catch{}
function clearInvite(){try{sessionStorage.removeItem(inviteKey);}catch{}}
const directRoom=new URLSearchParams(location.search).get('room');
const startsManage=location.hash==='#manage'||!!(inviteFragment&&invitePattern.test(inviteFragment));
const lastBoardKey=uid=>'active-room:'+uid;
const roomId=v=>typeof v==='string'&&/^[a-zA-Z0-9]{20}$/.test(v);
function readBoard(uid){try{return localStorage.getItem(lastBoardKey(uid))??'';}catch{return '';}}
function rememberBoard(uid,board){try{localStorage.setItem(lastBoardKey(uid),board);}catch{}}
function hasRememberedRoom(){
 try{return Object.keys(localStorage).some(key=>key.startsWith('active-room:')&&roomId(localStorage.getItem(key)));}catch{return false;}
}
function updateRoomButton(name=''){
 if(!inline)return;
 const label=$('room-selection-label'),detail=$('room-selection-name');
 label.textContent=name?'◈ Комната':'◈ Комнаты';
 detail.textContent=name;detail.hidden=!name;detail.title=name;
}
if(inviteFragment&&invitePattern.test(inviteFragment)){
 tokenInput.value=inviteFragment;$('join-panel').open=true;
 if(inviteHash)history.replaceState(null,'',location.pathname+location.search);
}
function inviteFrom(raw){
 const text=raw.trim();if(invitePattern.test(text))return invitePattern.exec(text);
 let invite;
 try {invite=new URLSearchParams(new URL(text).hash.slice(1)).get('join');} catch {}
 return invitePattern.exec(invite??'');
}
const mapStart=[55.695017,37.662776],tabTips={
 board:'Свободные поручения комнаты. Нажми «Принять», и миссия появится в «Моих задачах».',
 mine:'Твои входящие и поручения, которые ты назначил другим. «Готово» отмечает выполнение.',
 done:'Новые выполненные миссии хранятся 3 дня, затем удаляются при открытой комнате. Старые записи остаются.'
};
const goodPoint=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.abs(v[0])<=85&&Math.abs(v[1])<=180;
const data=(snap)=>snap.docs.map(x=>({id:x.id,...x.data()}));
const dev=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('emulator');
if(!firebaseConfig&&!dev)message('Комнаты ещё не подключены к серверу. Обычная карта работает отдельно.');
else if(!inline)run(null,start);
else{
 let starting=false;
 const begin=async()=>{
  if(starting)return;starting=true;
  $('room-quick-status').textContent='Загружаю комнаты…';
  try{await start()}catch{starting=false;$('room-quick-status').textContent='Комнаты не загрузились. Открой меню ещё раз.';message('Не удалось подключиться к комнатам.');if(!sharedEntry&&!guestSelected()&&!dialog.open)dialog.showModal();}
 };
 $('room-quick-menu').addEventListener('toggle',()=>{if($('room-quick-menu').open)begin()});
 $('room-toggle').onclick=()=>{if(!dialog.open)dialog.showModal();$('room-quick-menu').open=false;begin();};
 if(startsManage||roomId(directRoom)||(!sharedEntry&&(legacyEntry||!guestSelected()||hasRememberedRoom())))begin();
}
async function start() {
 if(inline&&startsManage&&!dialog.open)dialog.showModal();
 const [core,A,F]=await Promise.all(['app','auth','firestore'].map(name=>import('https://www.gstatic.com/firebasejs/11.10.0/firebase-'+name+'.js')));
 const app=core.initializeApp(dev?{apiKey:'demo-key',projectId:'demo-rayrooms',appId:'demo-rayrooms'}:firebaseConfig);
 const auth=A.getAuth(app), db=F.getFirestore(app);
 if(dev){A.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080);}
 const rooms=F.collection(db,'rooms');
 const ratingUI=createRoomRatingUI({F,db});
 const ownRoom=(u,r)=>F.doc(db,'users',u,'roomRefs',r);
 const memberships=u=>F.collection(db,'users',u,'roomRefs');
 const roomDoc=r=>F.doc(rooms,r);
 const members=r=>F.collection(roomDoc(r),'members');
 const tasks=r=>F.collection(roomDoc(r),'tasks');
 const retention=createRoomRetention(F,db,tasks);
 const invites=r=>F.collection(roomDoc(r),'invites');
 const now=F.serverTimestamp;
 const canReturn=(t,uid)=>!!uid&&t?.status==='assigned'&&t.assignee===uid&&t.claimedFromBoard===true;
 const quota=(r,u)=>F.doc(roomDoc(r),'missionQuotas',u);
 const policy=r=>F.doc(roomDoc(r),'settings','missions');
 const mute=(r,u)=>F.doc(roomDoc(r),'mutes',u);
 async function createTask(r,u,fields,assignee,point){
  const ref=F.doc(tasks(r)),q=quota(r,u);
  return F.runTransaction(db,async tx=>{
   const [m,p,used]=await Promise.all([tx.get(mute(r,u)),tx.get(policy(r)),tx.get(q)]);
   if(m.exists())throw publicError('В этой комнате тебе отключили создание миссий.');
   const limit=p.data()?.limit??5,count=used.data()?.count??0;
   if(count>=limit)throw publicError('Лимит: '+limit+' активных миссий. Дождись завершения или удали свою ненужную миссию.');
   tx.set(q,{count:count+1,task:ref.id});
   tx.set(ref,{...fields,author:u,assignee,status:assignee?'assigned':'open',createdAt:now(),tracked:true,...(goodPoint(point)?{point}:{})});
  });
 }
 async function releaseSlot(tx,r,t,id){
  if(!t.tracked||t.status==='done')return;
  const q=quota(r,t.author),count=(await tx.get(q)).data()?.count??0;
  tx.set(q,{count:count-1,task:id});
 }
 function deleteTask(r,id){
  return F.runTransaction(db,async tx=>{
   const ref=F.doc(tasks(r),id),t=(await tx.get(ref)).data();if(!t)return;
   if(t.author!==current?.uid&&activeRooms.get(r)?.owner!==current?.uid)
    throw publicError('Удалить миссию может её автор или владелец комнаты.');
   await releaseSlot(tx,r,t,id);tx.delete(ref);
  });
 }
 let editing=null,focusedMission='';
 let current=null,selected='',requestedRoom='',utab='board',activeRooms=new Map(),roster=[],unRefs=()=>{},unMembers=()=>{},unOwnRoom=()=>{},unRoomName=()=>{},generation=0;
 const streams=new Map(),roomUnread=createRoomUnread();
 const updateRoomAlerts=()=>renderRoomUnread(document,activeRooms.keys(),selected,roomUnread);
 let notificationRooms=null;
 // Only the intended native bridge, only server-confirmed membership, and no credentials.
 window.__roomsNotificationRooms=()=>nativeV3()&&current&&notificationRooms
  ? notificationRooms.map(pair=>pair.slice()) : null;

 let roomMap, pinLayer, ghost, draftPoint=null,fitOnLoad=false;
 if(inline){
  window.roomMapActions={
   open:point=>{if(selected&&!dialog.open){editing=null;window.roomMapHost?.openRoomEditor(point);}},
   editingStatus:()=>editing?.status,
   senderName:()=>roomSender(current?.uid),
   submit:async(draft,submitter)=>{
    const status=$('room-editor-status');status.textContent='';
    const room=selected,uid=current?.uid;
    if(!room||!uid){status.textContent='Сначала выбери комнату.';return;}
    const title=draft.title.trim(),assignee=draft.assignee;
    if(!title){status.textContent='Дай поручению название.';return;}
    if(submitter.disabled)return;
    submitter.disabled=true;
    try{
     const edit=draft.id&&editing?.id===draft.id;
     if(draft.id&&!edit)throw publicError('Открой поручение заново.');
     const fields={title,note:draft.note.trim(),kind:draft.kind,reward:draft.reward,place:draft.place.trim(),deadline:draft.deadline};
     if(edit){
      await F.updateDoc(F.doc(tasks(room),draft.id),{...fields,point:goodPoint(draft.point)?draft.point:F.deleteField()});
     }else await createTask(room,uid,fields,assignee,draft.point);
     if(selected!==room||current?.uid!==uid)return;
     window.roomMapHost?.closeRoomEditor();
     if(!edit)switchTab(assignee?'mine':'board');
     message(edit?'Изменения сохранены.':assignee?'Поручение назначено.':'Поручение на общей доске.');
    }catch(e){
     if(selected===room)status.textContent=e.publicMessage??(e.code==='permission-denied'?'Нет доступа к комнате или участник больше в ней не состоит.':'Не удалось сохранить поручение. Проверь подключение и попробуй ещё раз.');
    }finally{submitter.disabled=false;}
   },
   locate:id=>{
    if(!selected||!roomMap)return;
    const t=streams.get(selected)?.rows.find(row=>row.id===id);
    if(!t||!goodPoint(t.point)||!(t.status==='open'||t.status==='assigned'&&(t.assignee===current?.uid||t.author===current?.uid)||t.status==='done'&&utab==='done'))return;
    // Reaching the location does not select or mark the mission read.
    if(focusedMission){focusedMission='';renderTasks();}
    window.roomMapHost?.travelRoom(t.point);
   },
   fit:()=>{if(selected){fitOnLoad=true;renderTasks();}}
  };
  window.addEventListener('room-map-ready',()=>{
   if(selected){setupMap();window.roomMapHost?.setActive(true);renderTasks();}
  });
 }
 function setupMap(){
  if(roomMap||!window.L)return;
  if(inline){
   roomMap=window.roomMapHost?.map;
   if(roomMap)pinLayer=window.L.layerGroup().addTo(roomMap);
   return;
  }
  const L=window.L;
  roomMap=L.map('room-map',{scrollWheelZoom:true}).setView(mapStart,14);
  const status=$('room-map-status');
  const loading=text=>{status.textContent=text;status.hidden=!text;};
  const unavailable='Подложка не загрузилась. Точки и поручения доступны; чтобы повторить загрузку, обнови страницу.';
  loading('Загружаю карту…');
  try{
   if(!L.maplibreGL)throw new Error('Map library unavailable');
   const layer=L.maplibreGL({
    style:'https://tiles.openfreemap.org/styles/liberty',interactive:false,
    attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
   }).addTo(roomMap);
   const vector=layer.getMaplibreMap();
   const timeout=setTimeout(()=>loading(unavailable),12000);
   const ready=()=>{clearTimeout(timeout);loading('');};
   if(vector.loaded())ready();else vector.once('load',ready);
  }catch{loading(unavailable);}
  pinLayer=L.layerGroup().addTo(roomMap);
  roomMap.on('click',e=>{
   if(!selected)return;
   const {lat,lng}=roomMap.wrapLatLng(e.latlng);
   const coord=[Number(lat.toFixed(5)),Number(lng.toFixed(5))];if(!goodPoint(coord))return;
   openTask(coord);
  });
 }
 window.addEventListener('room-theme-change',()=>{if(inline&&selected)renderTasks()});
 const iconFor=(draft,unread=false)=>window.L.divIcon({className:'room-map-icon',html:draft?'<div class="room-pin" data-draft></div>':unread?'<div class="room-pin room-pin-new"><span>!</span></div>':'<div class="room-pin"></div>',iconSize:unread?[34,34]:[24,24],iconAnchor:unread?[17,32]:[12,23]});
 let rememberedFor='',viewed=new Set();
 function loadSeen(){
  const key='room-seen:'+current.uid+':'+selected;
  if(rememberedFor!==key){rememberedFor=key;try{viewed=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{viewed=new Set()}}
 }
 function see(id){loadSeen();viewed.add(id);try{localStorage.setItem(rememberedFor,JSON.stringify([...viewed].slice(-400)))}catch{}}
 const unseen=t=>t.author!==current.uid&&t.status!=='done'&&!viewed.has(t.id);
 function switchTab(tab){utab=tab;document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tab===utab)));renderTasks();}

 function roomSender(uid){return roster.find(x=>x.id===uid)?.nick??(uid&&uid===current?.uid?current.displayName?.trim()||'':'');}
 function focusCard(id){
  const card=[...$('tasks').children].find(e=>e.dataset.task===id);
  if(!card)return;
  card.focus({preventScroll:true});card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  $('tasks').querySelector('.map-selected')?.classList.remove('map-selected');card.classList.add('map-selected');
 }
 function closeMapQuest(id){
  if(focusedMission!==id)return;
  focusedMission='';renderTasks();
 }
 if(inline)document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&focusedMission&&!Array.from(document.querySelectorAll('dialog')).some(d=>d.open)){
   closeMapQuest(focusedMission);
  }
 });
 function paintPins(rows,ready){
  if(!roomMap||!selected)return;
  loadSeen();pinLayer.clearLayers();
  if(inline)window.roomMapHost?.setRoomEdges(rows.filter(t=>goodPoint(t.point)).map(t=>({...t,edgeAlert:t.status==='open'||unseen(t)})),focusedMission);
  const coordinates=[];
  for(const task of rows){
   if(!goodPoint(task.point))continue;
   coordinates.push(task.point);
   const title=(task.status==='open'?'Свободная миссия: ':unseen(task)?'Новая миссия: ':'')+task.title;
   const marker=window.L.marker(task.point,{icon:(inline&&window.roomMapHost?.pinFor(task,unseen(task),focusedMission===task.id))||iconFor(false,unseen(task)),title,alt:title,bubblingMouseEvents:false}).addTo(pinLayer);
   if(inline){
    if(focusedMission===task.id){
     const r=selected,uid=current.uid;
     window.roomMapHost?.previewRoom(marker,{...task,sender:roomSender(task.author),recipient:task.assignee?(roster.find(x=>x.id===task.assignee)?.nick??'Участник'):'Общая миссия'},task.status==='open'?{
      cancel:()=>closeMapQuest(task.id),
      accept:async()=>{
       if(selected!==r||current?.uid!==uid)throw publicError('Сначала выбери комнату.');
       try{await updateTask(r,task.id,false,uid);}
       catch(e){
        if(e?.code==='permission-denied')throw publicError('Нет доступа к этой миссии.');
        throw e;
       }
       if(selected!==r||current?.uid!==uid)return;
       focusedMission='';switchTab('mine');message('Миссия принята. Она в «Моих задачах».');
       window.roomMapHost?.announceRoom('Миссия в «Моих задачах»');
      }
     }:null,()=>closeMapQuest(task.id));
    }
   }else{const text=document.createElement('span');text.textContent=task.title;marker.bindTooltip(text);}
   marker.on('click',e=>{
    if(inline&&window.roomMapHost?.pickRoomPoint(e.latlng))return;
    see(task.id);focusedMission=task.id;
    if(inline)roomMap.setView(task.point,Math.max(roomMap.getZoom(),15));
    switchTab(task.status==='done'?'done':task.status==='open'?'board':'mine');
    if(!inline||!matchMedia('(max-width:760px)').matches&&task.status!=='open')focusCard(task.id);
    if(inline&&task.status==='open'&&e.originalEvent?.type==='keypress')requestAnimationFrame(()=>$('map').querySelector('.room-quest-accept')?.focus({preventScroll:true}));
   });
  }
  if(fitOnLoad&&ready){
   fitOnLoad=false;
   if(inline&&!coordinates.length){message('В этой комнате пока нет поручений с точками.');return;}
   if(coordinates.length===1)roomMap.setView(coordinates[0],16);
   else if(coordinates.length)roomMap.fitBounds(coordinates,{padding:[40,65],maxZoom:16});
  }
 }
 function manageRooms(show){
  if(inline){
   if(show&&!dialog.open)dialog.showModal();
   if(!show&&dialog.open)dialog.close();
   return;
  }
  $('room-settings').hidden=!show;
  const toggle=$('room-toggle');toggle.setAttribute('aria-expanded',String(show));toggle.textContent=show&&selected?'Закрыть настройки комнаты':'Мои комнаты и приглашения';
  if(roomMap)requestAnimationFrame(()=>roomMap.invalidateSize({pan:false}));
 }
 function setDraftPoint(point){
  draftPoint=point;$('clear-point').hidden=!point;
  $('draft-point').textContent=point?'Точка выбрана. Нажми другое место на карте, если нужно её перенести.':'Точка не обязательна. Нажми на карту, если нужно указать место.';
  if(ghost){ghost.remove();ghost=null;}
  if(point&&roomMap)ghost=window.L.marker(point,{icon:iconFor(true),interactive:false,keyboard:false}).addTo(roomMap);
 }
 function openTask(point){
  const wasClosed=$('task').hidden;
  $('task').hidden=false;$('new-task').setAttribute('aria-expanded','true');
  if(point||wasClosed)setDraftPoint(point);
  if(wasClosed){
   $('task').scrollIntoView({block:'nearest'});
   $('task').elements.title.focus({preventScroll:true});
  }
 }
 function resetTask(){
  $('task').reset();$('task').hidden=true;$('new-task').setAttribute('aria-expanded','false');
  setDraftPoint(null);
 }
 $('new-task').onclick=()=>inline?window.roomMapActions?.open(null):openTask(null);
 $('task-cancel').onclick=()=>{resetTask();$('new-task').focus({preventScroll:true})};
 $('clear-point').onclick=()=>setDraftPoint(null);
 if(!inline)$('room-toggle').onclick=()=>{$('room-quick-menu').open=false;manageRooms($('room-settings').hidden);};
 document.addEventListener('click',e=>{if(!$('room-quick-menu').contains(e.target))$('room-quick-menu').open=false;});

 const loginState=(step)=>{
  $('login').hidden=step!=='login';$('verify').hidden=step!=='verify';$('app').hidden=step!=='app';$('logout').hidden=step==='login';
  if(dialog&&guestButton){
   dialog.dataset.step=step;
   guestButton.textContent=step==='app'?'Вернуться на карту':'Продолжить без регистрации';
   $('room-guest-help').hidden=step==='app';
  }
 };
 const credentials=()=>$('auth').elements;
 $('auth').addEventListener('invalid',e=>{
  if(!$('auth-feedback'))return; // Old HTML may still be cached.
  e.preventDefault();
  const field=e.target;
  const first=[credentials().email,credentials().pass].find(input=>!input.validity.valid);
  if(field!==first)return;
  authFeedback(field.name==='email'?'Введи корректный адрес почты.':'Введи пароль: не меньше 6 символов.','error');
  field.focus();
 },true);
 $('auth').onsubmit=e=>run(e,async()=>{
  const f=credentials(),mail=f.email.value.trim(),password=f.pass.value;
  if(e.submitter?.value==='register'){
   const {user}=await A.createUserWithEmailAndPassword(auth,mail,password);
   await A.sendEmailVerification(user);authFeedback('Отправила ссылку для подтверждения.');
  }else await A.signInWithEmailAndPassword(auth,mail,password);
  f.pass.value='';
 },authFeedback);
 $('reset').onclick=()=>run(null,async()=>{
  if(!credentials().email.reportValidity())return;
  await A.sendPasswordResetEmail(auth,credentials().email.value.trim());authFeedback('Если учётная запись есть, письмо придёт на эту почту.');
 },authFeedback);
 const verifyButtons=['resend','check','revise-credentials'].map($).filter(Boolean);
 let verificationBusy=false;
 async function verifyAction(fn){
  const user=auth.currentUser;
  if(!user||verificationBusy)return;
  verificationBusy=true;
  verifyButtons.forEach(b=>b.disabled=true);
  try{await run(null,()=>fn(user),authFeedback);}
  finally{verificationBusy=false;verifyButtons.forEach(b=>b.disabled=false);}
 }
 $('resend').onclick=()=>verifyAction(async user=>{
  await A.sendEmailVerification(user);
  authFeedback('Письмо отправлено. Проверь также папку «Спам».');
 });
 $('check').onclick=()=>verifyAction(async user=>{
  await A.reload(user);
  if(auth.currentUser!==user)return;
  if(!user.emailVerified)throw publicError('Адрес пока не подтверждён.');
  await user.getIdToken(true);
  if(auth.currentUser===user)session(user);
 });
 if($('revise-credentials'))$('revise-credentials').onclick=()=>verifyAction(async user=>{
  const mail=user.email??'';
  await A.signOut(auth);
  const f=credentials();
  f.email.value=mail;
  f.pass.value='';
  loginState('login');
  f.email.focus({preventScroll:true});
  f.email.select();
 });
 $('logout').onclick=()=>run(null,()=>{deviceCache?.clear();return A.signOut(auth);});
 window.addEventListener('rooms-native-session-request',e=>{
  if(!nativeV3())return;
  const nonce=e.detail?.nonce,u=auth.currentUser;
  if(typeof nonce!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(nonce))return;
  if(!u?.emailVerified||u.uid!==current?.uid||typeof u.refreshToken!=='string'||!u.refreshToken)return;
  // The native receiver alone can authorize the one-use nonce after explicit opt-in.
  sendNativeV3({type:'session',nonce,uid:u.uid,refreshToken:u.refreshToken});
 });
 function session(user){
  clearRoomNick();clearRoomRename();clearContactPanel();
  ratingUI.room(null,null);
  retention.setRoom('',null);
  const previousUid=current?.uid;
  generation++;unRefs();unMembers();unOwnRoom();unOwnRoom=()=>{};streams.forEach(x=>x.stop?.());streams.clear();roomUnread.clear();notificationRooms=null;
  activeRooms.clear();selected='';requestedRoom=/^[a-zA-Z0-9]{20}$/.test(directRoom??'')?directRoom:'';roster=[];current=user?.emailVerified?user:null;
  $('rooms').replaceChildren();$('room').hidden=true;$('admin-link').hidden=true;
  if(inline){
   resetTask();setInlineRoom(false);drawRooms();
   if(!sharedEntry&&!current&&!guestSelected())manageRooms(true);
  }else{$('room-quick-menu').hidden=!current;resetTask();manageRooms(true);}
  if(!current||previousUid&&previousUid!==current.uid)sendNativeV3('logout');
  if(!current){
   deviceCache?.clear();
   if($('verify-address'))$('verify-address').textContent=user?.email??'';
   if(user)credentials().pass.value='';
   loginState(user?'verify':'login');return;
  }
  sendNativeV3('session-ready');
  loginState('app');if(inline&&!startsManage&&dialog.open)dialog.close();
  const saved=deviceCache?.read(current.uid);
  if(saved?.rooms.length){
   activeRooms=new Map(saved.rooms.map(r=>[r.id,r]));
   const board=saved.board;
   if(board)streams.set(board.id,{rows:board.rows,roster:board.roster,loaded:false,online:false,cached:true,stop:null});
   selectStartupRoom(current.uid);
  }
  listenRooms(current.uid,generation);
  const epoch=generation;F.getDoc(F.doc(db,'platformAdmins',current.uid)).then(r=>{if(epoch===generation)$('admin-link').hidden=r.data()?.active!==true;}).catch(()=>{});
 }
 A.onAuthStateChanged(auth,session);
 if(inline){
  $('room-local').onclick=()=>{if(current)rememberBoard(current.uid,'local');requestedRoom='';selectRoom('');$('room-quick-menu').open=false;};
 }
 function publishTaskCounts(state){
  if(!inline||!window.RoomsNative)return;
  const uid=current?.uid;
  const rows=selected&&uid?(state?.rows??[]):[];
  const ready=Boolean(selected&&uid&&(state?.loaded||state?.cached||state?.online||rows.length));
  window.__roomsTaskCounts={
   shared:ready?rows.filter(t=>t.status==='open').length:null,
   mine:ready?rows.filter(t=>t.status!=='done'&&(t.assignee===uid||t.author===uid&&!!t.assignee)).length:null
  };
  window.dispatchEvent(new Event('rooms-task-counts'));
 }
 function setInlineRoom(active){
  if(!inline)return;
  if(!active)window.roomMapHost?.closeRoomEditor();
  updateRoomButton(active?(activeRooms.get(selected)?.name??''):'');
  if(active)window.roomMapHost?.setRoomEdges([], '');
  document.body.classList.toggle('room-active',active);
  $('local-board').hidden=active;
  $('room-local').hidden=!active;
  $('map-mode').textContent=active?'КОМНАТА · '+(activeRooms.get(selected)?.name??'').toUpperCase():window.roomMapHost?.isShared?'ОТКРОЙ МИССИЮ':'КЛИК ПО КАРТЕ · НОВАЯ МИССИЯ';
  if(!active){pinLayer?.clearLayers();publishTaskCounts(null);}
  window.roomMapHost?.setActive(active);
 }
 function selectStartupRoom(uid){
  const previous=readBoard(uid);
  const remembered=roomId(previous)&&activeRooms.has(previous)?previous:'';
  const fallback=(!inline||legacyEntry)&&previous!=='local'?(activeRooms.keys().next().value??''):'';
  const preferred=inline&&(startsManage||sharedEntry)?'':remembered||fallback;
  const next=activeRooms.has(requestedRoom)?requestedRoom:activeRooms.has(selected)?selected:preferred;
  if(next===requestedRoom)requestedRoom='';
  if(next!==selected){selectRoom(next);if(startsManage&&next&&!inline)manageRooms(true);}else drawRooms();
 }
 function listenRooms(uid,version){
  let revision=0;
  unRefs=F.onSnapshot(memberships(uid),{includeMetadataChanges:!!deviceCache},async snap=>{
   if(deviceCache&&(snap.metadata.fromCache||snap.metadata.hasPendingWrites))return;
   const rev=++revision;
   let retry=false;
   const docs=await Promise.all(snap.docs.map(async ref=>{
    try{
     const r=await (deviceCache?F.getDocFromServer(roomDoc(ref.id)):F.getDoc(roomDoc(ref.id)));
     return r.exists()?{id:r.id,...r.data()}:null;
    }catch(error){
     if(deviceCache&&error.code!=='permission-denied'){retry=true;return activeRooms.get(ref.id)??null;}
     return null;
    }
   }));
   if(version!==generation||rev!==revision)return;
   activeRooms=new Map(docs.filter(Boolean).map(r=>[r.id,r]));
   if(!retry)deviceCache?.saveRooms(uid,[...activeRooms.values()]);
   if(nativeV3()&&!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites){
    notificationRooms=retry?null:[...activeRooms.values()]
     .filter(r=>roomId(r.id)&&typeof r.name==='string').slice(0,100).map(r=>[r.id,r.name.slice(0,60)]);
   }

   streams.forEach((x,id)=>{if(!activeRooms.has(id)){x.stop?.();streams.delete(id);roomUnread.drop(id);}});
   for(const [id,room] of activeRooms)if(!streams.get(id)?.stop)watchTasks(room);
   selectStartupRoom(uid);
   if(selected&&inline)setInlineRoomTitle();
  },error=>{
   if(deviceCache&&error.code==='permission-denied'&&version===generation){
    deviceCache.clear();streams.forEach(x=>x.stop?.());streams.clear();roomUnread.clear();notificationRooms=null;activeRooms.clear();selectRoom('');
   }
   message('Не удалось загрузить комнаты.');
  });
 }
 function setInlineRoomTitle(){
  const name=activeRooms.get(selected)?.name??'';
  updateRoomButton(name);$('room-name').textContent=name;
  $('map-mode').textContent='КОМНАТА · '+name.toUpperCase();
 }
 function cacheBoard(){
  const state=streams.get(selected),room=activeRooms.get(selected);
  if(current&&room&&state?.online&&!state.pending)deviceCache?.saveBoard(current.uid,room,state.rows,roster);
 }
 function drawRooms(){
  const div=$('rooms'),menu=$('room-quick-items');div.replaceChildren();menu.replaceChildren();
  for(const [id,r] of activeRooms){
   const choose=()=>{$('room-quick-menu').open=false;if(id===selected)manageRooms(false);else selectRoom(id);};
   for(const target of [div,menu]){
    const b=button('',choose),label=document.createElement('span');
    label.className='room-choice-name';label.textContent=r.name;
    b.dataset.roomChoice=id;b.append(label);b.setAttribute('aria-pressed',String(id===selected));target.append(b);
   }
  }
  if(inline){
   $('room-toggle').textContent=current?'Мои комнаты и приглашения':'Войти в комнаты';
   $('room-quick-status').textContent=current?(activeRooms.size?'Выбери доску':'Пока нет доступных комнат.'):'Войди, чтобы увидеть свои комнаты.';
  }
  if(!activeRooms.size){div.textContent='Пока нет комнат. Создай новую или открой приглашение.';if(!inline)menu.textContent='Пока нет комнат.';}
  updateRoomAlerts();
 }
 function selectRoom(id){
  clearRoomNick();clearRoomRename();clearContactPanel();
  unMembers();unOwnRoom();unOwnRoom=()=>{};editing=null;focusedMission='';if(id!==selected){window.roomMapHost?.closeRoomEditor();$('room-invite-result')?.replaceChildren();}selected=id;roomUnread.read(id);roster=streams.get(id)?.roster??[];resetTask();drawRooms();$('room').hidden=!id;
  if(inline){
   setInlineRoom(!!id);
   if(id)manageRooms(false);
  }else manageRooms(!id);
  retention.setRoom(id,current?.uid);
  ratingUI.room(activeRooms.get(id)??null,current?.uid);
  if(!id)return;
  rememberBoard(current.uid,id);
  const roomAccessEpoch=generation,roomAccessUid=current.uid;
  unOwnRoom=F.onSnapshot(ownRoom(roomAccessUid,id),{includeMetadataChanges:true},snapshot=>{
   if(generation!==roomAccessEpoch||selected!==id||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites||snapshot.exists())return;
   activeRooms.delete(id);streams.get(id)?.stop?.();streams.delete(id);roomUnread.drop(id);
   deviceCache?.dropRoom(roomAccessUid,id);
   if(notificationRooms)notificationRooms=notificationRooms.filter(([key])=>key!==id);
   if(inline)rememberBoard(roomAccessUid,'local');
   selectRoom(inline?'':activeRooms.keys().next().value??'');message('Комната больше недоступна.');
  },()=>{});
  utab='board';document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===utab)));
  setupMap();fitOnLoad=!inline;
  if(roomMap){roomMap.invalidateSize({pan:false});if(!inline)roomMap.setView(mapStart,14);}
  else if(!inline)$('map-tip').textContent='Карта не загрузилась. Кнопка «+ Поручение» работает без неё.';

  const room=activeRooms.get(id);
  const contactUser=current;
  contactPanel.hidden=false;
  contactPanel.ontoggle=()=>{if(contactPanel.open&&selected===id&&current?.uid===contactUser.uid)void showContactPanel(id,contactUser);};
  $('room-name').textContent=room.name;trackRoomName(room);$('invite').hidden=$('revoke').hidden=$('invite-hint').hidden=room.owner!==current.uid;
  renderTasks();
  unMembers=F.onSnapshot(members(id),{includeMetadataChanges:!!deviceCache},s=>{
   if(selected!==id||(deviceCache&&(s.metadata.fromCache||s.metadata.hasPendingWrites)))return;
   roster=data(s).sort((a,b)=>a.nick.localeCompare(b.nick,'ru'));renderRoster();window.roomMapHost?.refreshRoomAuthor();renderTasks();cacheBoard();
  },()=>{if(selected===id){roster=[];renderRoster();}});
  renderRoster();
 }
 const renamePanel=$('room-rename-panel'),renameForm=$('room-rename'),renameStatus=$('room-rename-status');
 let renameContext=null;
 function clearRoomRename(){
  unRoomName();unRoomName=()=>{};renameContext=null;
  renamePanel.hidden=true;renamePanel.open=false;renameForm.reset();renameStatus.textContent='';
  renameForm.querySelector('button').disabled=false;
 }
 function showRoomName(r){
  $('room-name').textContent=r.name;
  if(inline){updateRoomButton(r.name);$('map-mode').textContent='КОМНАТА · '+r.name.toUpperCase();}
  if(renameContext?.id===r.id){
   const input=renameForm.elements.name;
   if(input.value===renameContext.name)input.value=r.name;
   renameContext.name=r.name;
  }
  ratingUI.room(r,current.uid);
  if(roster.length)renderRoomNick();
 }
 function trackRoomName(r){
  const uid=current.uid;
  if(r.owner===uid){
   renameContext={id:r.id,uid,name:r.name};
   renameForm.elements.name.value=r.name;renamePanel.hidden=false;
  }
  unRoomName=F.onSnapshot(roomDoc(r.id),snap=>{
   if(current?.uid!==uid||selected!==r.id||snap.metadata?.hasPendingWrites||!snap.exists())return;
   const name=snap.data()?.name,cached=activeRooms.get(r.id);
   if(!cached||typeof name!=='string'||name===cached.name)return;
   cached.name=name;showRoomName(cached);drawRooms();
  },()=>{});
 }
 renameForm.onsubmit=async e=>{
  e.preventDefault();
  const ctx=renameContext,input=renameForm.elements.name,b=renameForm.querySelector('button'),name=input.value.trim();
  const matches=()=>ctx&&ctx===renameContext&&ctx.id===selected&&ctx.uid===current?.uid&&activeRooms.get(ctx.id)?.owner===ctx.uid;
  if(!matches()||b.disabled)return;
  if(!name||name.length>60){renameStatus.textContent='Введи название от 1 до 60 символов.';return;}
  if(name===ctx.name){input.value=name;renameStatus.textContent='Так уже называется эта комната.';return;}
  b.disabled=true;renameStatus.textContent='Сохраняю…';
  try{
   const ref=roomDoc(ctx.id),before=ctx.name;
   await F.runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    if(!matches()||!snap.exists()||snap.data().owner!==ctx.uid)throw Error('wrong room');
    if(snap.data().name!==before)throw Error('stale name');
    tx.update(ref,{name});
   });
   if(matches()){
    const r=activeRooms.get(ctx.id);r.name=name;input.value=name;showRoomName(r);drawRooms();
    renameStatus.textContent='Название комнаты сохранено.';
   }
  }catch(err){
   if(matches())renameStatus.textContent=err.message==='stale name'?'Название уже изменилось. Проверь новое и попробуй снова.':err.code==='permission-denied'?'Переименовать может только владелец комнаты.':'Не удалось сохранить название. Проверь подключение.';
  }finally{if(matches())b.disabled=false;}
 };
 const nickPanel=$('room-nick-panel'),nickForm=$('room-nick'),nickStatus=$('room-nick-status');
 let nickContext;
 function clearRoomNick(){
  nickContext=null;nickPanel.open=false;nickPanel.hidden=true;nickForm.reset();nickStatus.textContent='';
  nickForm.querySelector('button').disabled=false;
 }
 function renderRoomNick(){
  const mine=selected&&current&&roster.find(m=>m.id===current.uid);
  if(!mine){clearRoomNick();return;}
  if(nickContext?.room!==selected||nickContext.uid!==current.uid){
   clearRoomNick();nickContext={room:selected,uid:current.uid,value:mine.nick};
   nickForm.elements.nick.value=mine.nick;
  }else if(nickContext.value!==mine.nick){
   if(nickForm.elements.nick.value===nickContext.value)nickForm.elements.nick.value=mine.nick;
   nickContext.value=mine.nick;
  }
  $('room-nick-room').textContent='«'+activeRooms.get(selected).name+'»';
  nickPanel.hidden=false;
 }
 nickForm.onsubmit=async e=>{
  e.preventDefault();
  const ctx=nickContext,b=nickForm.querySelector('button'),value=nickForm.elements.nick.value.trim();
  if(!ctx||ctx.room!==selected||ctx.uid!==current?.uid||b.disabled)return;
  if(!value||value.length>30){nickStatus.textContent='Введи ник от 1 до 30 символов.';return;}
  if(value===ctx.value){nickForm.elements.nick.value=value;nickStatus.textContent='Этот ник уже используется у тебя в комнате.';return;}
  b.disabled=true;nickStatus.textContent='Сохраняю…';
  try{
   const ref=F.doc(members(ctx.room),ctx.uid);
   await F.runTransaction(db,async tx=>{
    if(ctx!==nickContext)throw new Error('room changed');
    const doc=await tx.get(ref);
    if(ctx!==nickContext||!doc.exists())throw new Error('member changed');
    tx.update(ref,{nick:value});
   });
   if(ctx===nickContext){nickForm.elements.nick.value=value;nickStatus.textContent='Ник в этой комнате изменён.';}
  }catch(err){
   if(ctx===nickContext)nickStatus.textContent=err.code==='permission-denied'?'Не удалось сохранить ник: нет доступа к изменению.':'Не удалось сохранить ник. Проверь подключение и попробуй снова.';
  }finally{if(ctx===nickContext)b.disabled=false;}
 };
 function renderRoster(){
  renderRoomNick();
  ratingUI.roster(roster);
  const selectList=[$('task').elements.assignee,...(inline?[$('mission-form').elements.roomAssignee]:[])];
  for(const select of selectList){
   const old=select.value;select.replaceChildren(new Option('Общая миссия',''));
   for(const r of roster)select.append(new Option(r.nick+(r.id===current.uid?' (я)':''),r.id));
   if(roster.some(r=>r.id===old))select.value=old;
  }
 }
 function watchTasks(room){
  const state=streams.get(room.id)??{rows:[],loaded:false,online:false,stop:null};streams.set(room.id,state);
  const q=F.query(tasks(room.id),F.orderBy('createdAt','desc'),F.limit(80));
  state.stop=F.onSnapshot(q,{includeMetadataChanges:true},s=>{
   if(!current||streams.get(room.id)!==state)return;
   if(deviceCache&&state.cached&&s.metadata.fromCache){state.online=false;if(room.id===selected)renderConnection(state);return;}
   if(roomUnread.accept(room.id,s,current.uid,room.id===selected))updateRoomAlerts();
   const rows=data(s),changed=JSON.stringify(state.rows)!==JSON.stringify(rows);
   state.rows=rows;state.online=!s.metadata.fromCache;state.pending=s.metadata.hasPendingWrites;state.cached=false;
   if(state.online&&room.id===selected){
    for(const change of s.docChanges()){
     if(change.type==='removed'||change.doc.metadata.hasPendingWrites)continue;
     const task=change.doc.data();
     if(task.status==='done')retention.observe(task.completedAt);
    }
   }
   if(state.online){
    if(state.loaded){
     const incoming=s.docChanges().filter(c=>c.type==='added'&&!c.doc.metadata.hasPendingWrites)
      .map(c=>({id:c.doc.id,...c.doc.data()})).filter(t=>t.author!==current.uid&&(t.assignee===current.uid||t.status==='open'));
     if(incoming.length){
      const kind=incoming.some(t=>t.assignee===current.uid)?'assigned':'board';
      message((kind==='assigned'?'Новое поручение для тебя · ':'Новое поручение на доске · ')+room.name);
      if(nativeV3()){
       for(const t of incoming)sendNativeV3({type:'notice',kind:t.assignee===current.uid?'assigned':'board',id:room.id+':'+t.id});
      }else if(nativeSound())window.RoomsNative.postMessage(kind);else if(!document.hidden)play();
     }
    }
    state.loaded=true;
   }
   if(room.id===selected){if(changed)renderTasks();else renderConnection(state);cacheBoard();}
  },error=>{
   if(error.code==='permission-denied'){
    deviceCache?.dropRoom(current?.uid,room.id);streams.delete(room.id);activeRooms.delete(room.id);roomUnread.drop(room.id);
    if(notificationRooms)notificationRooms=notificationRooms.filter(([id])=>id!==room.id);
    if(selected===room.id){if(inline)rememberBoard(current.uid,'local');selectRoom(inline?'':activeRooms.keys().next().value??'');message('Комната больше недоступна.')}
    else drawRooms();
   }else if(room.id===selected)message('Доска недоступна. Проверь подключение.');
  });
 }
 function renderConnection(state){
  publishTaskCounts(state);
  $('connection').textContent=state?.online?'Изменения сразу видят участники':
   state?.cached||state?.loaded&&deviceCache?'Сохранённая доска · синхронизируется, когда есть связь':'Подключаемся к комнате…';
 }
 function renderTasks(){
  const div=$('tasks'),state=streams.get(selected),id=selected;div.replaceChildren();
  renderConnection(state);
  $('tab-hint').textContent=tabTips[utab];
  const rows=(state?.rows??[]).filter(t=>utab==='done'?t.status==='done':utab==='mine'?t.status!=='done'&&(t.assignee===current.uid||t.author===current.uid&&!!t.assignee):t.status==='open');
  for(const t of rows) {
   const card=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p'),info=document.createElement('small');
   card.dataset.task=t.id;card.tabIndex=-1;h.textContent=t.title;p.textContent=t.note;
   info.textContent='От '+(roster.find(m=>m.id===t.author)?.nick??'участника')+(t.assignee?' · Кому: '+(roster.find(m=>m.id===t.assignee)?.nick??'участнику'):'');
   const show=()=>{if(roomMap&&goodPoint(t.point)){
    see(t.id);focusedMission=t.id;renderTasks();
    const zoom=Math.max(roomMap.getZoom(),15);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)roomMap.setView(t.point,zoom);
    else roomMap.flyTo(t.point,zoom,{duration:.55});
    (inline?roomMap.getContainer():$('room-map')).scrollIntoView({block:'nearest'});
   }};
   const ops=document.createElement('div');
   if(inline){
    card.className='card'+(t.status==='done'?' done':'')+(focusedMission===t.id?' active':'');
    const badge=document.createElement('span');badge.className='badge';badge.setAttribute('aria-hidden','true');
    const icon=window.roomMapHost?.glyphFor(t);
    if(icon)badge.innerHTML=icon;else badge.textContent='◈';
    const title=document.createElement('div'),type=document.createElement('span');type.className='type';
    type.textContent=t.status==='done'?'Выполнено':t.assignee?'Назначено':'Общая миссия';title.append(type,h);
    const head=goodPoint(t.point)?button('',show):document.createElement('div');head.className='card-open';head.append(badge,title);
    const header=document.createElement('div');header.className='mission-list-head';header.append(head);
    const details=window.roomMapHost?.details(t);
    if(details?.clock)header.append(details.clock);
    const labels=document.createElement('div');labels.className='room-card-people';
    const from=document.createElement('span');from.className='quest-from';from.textContent='От: '+(roster.find(m=>m.id===t.author)?.nick??'участника');labels.append(from);
    if(t.assignee){const to=document.createElement('span');to.className='quest-to';to.textContent='Исполнитель: '+(roster.find(m=>m.id===t.assignee)?.nick??'участнику');labels.append(to);}
    card.append(header,labels);
    if(details?.reward)card.append(details.reward);
    if(t.note)card.append(p);
    if(details?.due)card.append(details.due);
    if(t.place||goodPoint(t.point)){const el=document.createElement('div');el.className='place';el.textContent=t.place||t.point.join(', ');card.append(el);}
    ops.className='card-ops';
    if(t.author===current.uid){
     ops.append(button('Править',()=>{editing=t;window.roomMapHost?.openRoomEditor(null,{...t,sender:roomSender(t.author)});}));
    }
    if(t.author===current.uid||activeRooms.get(id)?.owner===current.uid){
     const del=button('Удалить',()=>window.roomMapHost?.deleteRoomTask(t.title,()=>deleteTask(id,t.id)));
     del.classList.add('remove-mission');ops.append(del);
    }
   }else{card.append(h,info,p);if(goodPoint(t.point))ops.append(button('Показать на карте',show));}
   if(t.status==='open'){const accept=button(inline?'Принять':'Взять',()=>changeTask(id,t.id,false));if(inline)accept.classList.add('accent');ops.append(accept);}
   if(t.status==='assigned'&&t.assignee===current.uid)ops.append(button('Готово',()=>changeTask(id,t.id,true)));
   if(canReturn(t,current.uid))ops.append(button('Вернуть на общую доску',async e=>{
    const b=e.currentTarget,uid=current.uid;
    b.disabled=true;
    try{await run(null,async()=>{
     if(selected!==id||current?.uid!==uid)throw publicError('Сначала выбери комнату.');
     await F.runTransaction(db,async tx=>{
      const ref=F.doc(tasks(id),t.id),mission=(await tx.get(ref)).data();
      if(selected!==id||current?.uid!==uid||!canReturn(mission,uid))
       throw publicError('Миссия уже изменилась и больше не может быть возвращена.');
      tx.update(ref,{status:'open',assignee:'',claimedFromBoard:F.deleteField()});
     });
     if(selected!==id||current?.uid!==uid)return;
     message('Миссия снова на общей доске.');
     window.roomMapHost?.announceRoom('Миссия снова на общей доске');
    });}finally{b.disabled=false;}
   }));
   if(ops.children.length)card.append(ops);
   div.append(card);
  }
  if(!rows.length)div.textContent=state?.online?'Здесь пока пусто.':'Ждём данные…';
  paintPins((state?.rows??[]).filter(t=>t.status==='open'||(t.status==='assigned'&&(t.assignee===current.uid||t.author===current.uid))||(utab==='done'&&t.status==='done')),state?.online);
 }
 function updateTask(r,id,done,uid){
  return F.runTransaction(db,async tx=>{
   const ref=F.doc(tasks(r),id),t=(await tx.get(ref)).data();
   if(!t||t.status!==(done?'assigned':'open'))throw publicError(done?'Поручение уже изменили.':'Эту миссию уже взяли или удалили.');
   const rating=done?await prepareRatingWrite({F,db,tx,r,id,mission:t,uid}):null;
   if(done)await releaseSlot(tx,r,t,id);
   tx.update(ref,done?{status:'done',completedAt:now()}:{status:'assigned',assignee:uid,claimedFromBoard:true});
   if(rating){
    tx.set(rating.award,rating.a);tx.set(rating.score,rating.s);
   }
  });
 }
 function changeTask(r,id,done){
  return run(null,()=>updateTask(r,id,done,current?.uid));
 }
 const contactPanel=$('room-contact-panel'),contactButton=$('room-contact-action'),contactStatus=$('room-contact-status');
 let contactEpoch=0;
 function clearContactPanel(){
  contactEpoch++;contactPanel.ontoggle=null;contactPanel.hidden=true;contactPanel.open=false;contactButton.disabled=true;
  contactStatus.textContent='';contactButton.onclick=null;
 }
 async function showContactPanel(room,user){
  if(!user?.uid||!contactPanel)return;
  const epoch=++contactEpoch;
  const active=()=>epoch===contactEpoch&&selected===room&&current?.uid===user.uid;
  contactPanel.hidden=false;contactButton.disabled=true;contactStatus.textContent='Проверяю настройку…';
  try{
   const result=await F.getDocFromServer(memberContact(F,db,room,user.uid));
   if(!active())return;
   const shared=result.exists();
   contactStatus.textContent=shared?'Адрес доступен администратору комнаты.':'Адрес не передан.';
   contactButton.textContent=shared?'Отозвать доступ к почте':'Разрешить показывать почту';
   contactButton.onclick=async()=>{
    if(!active())return;
    contactButton.disabled=true;
    try{await setMemberContact(F,db,room,user,!shared);if(active())void showContactPanel(room,user);}
    catch{if(active()){contactStatus.textContent='Не удалось сохранить настройку. Попробуй ещё раз.';contactButton.disabled=false;}}
   };
   contactButton.disabled=false;
  }catch{if(active())contactStatus.textContent='Настройка недоступна без подключения.';}
 }
 async function shareOnEntry(form,room,user){
  if(!form.elements.shareEmail?.checked)return true;
  try{await setMemberContact(F,db,room,user,true);if(contactPanel.open&&current?.uid===user.uid&&selected===room)void showContactPanel(room,user);return true;}
  catch{return false;}
 }
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
 $('create').onsubmit=e=>run(e,async()=>{
  const f=e.target.elements,name=f.room.value.trim(),nick=f.nick.value.trim();if(!name||!nick)throw publicError('Введи название и ник.');
  const u=current.uid,r=F.doc(rooms),batch=F.writeBatch(db);
  batch.set(r,{name,owner:u,createdAt:now()});
  batch.set(F.doc(members(r.id),u),{nick,joinedAt:now()});batch.set(ownRoom(u,r.id),{joinedAt:now(),proof:''});
  requestedRoom=r.id;try{await batch.commit()}catch(error){requestedRoom='';throw error;}e.target.reset();message('Комната создана.');
 });
 $('join').onsubmit=e=>run(e,async()=>{
  const f=e.target.elements,match=inviteFrom(f.code.value),nick=f.nick.value.trim();
  if(!match||!nick)throw publicError('Нужны действительная ссылка-приглашение и ник.');
  const [,r,i]=match,account=current,u=account.uid;
  if(activeRooms.has(r)){clearInvite();e.target.reset();selectRoom(r);return;}
  const batch=F.writeBatch(db);
  batch.set(F.doc(members(r),u),{nick,joinedAt:now()});batch.set(ownRoom(u,r),{joinedAt:now(),proof:i});
  requestedRoom=r;try{await batch.commit()}catch(error){requestedRoom='';if(error.code==='permission-denied')throw publicError('Не получилось вступить. Проверь приглашение или попроси владельца новую ссылку.');throw error;}clearInvite();const contactOk=await shareOnEntry(e.target,r,account);e.target.reset();message(contactOk?'Ты в комнате.':'Ты в комнате. Адрес не передан: можно повторить в настройках комнаты.');
 });
 $('invite').onclick=()=>run(null,async()=>{
  const r=selected,control=$('invite'),box=$('room-invite-result');
  if(!r||control.disabled)return;
  control.disabled=true;box.hidden=true;message('Создаю приглашение…');
  try{
   const i=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
   await F.setDoc(F.doc(invites(r),i),{expiry:F.Timestamp.fromMillis(Date.now()+7*864e5),createdAt:now()});
   if(selected!==r)return;
   displayInvite(box,invitationUrl(r+'.'+i));message('Приглашение готово.');
  }finally{control.disabled=false;}
 });
 $('revoke').onclick=()=>run(null,async()=>{
  if(!confirm('Отозвать все ссылки? Люди, которые уже вступили, останутся в комнате.'))return;
  const docs=await F.getDocs(invites(selected)),batch=F.writeBatch(db);
  docs.docs.forEach(d=>batch.delete(d.ref));await batch.commit();$('room-invite-result').replaceChildren();$('room-invite-result').hidden=true;message('Ссылки отозваны.');
 });
 $('task').onsubmit=e=>run(e,async()=>{
  const f=e.target.elements,title=f.title.value.trim(),assignee=f.assignee.value;
  if(!title)throw publicError('Дай поручению название.');
  const room=selected,uid=current?.uid,point=draftPoint;
  if(!room||!uid)throw publicError('Сначала выбери комнату.');
  await createTask(room,uid,{title,note:f.note.value.trim()},assignee,point);
  if(selected!==room||current?.uid!==uid)return;
  resetTask();message(assignee?'Поручение назначено.':'Поручение на общей доске.');
 });
}
