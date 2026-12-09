// The badge consumes the board's existing limited task snapshots. No new queries.
const epoch=t=>Number.isSafeInteger(t?.seconds)&&Number.isInteger(t?.nanoseconds)
 ? [t.seconds,t.nanoseconds]
 : typeof t?.toMillis==='function'&&Number.isFinite(t.toMillis())?[Math.floor(t.toMillis()/1e3),Math.round((t.toMillis()%1e3)*1e6)]:null;
const newer=(a,b)=>a!==null&&(b===null||a[0]>b[0]||a[0]===b[0]&&a[1]>b[1]);
const personal=(task,uid)=>task?.status==='assigned'&&task.assignee===uid;
const visible=(task,uid)=>Boolean(task?.author&&task.author!==uid&&
 (personal(task,uid)||task.status==='open'&&task.assignee===''));

export function createRoomUnread() {
 const rooms=new Map();
 return {
  accept(id,snapshot,uid,viewing) {
   if(snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return false;
   const before=rooms.get(id), rows=new Map(), unread=new Set();
   let floor=before?.floor??null;
   for(const doc of snapshot.docs){
    // Global metadata is normally sufficient; keep the per-document guard too.
    if(doc.metadata.hasPendingWrites)return false;
    const task=doc.data(), stamp=epoch(task.createdAt);
    rows.set(doc.id,task);
    if(newer(stamp,floor))floor=stamp;
    if(!before||viewing||!visible(task,uid))continue;
    const prev=before.rows.get(doc.id);
    if(before.unread.has(doc.id)||
       (!prev&&newer(stamp,before.floor))||
       (prev&&personal(task,uid)&&!personal(prev,uid)))unread.add(doc.id);
   }
   rooms.set(id,{rows,floor,unread});
   return Boolean(before?.unread.size)!==Boolean(unread.size);
  },
  has(id) { return Boolean(rooms.get(id)?.unread.size); },
  read(id) { rooms.get(id)?.unread.clear(); },
  drop(id) { rooms.delete(id); },
  clear() { rooms.clear(); }
 };
}

function marker(control) {
 let badge=control.querySelector('.room-new-marker');
 if(!badge){
  badge=document.createElement('span');badge.className='room-new-marker';
  badge.textContent='!';badge.setAttribute('aria-hidden','true');
  control.append(badge);
 }
 return badge;
}
export function renderRoomUnread(root,roomIds,selected,unread){
 const count=[...roomIds].filter(id=>id!==selected&&unread.has(id)).length;
 const summary=root.querySelector('#room-quick-menu>summary');
 if(summary){
  marker(summary).hidden=!count;
  if(count)summary.setAttribute('aria-description','Новые поручения в других комнатах');
  else summary.removeAttribute('aria-description');
 }
 for(const button of root.querySelectorAll('button[data-room-choice]')){
  const id=button.dataset.roomChoice,has=id!==selected&&unread.has(id);
  marker(button).hidden=!has;
  if(has)button.setAttribute('aria-description','Новые поручения');
  else button.removeAttribute('aria-description');
 }
}
