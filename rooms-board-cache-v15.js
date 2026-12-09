// Application-only cache. Credentials, invite codes and pending writes never enter it.
const KEY='na-rayone.android.board.v1', TTL=12*60*60*1000, MAX_ROOMS=30, MAX_TASKS=80, MAX_MEMBERS=100;
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9]{20}$/.test(v);
const uid=v=>typeof v==='string'&&v.length<=128&&!/[\u0000-\u0020]/.test(v);
const str=(v,max)=>typeof v==='string'?v.slice(0,max):'';
const valueOr=(v,p,f='')=>p(v)?v:f;
const bounded=(arr,n,fn)=>Array.isArray(arr)?arr.slice(0,n).map(fn).filter(Boolean):[];
const room=r=>id(r?.id)&&({id:r.id,name:str(r.name,60),owner:valueOr(r.owner,uid)});
const member=r=>r?.id&&uid(r.id)&&({id:r.id,nick:str(r.nick,30)});
const task=r=>{
 if(!id(r?.id)||!r.author||!uid(r.author)||!['open','assigned','done'].includes(r.status))return null;
 const t={id:r.id,title:str(r.title,60),note:str(r.note,200),author:r.author,assignee:valueOr(r.assignee,uid),
  status:r.status,place:str(r.place,70),kind:str(r.kind,24),reward:Number.isFinite(r.reward)?r.reward:0,tracked:r.tracked===true};
 if(r.status==='assigned'&&r.claimedFromBoard===true)t.claimedFromBoard=true;
 if(Array.isArray(r.point)&&r.point.length===2&&r.point.every(Number.isFinite)
    &&Math.abs(r.point[0])<=85&&Math.abs(r.point[1])<=180)t.point=r.point;
 const deadline=r.deadline;
 if(Number.isFinite(deadline)||typeof deadline==='string')t.deadline=typeof deadline==='string'?deadline.slice(0,45):deadline;
 return t;
};
export function createBoardCache(storage,clock=Date.now){
 const erase=()=>{try{storage?.removeItem(KEY)}catch{}};
 const fresh=t=>Number.isFinite(t)&&clock()>=t&&clock()-t<TTL;
 function read(user){
  try{
   const x=JSON.parse(storage?.getItem(KEY)||'null');
   if(!x)return null;
   if(!user||!uid(user)||x.uid!==user||!fresh(x.at)){erase();return null;}
   const rooms=bounded(x.rooms,MAX_ROOMS,room);
   const board=x.board;
   return {uid:user,at:x.at,rooms,board:board&&rooms.some(r=>r.id===board.id)&&fresh(board.at)?
    {id:board.id,at:board.at,rows:bounded(board.rows,MAX_TASKS,task),roster:bounded(board.roster,MAX_MEMBERS,member)}:null};
  }catch{erase();return null;}
 }
 function put(x){try{storage?.setItem(KEY,JSON.stringify(x));}catch{}}
 function saveRooms(user,rooms){
  if(!user||!uid(user))return;
  const old=read(user);
  const list=bounded(rooms,MAX_ROOMS,room);
  put({uid:user,at:clock(),rooms:list,board:list.some(r=>r.id===old?.board?.id)?old.board:null});
 }
 function saveBoard(user,roomInfo,rows,roster){
  if(!user||!uid(user)||!id(roomInfo?.id))return;
  const old=read(user);
  const rooms=[room(roomInfo),...(old?.rooms??[]).filter(r=>r.id!==roomInfo.id)].slice(0,MAX_ROOMS);
  put({uid:user,at:clock(),rooms,board:{id:roomInfo.id,at:clock(),rows:bounded(rows,MAX_TASKS,task),roster:bounded(roster,MAX_MEMBERS,member)}});
 }
 function dropRoom(user,id){
  const old=read(user);if(!old)return;
  old.rooms=old.rooms.filter(r=>r.id!==id);if(old.board?.id===id)old.board=null;put(old);
 }
 return {read,clear:erase,saveRooms,saveBoard,dropRoom};
}
