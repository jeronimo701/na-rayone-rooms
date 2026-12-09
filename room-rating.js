// Canonical award formula for both the browser and the Android web shell.
// Firestore rules independently enforce the same calculation at commit time.
export function pointsForHearts(hearts){
 return [1,2,3].includes(hearts)?hearts*2-1:0;
}
export function ratingGeneration(settings){
 const v=settings?.generation;
 return Number.isSafeInteger(v)&&v>0?v:0;
}
const scoreSegments=(r,g)=>g?['rooms',r,'ratingSeasons',String(g),'scores']:['rooms',r,'ratingScores'];
export const ratingScores=(F,db,r,g)=>F.collection(db,...scoreSegments(r,g));

export async function resetRoomRating(F,db,r,seen){
 const ref=F.doc(db,'rooms',r,'settings','rating');
 const stale=()=>Object.assign(new Error('Rating already changed'),{code:'rating/reset-stale'});
 try{
  return await F.runTransaction(db,async tx=>{
   const before=(await tx.get(ref)).data(), latest=ratingGeneration(before);
   if(latest!==seen)throw stale();
   const generation=latest+1;
   tx.set(ref,{enabled:before?.enabled===true,generation,resetAt:F.serverTimestamp()});
   return generation;
  });
 }catch(error){
  if(error.code==='permission-denied'){
   // Some engines reject the stale write under rules before returning a retryable conflict.
   // Classify it only if fresh authorized readback confirms a different generation.
   const latest=await F.getDocFromServer(ref).catch(()=>null);
   if(latest&&ratingGeneration(latest.data())!==seen)throw stale();
  }
  throw error;
 }
}
export async function prepareRatingWrite({F,db,tx,r,id,mission,uid}){
 const points=pointsForHearts(mission.reward);
 if(!points||mission.status!=='assigned'||mission.assignee!==uid||mission.author===uid)return null;
 const policy=F.doc(db,'rooms',r,'settings','rating');
 const settings=(await tx.get(policy)).data();
 if(settings?.enabled!==true)return null;
 const award=F.doc(db,'rooms',r,'ratingAwards',id);
 if((await tx.get(award)).exists())return null;
 const score=F.doc(db,...scoreSegments(r,ratingGeneration(settings)),uid);
 const old=(await tx.get(score)).data();
 return {
  award,score,
  s:{points:(old?.points??0)+points,completed:(old?.completed??0)+1,lastTask:id},
  a:{uid,points,at:F.serverTimestamp()}
 };
}
