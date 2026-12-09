import {kickRoomMember} from './admin-room-kick.js?v=1';
import {memberContact} from './room-member-contact.js?v=1';
import {ratingGeneration} from './room-rating.js?v=28';
import {ratingResetButton} from './room-rating-reset.js?v=1';
import {displayInvite,invitationUrl} from './invite-link.js?v=8';
import {firebaseConfig} from './firebase-config.js?v=2';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const $=id=>document.getElementById(id), msg=s=>{$('status').textContent=s};
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=F.getFirestore(app);
const rows=F.collection(db,'rooms'),controls=F.collection(db,'roomControls');
const b=(s,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=s;x.onclick=()=>run(fn,x);return x};
let stop=()=>{},generation=0,rooms=[],blocked=new Set(),edit='';
const ratings=new Map();
const roomMeta=(r,n)=>F.collection(F.doc(rows,r),n);
function releaseRatings(keep=new Set()){
 for(const [id,rating] of ratings){
  if(keep.has(id))continue;
  rating.stop();ratings.delete(id);
 }
}
async function run(fn,button){
 if(button)button.disabled=true;
 try{await fn()}catch(e){msg(e.code==='permission-denied'?'Нет прав для этого действия.':'Не удалось выполнить действие. Попробуй ещё раз.')}
 finally{if(button)button.disabled=false;}
}
onAuthStateChanged(auth,user=>{
 const epoch=++generation;stop();releaseRatings();rooms=[];blocked.clear();edit='';$('list').replaceChildren();$('panel').hidden=true;
 if(!user?.emailVerified){msg('Войди в комнаты и подтверди почту.');return;}
 const unsub=F.onSnapshot(F.doc(db,'platformAdmins',user.uid),s=>{
  if(epoch!==generation)return;
  groups();groups=()=>{};releaseRatings();rooms=[];blocked.clear();edit='';$('list').replaceChildren();$('panel').hidden=true;
  if(s.data()?.active!==true){msg('Админка доступна только администратору проекта.');return;}
  $('panel').hidden=false;msg('Администратор проекта');
  const loadError=()=>{$('panel').hidden=true;releaseRatings();msg('Доступ к админке потерян.');};
  const a=F.onSnapshot(F.query(rows,F.orderBy('createdAt','desc'),F.limit(100)),v=>{
   rooms=v.docs.map(d=>({id:d.id,...d.data()}));render();
  },loadError);
  const c=F.onSnapshot(controls,v=>{blocked=new Set(v.docs.map(d=>d.id));render()},loadError);
  groups=()=>{a();c()};

 },()=>msg('Не удалось проверить права доступа.'));
 let groups=()=>{};stop=()=>{unsub();groups()};
});
$('search').oninput=render;
function label(tag,s){const el=document.createElement(tag);el.textContent=s;return el;}
function ratingControl(r){
 const owner=auth.currentUser?.uid,ref=F.doc(roomMeta(r.id,'settings'),'rating');
 let entry=ratings.get(r.id);
 if(!entry){
  entry={enabled:null,generation:0,busy:false,error:false,paint:()=>{},stop:()=>{}};
  ratings.set(r.id,entry);
  const watch=()=>{
   entry.stop();entry.error=false;entry.enabled=null;entry.paint();
   entry.stop=F.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
    if(ratings.get(r.id)!==entry)return;
    if(snap.metadata?.hasPendingWrites)return;
    entry.enabled=snap.metadata?.fromCache?null:snap.data()?.enabled===true;
    entry.generation=ratingGeneration(snap.data());
    entry.error=false;entry.paint();
   },()=>{
    if(ratings.get(r.id)!==entry)return;
    entry.enabled=null;entry.error=true;entry.paint();
   });
  };
  entry.retry=watch;watch();
 }
 const button=b('',async()=>{
  if(ratings.get(r.id)!==entry||owner!==auth.currentUser?.uid||$('panel').hidden)return;
  if(entry.error){entry.retry();return;}
  if(entry.busy||entry.enabled===null)return;
  const desired=!entry.enabled;
  entry.busy=true;entry.paint();
  try{
   await F.setDoc(ref,{enabled:desired},{merge:true});
   if(ratings.get(r.id)!==entry)return;
   msg(desired?'Рейтинг включён: '+r.name+'.':'Рейтинг выключен: '+r.name+'. Очки сохранены.');
  }finally{entry.busy=false;entry.paint();}
 });
 const reset=ratingResetButton({F,db,
  readRoom:()=>ratings.get(r.id)===entry?{id:r.id,name:r.name,generation:entry.generation}:null,
  canReset:()=>ratings.get(r.id)===entry&&owner===auth.currentUser?.uid&&!$('panel').hidden&&!blocked.has(r.id)&&entry.enabled!==null&&!entry.busy&&!entry.error,
  setStatus:msg
 });
 entry.paint=()=>{
  reset.disabled=entry.busy||entry.error||entry.enabled===null;
  button.textContent=entry.error?'Рейтинг: повторить':entry.busy?'Рейтинг: сохраняю…':entry.enabled===null?'Рейтинг: проверяю…':entry.enabled?'Рейтинг: включён':'Рейтинг: выключен';
  button.setAttribute('aria-label','Рейтинг комнаты «'+r.name+'»');
  if(entry.enabled===null)button.removeAttribute('aria-pressed');else button.setAttribute('aria-pressed',String(entry.enabled));
  button.disabled=entry.busy||(!entry.error&&entry.enabled===null);
 };
 // This button owns its disabled state even if the global room list rerenders during a write.
 const activate=button.onclick;
 button.onclick=async()=>{try{await activate();}finally{entry.paint();}};
 entry.paint();return [button,reset];
}
function render(){
 const term=$('search').value.trim().toLocaleLowerCase('ru'),list=$('list');list.replaceChildren();
 if($('panel').hidden)return;
 const mayRate=r=>r.owner===auth.currentUser?.uid&&!blocked.has(r.id);
 releaseRatings(new Set(rooms.filter(mayRate).map(r=>r.id)));
 for(const r of rooms.filter(r=>!term||(r.name+' '+r.id).toLocaleLowerCase('ru').includes(term))){
  const card=document.createElement('article'),ops=document.createElement('div'),inviteBox=document.createElement('div');ops.className='row';inviteBox.className='invite-result';inviteBox.hidden=true;
  card.append(label('h3',r.name),label('small',(blocked.has(r.id)?'Приостановлена':'Активна')+' · '+r.id));
  ops.append(b(blocked.has(r.id)?'Возобновить':'Приостановить',async()=>{
   const ref=F.doc(controls,r.id);
   if(blocked.has(r.id)){await F.deleteDoc(ref);msg('Комната снова доступна участникам.');}
   else if(confirm('Приостановить комнату «'+r.name+'»? Поручения не удалятся.')){
    await F.setDoc(ref,{at:F.serverTimestamp()});msg('Комната приостановлена.');
   }
  }));
  ops.append(b('Настройки комнаты',async()=>{if(edit===r.id){edit='';render();}else{edit=r.id;render();}}));
  if(mayRate(r))ops.append(...ratingControl(r));
  if(r.owner===auth.currentUser?.uid&&!blocked.has(r.id))ops.append(b('Пригласить участника',async()=>{
   inviteBox.hidden=true;msg('Создаю приглашение…');
   const token=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
   await F.setDoc(F.doc(roomMeta(r.id,'invites'),token),{expiry:F.Timestamp.fromMillis(Date.now()+7*864e5),createdAt:F.serverTimestamp()});
   displayInvite(inviteBox,invitationUrl(r.id+'.'+token));msg('Приглашение готово.');
  }));
  ops.append(b('Отозвать ссылки',async()=>{
   if(!confirm('Отозвать приглашения комнаты «'+r.name+'»? Уже вступившие участники останутся.'))return;
   const links=await F.getDocs(F.query(roomMeta(r.id,'invites'),F.limit(400))),batch=F.writeBatch(db);
   links.docs.forEach(x=>batch.delete(x.ref));await batch.commit();inviteBox.hidden=true;inviteBox.replaceChildren();
   msg(links.size===400?'Отозваны первые 400 ссылок. Повтори, если нужно отозвать остальные.':'Приглашения отозваны.');
  }));
  card.append(ops,inviteBox);list.append(card);
  if(edit===r.id)run(async()=>{
   const info=document.createElement('div');card.append(info);info.append(label('p','Загружаю участников…'));
   const ref=F.doc(roomMeta(r.id,'settings'),'missions');
   const [members,bans,mutes,settings]=await Promise.all([F.getDocs(roomMeta(r.id,'members')),F.getDocs(roomMeta(r.id,'blocks')),F.getDocs(roomMeta(r.id,'mutes')),F.getDoc(ref)]);
   if(!info.isConnected)return;
   const who=auth.currentUser?.uid;
   const canManagePrivate=who===r.owner&&!blocked.has(r.id);
   const bansById=new Set(bans.docs.map(d=>d.id)), mutedById=new Set(mutes.docs.map(d=>d.id));info.replaceChildren();
   const section=label('h4','Настройки комнаты'),limitLabel=label('label','Лимит активных миссий на человека'),input=document.createElement('input');
   input.type='number';input.min='1';input.max='100';input.step='1';input.required=true;input.value=settings.data()?.limit??5;
   limitLabel.append(input);
   const save=b('Сохранить лимит',async()=>{
    if(!input.reportValidity())return;
    await F.setDoc(ref,{limit:Number(input.value)});msg('Лимит сохранён: '+input.value+' на человека.');
   });
   info.append(section,limitLabel,save,label('p','Выполнение или удаление миссии освобождает место. Мьют запрещает только создание новых миссий.'),label('h4','Участники'));
   for(const m of members.docs){
    const row=document.createElement('div');row.className='row admin-member';
    const isOwner=m.id===r.owner,paused=bansById.has(m.id),muted=mutedById.has(m.id),name=m.data().nick;
    row.append(label('span',name+(isOwner?' · владелец':'')+(paused?' · заблокирован':'')+(muted?' · мьют':'')));
    if(canManagePrivate){
     const contact=label('small',isOwner?'Почта: '+(auth.currentUser.email||'не указана'):'Почта: проверяю…');
     contact.className='admin-contact-address';row.append(contact);
     if(!isOwner)F.getDocFromServer(memberContact(F,db,r.id,m.id)).then(snapshot=>{
      if(!contact.isConnected||auth.currentUser?.uid!==who||$('panel').hidden)return;
      contact.textContent='Почта: '+(snapshot.data()?.email||'участник не поделился');
     }).catch(()=>{if(contact.isConnected)contact.textContent='Почта: не удалось проверить';});
     if(!isOwner){
      const kick=b('Исключить из комнаты',async()=>{
       if(!row.isConnected||auth.currentUser?.uid!==who||$('panel').hidden)return;
       if(!confirm('Исключить «'+name+'» из комнаты «'+r.name+'»? Его поручения останутся. Для повторного входа понадобится новое приглашение.'))return;
       await kickRoomMember(F,db,r.id,m.id);
       msg(name+' больше не состоит в этой комнате.');render();
      });
      kick.className='admin-kick-member';row.append(kick);
     }
    }
    row.append(b(muted?'Снять мьют':'Выдать мьют',async()=>{
     const mute=F.doc(roomMeta(r.id,'mutes'),m.id);
     if(muted)await F.deleteDoc(mute);
     else await F.setDoc(mute,{at:F.serverTimestamp()});
     msg(muted?'Мьют снят.':'Мьют выдан: '+name+'.');render();
    }));
    if(!isOwner)row.append(b(paused?'Разблокировать':'Заблокировать в комнате',async()=>{
     const ref=F.doc(roomMeta(r.id,'blocks'),m.id);
     if(paused)await F.deleteDoc(ref);
     else if(confirm('Заблокировать «'+name+'» только в этой комнате?'))await F.setDoc(ref,{at:F.serverTimestamp()});
     else return;
     render();
    }));
    info.append(row);
   }
   const currentMembers=new Set(members.docs.map(m=>m.id));
   for(const uid of bansById)if(!currentMembers.has(uid)){
    const row=document.createElement('div');row.className='row admin-member';
    row.append(label('span','Бывший участник · '+uid.slice(0,8)),b('Снять блокировку',async()=>{
     await F.deleteDoc(F.doc(roomMeta(r.id,'blocks'),uid));msg('Блокировка снята. Для входа понадобится действительная ссылка.');render();
    }));
    info.append(row);
   }
  });
 }
 if(!list.children.length)list.textContent=term?'Ничего не найдено.':'Нет комнат.';
}
