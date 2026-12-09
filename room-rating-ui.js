import {ratingGeneration,ratingScores} from './room-rating.js?v=28';
import {ratingResetButton} from './room-rating-reset.js?v=1';
const el=(tag,cls,label)=>{
 const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n;
};
const $=id=>document.getElementById(id);
// Theme silhouettes, not recolours of a single trophy. The CSS picks the live theme.
const paths={
 vi:'M3 19h18M5 17v-6a7 7 0 0 1 14 0v6M4 13h16M4 16h16M12 5V2',
 vice:'M3 14h6v7H3zM9 10h6v11H9zM15 15h6v6h-6zM12 2l1.2 2.5L16 5l-2 2 .5 2.8L12 8.5 9.5 9.8 10 7 8 5l2.8-.5z',
 zelda:'M12 2l5 8-5 3-5-3zM6 12l5 8-5 2-5-2zM18 12l5 8-5 2-5-2z',
 courier:'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10M8 5l9 4v4l3-1',
 metro:'M4 19l7-7h9M11 12V6M4 19a1.5 1.5 0 1 0 0-.1M11 5a2 2 0 1 0 0-.1M11 12a2 2 0 1 0 0-.1M20 12a2 2 0 1 0 0-.1',
 terminal:'M7 3H3v4m14-4h4v4M3 17v4h4m14-4v4h-4M7 15l4-4-4-4m6 8h4',
};
const buttonPaths={
 vi:'M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 3h8',
};
function insignia(forButton=false){
 const box=el('span','nr-rating-insignia');box.setAttribute('aria-hidden','true');
 const ns='http://www.w3.org/2000/svg';
 for(const [theme,d] of Object.entries(paths)){
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.dataset.insignia=theme;svg.setAttribute('viewBox','0 0 24 24');
  const shape=(forButton&&buttonPaths[theme])||d;
  path.setAttribute('d',shape);
  if(forButton&&(theme==='zelda'||theme==='vi')){
   const group=document.createElementNS(ns,'g');
   const outline=document.createElementNS(ns,'path');
   outline.setAttribute('d',shape);outline.setAttribute('class','nr-rating-icon-outline');
   if(theme==='vi')group.setAttribute('transform','translate(12 12) scale(1.13) translate(-12 -12)');
   group.append(outline,path);svg.append(group);
  }else svg.append(path);
  svg.setAttribute('focusable','false');box.append(svg);
 }
 return box;
}
export function createRoomRatingUI({F,db}){
 const board=$('room-name'),map=document.querySelector('.world'),menu=$('room-quick-menu')?.querySelector('.room-quick-panel'),settings=$('room-settings');
 if(!board||!map||!menu||!settings)return {room(){},roster(){}};
 const mk=(id)=>{
  const b=el('button','nr-rating-button');b.type='button';b.id=id;b.hidden=true;
  b.append(insignia(true),el('span','nr-rating-button-label','Лидеры'));
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','nr-rating-dialog');
  return b;
 };
 const boardBtn=mk('nr-room-leaders-board'),mapBtn=mk('nr-room-leaders'),menuBtn=mk('nr-room-leaders-menu');
 const myPlace=el('span','nr-rating-map-place');myPlace.hidden=true;myPlace.setAttribute('aria-hidden','true');
 mapBtn.append(myPlace);
 board.insertAdjacentElement('afterend',boardBtn);map.append(mapBtn);menu.append(menuBtn);
 const setting=el('section','nr-rating-settings');setting.hidden=true;
 setting.setAttribute('aria-labelledby','nr-rating-settings-title');
 const summary=el('h2','', 'Рейтинг комнаты');summary.id='nr-rating-settings-title';
 const rule=el('p','ui-hint','1, 3 или 5 очков за 1, 2 или 3 сердечка. Очки получает исполнитель за поручение другого участника. Выключение скрывает рейтинг и приостанавливает начисление, не сбрасывая очки.');
 const label=el('label','nr-rating-toggle'),toggle=el('input');toggle.type='checkbox';
 label.append(toggle,document.createTextNode(' Включить рейтинг'));
 const settingState=el('p','ui-hint');settingState.setAttribute('role','status');

 const rooms=$('rooms');if(rooms?.parentElement===settings)rooms.after(setting);else settings.prepend(setting);
 const panel=el('dialog','nr-rating-dialog');panel.id='nr-rating-dialog';
 panel.setAttribute('aria-labelledby','nr-rating-title');
 const h=el('h2','nr-rating-title');h.id='nr-rating-title';h.append(insignia(),el('span','','Лидеры комнаты'));
 const sub=el('p','nr-rating-sub'),status=el('p','nr-rating-status');
 status.setAttribute('role','status');
 const list=el('ol','nr-rating-list');list.setAttribute('aria-label','Места участников');
 const close=el('button','nr-rating-close','Закрыть');close.type='button';close.autofocus=true;
 panel.append(h,sub,status,list,close);document.body.append(panel);
 let ctx=null,enabled=false,scores=[],people=[],roomStop=()=>{},scoreStop=null,revision=0,scoreGeneration=0,origin=null,owner=false,listing=false,scoreTimer,error='';
 let roomGeneration=0,policyReady=false;
 const reset=ratingResetButton({F,db,
  readRoom:()=>ctx?{id:ctx.id,name:ctx.name,generation:roomGeneration,revision}:null,
  canReset:room=>owner&&policyReady&&ctx?.id===room.id&&room.revision===revision,
  setStatus:status=>{settingState.textContent=status;}
 });
 setting.append(summary,label,settingState,rule,reset);

 function gates(){
  for(const b of [boardBtn,mapBtn,menuBtn])b.hidden=!enabled;
  toggle.checked=enabled;reset.disabled=!policyReady;
  if(!enabled&&panel.open)panel.close();
 }
 function ranking(){
  const names=new Map(people.map(p=>[p.id,p.nick]));
  return scores.filter(s=>names.has(s.id)&&Number.isSafeInteger(s.points)&&s.points>0&&Number.isSafeInteger(s.completed)&&s.completed>0)
   .sort((a,b)=>b.points-a.points||b.completed-a.completed||names.get(a.id).localeCompare(names.get(b.id),'ru')||a.id.localeCompare(b.id))
   .map(s=>({...s,nick:names.get(s.id)}));
 }
 function draw(){
  const rows=enabled&&!listing?ranking():[],place=rows.findIndex(s=>s.id===ctx?.uid)+1;
  myPlace.hidden=!place;
  myPlace.textContent=place?String(place):'';
  if(place)mapBtn.setAttribute('aria-description','Твоё место: '+place);
  else mapBtn.removeAttribute('aria-description');
  if(!panel.open)return;
  const output=rows.map((entry,i)=>{
   const li=el('li','nr-rating-row'),rank=el('span','nr-rating-rank',String(i+1));
   if(i<3){rank.dataset.podium=String(i+1);rank.prepend(insignia());}
   rank.setAttribute('aria-label','Место '+(i+1));
   const person=el('span','nr-rating-person'),name=el('strong','',entry.nick),done=el('small','','Миссий: '+entry.completed);
   if(entry.id===ctx?.uid){li.dataset.self='';name.append(document.createTextNode(' · ты'));}
   person.append(name,done);li.append(rank,person,el('b','nr-rating-points',entry.points+' оч.'));return li;
  });
  list.replaceChildren(...output);
  status.textContent=error||(listing?'Загружаю очки…':rows.length?'':'Очков пока нет. Первая выполненная миссия откроет счёт.');
 }
 function stopScores(){scoreGeneration++;clearTimeout(scoreTimer);scoreStop?.();scoreStop=null;listing=false;error='';scores=[];draw();}
 function open(event){
  event.preventDefault();event.stopPropagation();
  if(!enabled||!ctx||panel.open)return;
  origin=event.currentTarget;
  $('room-quick-menu').open=false;
  if(origin===menuBtn&&$('native-overflow')?.open)$('native-overflow').close();
  sub.textContent=ctx.name;
  panel.showModal();if(!scoreStop)startScores();draw();
 }
 // The map badge and the dialog share one bounded listener for the active room.
 function startScores(){
  listing=true;error='';draw();
  const stamp=++scoreGeneration;
  scoreTimer=setTimeout(()=>{
   if(stamp===scoreGeneration&&listing){error='Не удаётся связаться с сервером. Рейтинг обновится, когда вернётся связь.';draw();}
  },6000);
  const scoreRef=ratingScores(F,db,ctx.id,roomGeneration);
  const q=F.query(scoreRef,F.orderBy('points','desc'),F.limit(100));
  scoreStop=F.onSnapshot(q,{includeMetadataChanges:true},snap=>{
   if(stamp!==scoreGeneration)return;
   if(snap.metadata?.fromCache){
    if(!listing){
     listing=true;scores=[];list.replaceChildren();
     error='Соединение прервалось. Рейтинг обновится, когда вернётся связь.';draw();
    }
    return;
   }
   clearTimeout(scoreTimer);
   scores=snap.docs.map(d=>({...d.data(),id:d.id}));listing=false;error='';draw();
  },()=>{
   if(stamp!==scoreGeneration)return;
   clearTimeout(scoreTimer);
   scoreStop?.();scoreStop=null;scores=[];listing=true;error='Не удалось загрузить рейтинг. Проверь подключение.';draw();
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
  (origin===menuBtn?($('native-overflow')?document.querySelector('[data-hud-key=more]'):$('room-quick-menu')?.querySelector('summary')):origin)?.focus({preventScroll:true});
  origin=null;
 });
 toggle.addEventListener('change',async()=>{
  if(!ctx||!owner)return;
  const stamp=revision,want=toggle.checked;
  toggle.disabled=true;settingState.textContent='Сохраняю…';
  try{
   await F.setDoc(F.doc(db,'rooms',ctx.id,'settings','rating'),{enabled:want},{merge:true});
   if(stamp!==revision)return;
   settingState.textContent=want?'Рейтинг включён.':'Рейтинг выключен.';
  }catch{
   if(stamp!==revision)return;
   toggle.checked=enabled;settingState.textContent='Не удалось сохранить. Проверь подключение.';
  }finally{if(stamp===revision)toggle.disabled=false;}
 });
 return {
  room(next,uid){
   if(next?.id===ctx?.id&&uid===ctx?.uid){if(ctx&&next.name!==ctx.name){ctx.name=next.name;draw();}return;}
   revision++;roomStop();roomStop=()=>{};people=[];enabled=false;policyReady=false;roomGeneration=0;stopScores();
   ctx=next?{id:next.id,name:next.name,uid}:null;owner=!!ctx&&next.owner===uid;
   setting.hidden=true;toggle.disabled=true;settingState.textContent='';gates();
   if(!ctx)return;
   const stamp=revision;
   roomStop=F.onSnapshot(F.doc(db,'rooms',ctx.id,'settings','rating'),{includeMetadataChanges:true},snap=>{
    if(stamp!==revision||snap.metadata?.hasPendingWrites)return;
    if(snap.metadata?.fromCache){policyReady=false;reset.disabled=true;return;}
    const policy=snap.data(),generation=ratingGeneration(policy);
    if(roomGeneration!==generation){roomGeneration=generation;stopScores();}
    enabled=policy?.enabled===true;policyReady=true;setting.hidden=!owner;toggle.disabled=false;gates();
    if(enabled&&!scoreStop)startScores();else if(!enabled)stopScores();
   },()=>{
    if(stamp!==revision)return;
    setting.hidden=true;enabled=false;policyReady=false;gates();stopScores();
   });
  },
  roster(next){people=next;draw();}
 };
}
