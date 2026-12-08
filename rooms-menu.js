const menu=document.getElementById('room-quick-menu'),status=document.getElementById('room-quick-status'),items=document.getElementById('room-quick-items');
const admin=document.getElementById('room-quick-admin'),signout=document.getElementById('room-quick-signout');
let began=false;
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
menu.addEventListener('toggle',async()=>{
 if(!menu.open||began)return;
 began=true;status.textContent='Загружаю комнаты…';
 try{
  const {firebaseConfig}=await import('./firebase-config.js?v=2');
  const [core,A,F]=await Promise.all(['app','auth','firestore'].map(n=>import('https://www.gstatic.com/firebasejs/11.10.0/firebase-'+n+'.js')));
  const app=core.initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);let active=0;
  A.onAuthStateChanged(auth,async u=>{
   const seq=++active;items.replaceChildren();admin.hidden=true;signout.hidden=!u;
   signout.onclick=async()=>{signout.disabled=true;try{await A.signOut(auth);status.textContent='Ты вышел из аккаунта. Обычная карта не изменилась.';}catch{status.textContent='Не удалось выйти. Попробуй ещё раз.';}finally{signout.disabled=false;}};
   if(u?.emailVerified)F.getDoc(F.doc(db,'platformAdmins',u.uid)).then(s=>{if(active===seq)admin.hidden=s.data()?.active!==true;}).catch(()=>{});
   if(!u?.emailVerified){status.textContent='Войди, чтобы увидеть свои комнаты.';return;}
   try{
    const refs=await F.getDocs(F.collection(db,'users',u.uid,'roomRefs'));
    const snapshots=await Promise.all(refs.docs.map(ref=>F.getDoc(F.doc(db,'rooms',ref.id)).catch(()=>null)));
    if(seq!==active)return;
    for(const room of snapshots.filter(x=>x?.exists())){
     const a=document.createElement('a');a.href='./rooms.html?v=5&room='+encodeURIComponent(room.id);
     a.textContent=room.data().name;items.append(a);
    }
    status.textContent=items.childElementCount?'Выбери нужную доску':'Пока нет доступных комнат.';
   }catch{if(seq===active)status.textContent='Не получилось загрузить список.';}
  });
 }catch{status.textContent='Не получилось загрузить список.';began=false;}
});
