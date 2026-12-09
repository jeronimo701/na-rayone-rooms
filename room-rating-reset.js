import {resetRoomRating} from './room-rating.js?v=28';
const el=(tag,copy)=>{
 const n=document.createElement(tag);if(copy)n.textContent=copy;return n;
};
export function ratingResetButton({F,db,readRoom,canReset,setStatus}){
 const button=el('button','Сбросить рейтинг');
 button.type='button';button.className='nr-rating-reset';
 button.setAttribute('aria-haspopup','dialog');
 button.addEventListener('click',()=>{
  const room=readRoom();
  if(!room||!canReset(room))return;
  const dialog=el('dialog'),heading=el('h2','Сбросить рейтинг?');
  dialog.className='nr-rating-reset-dialog';
  dialog.setAttribute('aria-labelledby','nr-rating-reset-heading');heading.id='nr-rating-reset-heading';
  const warning=el('p','Очки и места участников комнаты «'+room.name+'» обнулятся для всех. Поручения, участники и рейтинг других комнат не изменятся. Вернуть прежний рейтинг из интерфейса нельзя.');
  const buttons=el('div');buttons.className='nr-rating-reset-actions';
  const cancel=el('button','Отмена'),confirm=el('button','Сбросить рейтинг');
  cancel.type=confirm.type='button';cancel.autofocus=true;confirm.className='nr-rating-reset';
  buttons.append(cancel,confirm);dialog.append(heading,warning,buttons);
  document.body.append(dialog);dialog.showModal();
  let committing=false;
  cancel.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('cancel',e=>{if(committing)e.preventDefault();});
  dialog.addEventListener('close',()=>{dialog.remove();if(button.isConnected)button.focus({preventScroll:true});});
  confirm.addEventListener('click',async()=>{
   if(committing)return;
   if(!canReset(room)){dialog.close();return;}
   committing=true;cancel.disabled=confirm.disabled=true;
   confirm.textContent='Сбрасываю…';
   try{
    await resetRoomRating(F,db,room.id,room.generation);
    dialog.close();
    if(readRoom()?.id===room.id)setStatus('Рейтинг комнаты «'+room.name+'» сброшен.');
   }catch(error){
    dialog.close();
    if(readRoom()?.id===room.id)setStatus(error.code==='rating/reset-stale'
     ? 'Рейтинг уже изменился. Если нужно, открой подтверждение заново.'
     : 'Не удалось сбросить рейтинг. Проверь подключение и доступ.');
   }
  });
 });
 return button;
}
