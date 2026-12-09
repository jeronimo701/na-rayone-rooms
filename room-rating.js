// Canonical award formula for both the browser and the Android web shell.
// Firestore rules independently enforce the same calculation at commit time.
export function pointsForHearts(hearts){
 return [1,2,3].includes(hearts)?hearts*2-1:0;
}
export async function prepareRatingWrite({F,db,tx,r,id,mission,uid}){
 const points=pointsForHearts(mission.reward);
 if(!points||mission.status!=='assigned'||mission.assignee!==uid||mission.author===uid)return null;
 const policy=F.doc(db,'rooms',r,'settings','rating');
 if((await tx.get(policy)).data()?.enabled!==true)return null;
 const award=F.doc(db,'rooms',r,'ratingAwards',id);
 if((await tx.get(award)).exists())return null;
 const score=F.doc(db,'rooms',r,'ratingScores',uid);
 const old=(await tx.get(score)).data();
 return {
  award,score,
  s:{points:(old?.points??0)+points,completed:(old?.completed??0)+1,lastTask:id},
  a:{uid,points,at:F.serverTimestamp()}
 };
}
