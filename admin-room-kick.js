// Destructive membership changes belong in one batch. Firestore rules, not
// the caller or a button's visibility, authorize the acting administrator.
function documentId(value){
 return typeof value==='string' && value.length>0 && !value.includes('/') && value!=='.' && value!=='..';
}

export async function kickRoomMember(F,db,roomId,uid){
 if(!documentId(roomId)||!documentId(uid))throw new TypeError('Invalid room or member ID');
 const member=F.doc(db,'rooms',roomId,'members',uid);
 const roomRef=F.doc(db,'users',uid,'roomRefs',roomId);
 const contact=F.doc(db,'rooms',roomId,'memberContacts',uid);
 const removal=F.doc(db,'rooms',roomId,'removals',uid);
 const batch=F.writeBatch(db);
 batch.delete(member);
 batch.delete(roomRef);
 batch.delete(contact);
 batch.set(removal,{at:F.serverTimestamp()});
 await batch.commit();
}
