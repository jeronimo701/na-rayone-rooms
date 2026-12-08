import {firebaseConfig} from './firebase-config.js?v=2';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const $=id=>document.getElementById(id), msg=s=>{$('status').textContent=s};
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=F.getFirestore(app);
const rows=F.collection(db,'rooms'),controls=F.collection(db,'roomControls');
const b=(s,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=s;x.onclick=()=>run(fn,x);return x};
let stop=()=>{},generation=0,rooms=[],blocked=new Set(),myRooms=new Set(),edit='';
const roomMeta=(r,n)=>F.collection(F.doc(rows,r),n);
async function run(fn,button){
 if(button)button.disabled=true;
 try{await fn()}catch(e){msg(e.code==='permission-denied'?'Нет прав для этого действия.':'Не удалось выполнить действие. Попробуй ещё раз.')}
 finally{if(button)button.disabled=false;}
}
onAuthStateChanged(auth,user=>{
 const epoch=++generation;stop();rooms=[];blocked.clear();myRooms.clear();edit='';$('list').replaceChildren();$('panel').hidden=true;
 if(!user?.emailVerified){msg('Войди в комнаты и подтверди почту.');return;}
 const unsub=F.onSnapshot(F.doc(db,'platformAdmins',user.uid),s=>{
  if(epoch!==generation)return;
  groups();groups=()=>{};rooms=[];blocked.clear();myRooms.clear();edit='';$('list').replaceChildren();$('panel').hidden=true;
  if(s.data()?.active!==true){msg('Админка доступна только администратору проекта.');return;}
  $('panel').hidden=false;msg('Администратор проекта');
  const loadError=()=>{$('panel').hidden=true;msg('Доступ к админке потерян.');};
  const a=F.onSnapshot(F.query(rows,F.orderBy('createdAt','desc'),F.limit(100)),v=>{
   rooms=v.docs.map(d=>({id:d.id,...d.data()}));render();
  },loadError);
  const c=F.onSnapshot(controls,v=>{blocked=new Set(v.docs.map(d=>d.id));render()},loadError);
  const my=F.onSnapshot(F.collection(db,'users',user.uid,'roomRefs'),async s=>{
   const idSet=new Set(await Promise.all(s.docs.map(async r=>{
    try{return (await F.getDoc(F.doc(db,'rooms',r.id,'members',user.uid))).exists()?r.id:'';}
    catch{return '';}
   })));
   if(epoch!==generation)return;myRooms=idSet;render();
  },()=>{});
  groups=()=>{a();c();my()};

 },()=>msg('Не удалось проверить права доступа.'));
 let groups=()=>{};stop=()=>{unsub();groups()};
});
$('search').oninput=render;
function label(tag,s){const el=document.createElement(tag);el.textContent=s;return el;}
function render(){
 const term=$('search').value.trim().toLocaleLowerCase('ru'),list=$('list');list.replaceChildren();
 for(const r of rooms.filter(r=>!term||(r.name+' '+r.id).toLocaleLowerCase('ru').includes(term))){
  const card=document.createElement('article'),ops=document.createElement('div');ops.className='row';
  card.append(label('h3',r.name),label('small',(blocked.has(r.id)?'Приостановлена':'Активна')+' · '+r.id));
  ops.append(b(blocked.has(r.id)?'Возобновить':'Приостановить',async()=>{
   const ref=F.doc(controls,r.id);
   if(blocked.has(r.id)){await F.deleteDoc(ref);msg('Комната снова доступна участникам.');}
   else if(confirm('Приостановить комнату «'+r.name+'»? Поручения не удалятся.')){
    await F.setDoc(ref,{at:F.serverTimestamp()});msg('Комната приостановлена.');
   }
  }));
  if(myRooms.has(r.id)&&!blocked.has(r.id)){
   const a=label('a','Открыть на карте');a.href='./rooms.html?v=5&room='+encodeURIComponent(r.id);a.className='admin-map-link';ops.append(a);
  }
  ops.append(b('Участники',async()=>{if(edit===r.id){edit='';render();}else{edit=r.id;render();}}));
  ops.append(b('Отозвать ссылки',async()=>{
   if(!confirm('Отозвать приглашения комнаты «'+r.name+'»? Уже вступившие участники останутся.'))return;
   const links=await F.getDocs(F.query(roomMeta(r.id,'invites'),F.limit(400))),batch=F.writeBatch(db);
   links.docs.forEach(x=>batch.delete(x.ref));await batch.commit();
   msg(links.size===400?'Отозваны первые 400 ссылок. Повтори, если нужно отозвать остальные.':'Приглашения отозваны.');
  }));
  card.append(ops);list.append(card);
  if(edit===r.id)run(async()=>{
   const info=document.createElement('div');card.append(info);info.append(label('p','Загружаю участников…'));
   const [members,bans]=await Promise.all([F.getDocs(roomMeta(r.id,'members')),F.getDocs(roomMeta(r.id,'blocks'))]);
   if(!info.isConnected)return;
   const bansById=new Set(bans.docs.map(d=>d.id));info.replaceChildren();
   for(const m of members.docs){
    const row=document.createElement('div');row.className='row admin-member';
    const isOwner=m.id===r.owner,paused=bansById.has(m.id),name=m.data().nick;
    row.append(label('span',name+(isOwner?' · владелец':paused?' · заблокирован':'')));
    if(!isOwner)row.append(b(paused?'Разблокировать':'Заблокировать в комнате',async()=>{
     const ref=F.doc(roomMeta(r.id,'blocks'),m.id);
     if(paused)await F.deleteDoc(ref);
     else if(confirm('Заблокировать «'+name+'» только в этой комнате?'))await F.setDoc(ref,{at:F.serverTimestamp()});
     else return;
     render();
    }));
    info.append(row);
   }
  });
 }
 if(!list.children.length)list.textContent=term?'Ничего не найдено.':'Нет комнат.';
}
