// Optional, room-scoped consent. Never put an email in the shared roster.
export function memberContact(F, db, roomId, uid){
 return F.doc(db,'rooms',roomId,'memberContacts',uid);
}
export async function setMemberContact(F, db, roomId, user, share){
 const ref=memberContact(F,db,roomId,user.uid);
 if(!share)return F.deleteDoc(ref);
 const {claims}=await user.getIdTokenResult();
 if(claims.email_verified!==true||typeof claims.email!=='string')throw new Error('Verified email required');
 await F.setDoc(ref,{email:claims.email});
}
