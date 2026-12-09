const el=(tag,cls,label)=>{
 const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n;
};
const $=id=>document.getElementById(id);
export function createRoomRatingUI({F,db}){
 const board=$('room-name'),map=document.querySelector('.world'),menu=$('room-quick-menu')?.querySelector('.room-quick-panel'),settings=$('room-settings');
 if(!board||!map||!menu||!settings)return {room(){},roster(){}};
 const mk=(id)=>{
  const b=el('button','nr-rating-button','Лидеры');b.type='button';b.id=id;b.hidden=true;
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','nr-rating-dialog');
  return b;
 };
 const boardBtn=mk('nr-room-leaders-board'),mapBtn=mk('nr-room-leaders'),menuBtn=mk('nr-room-leaders-menu');
 board.insertAdjacentElement('afterend',boardBtn);map.append(mapBtn);menu.append(menuBtn);
 const setting=el('details','nr-rating-settings');setting.hidden=true;
 const summary=el('summary','', 'Рейтинг комнаты');
 const rule=el('p','ui-hint','1, 3 или 5 очков за 1, 2 или 3 сердечка. Очки получает исполнитель за поручение другого участника. Выключение скрывает рейтинг и приостанавливает начисление, не сбрасывая очки.');
 const label=el('label','nr-rating-toggle'),toggle=el('input');toggle.type='checkbox';
 label.append(toggle,document.createTextNode(' Включить рейтинг'));
 const settingState=el('p','ui-hint');settingState.setAttribute('role','status');
 setting.append(summary,rule,label,settingState);settings.append(setting);
 const panel=el('dialog','nr-rating-dialog');panel.id='nr-rating-dialog';
 panel.setAttribute('aria-labelledby','nr-rating-title');
 const h=el('h2','', 'Лидеры комнаты');h.id='nr-rating-title';
 const sub=el('p','nr-rating-sub'),status=el('p','nr-rating-status');
 status.setAttribute('role','status');
 const list=el('ol','nr-rating-list');list.setAttribute('aria-label','Места участников');
 const close=el('button','nr-rating-close','Закрыть');close.type='button';close.autofocus=true;
 panel.append(h,sub,status,list,close);document.body.append(panel);
 let ctx=null,enabled=false,scores=[],people=[],roomStop=()=>{},scoreStop=()=>{},revision=0,scoreGeneration=0,origin=null,owner=false,listing=false,scoreTimer;
 function gates(){
  for(const b of [boardBtn,mapBtn,menuBtn])b.hidden=!enabled;
  toggle.checked=enabled;
  if(!enabled&&panel.open)panel.close();
 }
 function draw(){
  list.replaceChildren();if(!enabled||!panel.open)return;
  const names=new Map(people.map(p=>[p.id,p.nick]));
  const rows=scores.filter(s=>names.has(s.id)&&Number.isSafeInteger(s.points)&&s.points>0&&Number.isSafeInteger(s.completed)&&s.completed>0)
   .sort((a,b)=>b.points-a.points||b.completed-a.completed||names.get(a.id).localeCompare(names.get(b.id),'ru')||a.id.localeCompare(b.id));
  const output=rows.map((entry,i)=>{
   const li=el('li','nr-rating-row'),rank=el('span','nr-rating-rank',String(i+1));
   rank.setAttribute('aria-label','Место '+(i+1));
   const person=el('span','nr-rating-person'),name=el('strong','',names.get(entry.id)),done=el('small','','Миссий: '+entry.completed);
   if(entry.id===ctx?.uid){li.dataset.self='';name.append(document.createTextNode(' · ты'));}
   person.append(name,done);li.append(rank,person,el('b','nr-rating-points',entry.points+' оч.'));return li;
  });
  list.replaceChildren(...output);
  if(!listing)status.textContent=rows.length?'':'Очков пока нет. Первая выполненная миссия откроет счёт.';
 }
 function stopScores(){scoreGeneration++;clearTimeout(scoreTimer);scoreStop();scoreStop=()=>{};listing=false;scores=[];list.replaceChildren();}
 function open(event){
  event.preventDefault();event.stopPropagation();
  if(!enabled||!ctx||panel.open)return;
  origin=event.currentTarget;
  $('room-quick-menu').open=false;
  if(origin===menuBtn&&$('native-overflow')?.open)$('native-overflow').close();
  sub.textContent=ctx.name;
  listing=true;status.textContent='Загружаю очки…';panel.showModal();
  const stamp=++scoreGeneration;
  const waiting=()=>stamp===scoreGeneration&&panel.open&&listing;
  scoreTimer=setTimeout(()=>{
   if(waiting())status.textContent='Не удаётся связаться с сервером. Рейтинг обновится, когда вернётся связь.';
  },6000);
  const scoreRef=F.collection(db,'rooms',ctx.id,'ratingScores');
  const q=F.query(scoreRef,F.orderBy('points','desc'),F.limit(100));
  scoreStop=F.onSnapshot(q,{includeMetadataChanges:true},snap=>{
   if(stamp!==scoreGeneration||!panel.open)return;
   if(snap.metadata?.fromCache){
    if(!listing){
     listing=true;scores=[];list.replaceChildren();
     status.textContent='Соединение прервалось. Рейтинг обновится, когда вернётся связь.';
    }
    return;
   }
   clearTimeout(scoreTimer);
   scores=snap.docs.map(d=>({...d.data(),id:d.id}));listing=false;draw();
  },()=>{
   if(stamp!==scoreGeneration||!panel.open)return;
   clearTimeout(scoreTimer);
   scores=[];listing=true;list.replaceChildren();status.textContent='Не удалось загрузить рейтинг. Проверь подключение.';
  });
 }
 for(const b of [boardBtn,mapBtn,menuBtn])b.addEventListener('click',open);
 close.addEventListener('click',()=>panel.close());
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
 });
 panel.addEventListener('close',()=>{
  if(panel.open)return;
  stopScores();
  (origin===menuBtn?($('native-overflow')?document.querySelector('[data-hud-key=more]'):$('room-quick-menu')?.querySelector('summary')):origin)?.focus({preventScroll:true});
  origin=null;
 });
 toggle.addEventListener('change',async()=>{
  if(!ctx||!owner)return;
  const stamp=revision,want=toggle.checked;
  toggle.disabled=true;settingState.textContent='Сохраняю…';
  try{
   await F.setDoc(F.doc(db,'rooms',ctx.id,'settings','rating'),{enabled:want});
   if(stamp!==revision)return;
   settingState.textContent=want?'Рейтинг включён.':'Рейтинг выключен.';
  }catch{
   if(stamp!==revision)return;
   toggle.checked=enabled;settingState.textContent='Не удалось сохранить. Проверь подключение.';
  }finally{if(stamp===revision)toggle.disabled=false;}
 });
 return {
  room(next,uid){
   if(next?.id===ctx?.id&&uid===ctx?.uid)return;
   revision++;roomStop();roomStop=()=>{};stopScores();people=[];enabled=false;
   ctx=next?{id:next.id,name:next.name,uid}:null;owner=!!ctx&&next.owner===uid;
   setting.hidden=true;setting.open=false;toggle.disabled=true;settingState.textContent='';gates();
   if(!ctx)return;
   const stamp=revision;
   roomStop=F.onSnapshot(F.doc(db,'rooms',ctx.id,'settings','rating'),{includeMetadataChanges:true},snap=>{
    if(stamp!==revision||snap.metadata?.fromCache||snap.metadata?.hasPendingWrites)return;
    enabled=snap.data()?.enabled===true;setting.hidden=!owner;toggle.disabled=false;gates();
   },()=>{
    if(stamp!==revision)return;
    setting.hidden=true;enabled=false;gates();
   });
  },
  roster(next){people=next;draw();}
 };
}
