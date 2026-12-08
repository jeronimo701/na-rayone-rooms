const HOLD_MS = 3 * 24 * 60 * 60 * 1000;
const BATCH_SIZE = 8;
const IDLE_MS = 30 * 60 * 1000;
const FAST_RETRY = 60 * 1000;
const EARLY_CLOCK_RETRY = 15 * 60 * 1000;
const DUE_PADDING = 1000;

// One foreground room at a time. Server rules, not the device clock, decide
// whether a mission can actually be deleted.
export function createRoomRetention(F, db, tasks) {
 let active = null, timer = null, running = false, due = Infinity;
 const ready = () => !document.hidden && navigator.onLine !== false;
 const clear = () => {if(timer!==null)clearTimeout(timer);timer=null;due=Infinity;};
 function schedule(delay, replace = false) {
  if(!active || !ready())return;
  const target=Date.now()+delay;
  if(!replace && due<=target)return;
  clear();
  due=target;
  timer=setTimeout(()=>{timer=null;due=Infinity;void sweep();},delay);
 }
 async function sweep() {
  const identity=active;
  if(!identity||!ready()||running)return;
  running=true;
  let delay=IDLE_MS;
  try {
   // Single-field index. orderBy excludes older, undated missions and isn't
   // constrained to the newest 80 cards visible on the ordinary board.
   const query=F.query(tasks(identity.room),F.orderBy('completedAt','asc'),F.limit(BATCH_SIZE));
   const snapshot=await F.getDocsFromServer(query);
   if(active!==identity||!ready())return;
   const now=Date.now();
   const expired=[];
   for(const candidate of snapshot.docs){
    const row=candidate.data(),at=row.completedAt?.toMillis();
    if(row.status!=='done'||!Number.isFinite(at))continue;
    const remaining=at+HOLD_MS-now;
    if(remaining>0){delay=Math.min(delay,remaining+DUE_PADDING);break;}
    expired.push(candidate);
   }
   let rejected=false;
   for(const candidate of expired){
    if(active!==identity||!ready())return;
    // The proof and hard delete are atomic. Rules reject a premature request
    // including the author's own tasks, even if the device clock is fast.
    const batch=F.writeBatch(db);
    const proof=F.doc(db,'rooms',identity.room,'retentionSweeps',identity.uid);
    batch.set(proof,{task:candidate.id,at:F.serverTimestamp()});
    batch.delete(candidate.ref);
    try{await batch.commit();}
    catch(error){
     // Another member might have removed the same task first or the server
     // may still consider the device's expiry time too early.
     if(error.code==='permission-denied'){delay=Math.min(delay,EARLY_CLOCK_RETRY);rejected=true;break;}
     throw error;
    }
   }
   if(!rejected&&expired.length===BATCH_SIZE)delay=Math.min(delay,FAST_RETRY);
  }catch{}finally{
   running=false;
   if(active&&ready())schedule(active===identity?delay:0);
  }
 }
 function resume(){
  // Reload/open and reconnect check immediately. A hidden tab does not poll.
  if(ready())schedule(0);
  else clear();
 }
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('online',resume);
 window.addEventListener('offline',resume);
 return {
  setRoom(room,uid){
   if(active?.room===room&&active?.uid===uid)return;
   clear();
   active=room&&uid?{room,uid}:null;
   resume();
  },
  observe(completedAt){
   if(!active||!ready())return;
   const at=completedAt?.toMillis();
   if(Number.isFinite(at))schedule(Math.max(0,at+HOLD_MS-Date.now()+DUE_PADDING));
  }
 };
}
