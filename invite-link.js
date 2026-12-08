export function displayInvite(container,url){
 const label=document.createElement('label'),input=document.createElement('input');
 label.append('Ссылка-приглашение (7 дней)',input);
 input.type='text';input.readOnly=true;input.value=url;input.autocomplete='off';input.spellcheck=false;
 const copy=document.createElement('button');copy.type='button';copy.textContent='Скопировать ссылку';
 const result=document.createElement('p');result.setAttribute('role','status');
 input.onclick=()=>input.select();
 copy.onclick=async()=>{
  try{
   if(!navigator.clipboard?.writeText)throw Error();
   await navigator.clipboard.writeText(url);
   result.textContent='Ссылка скопирована.';
  }catch{
   input.focus();input.select();
   try{if(document.execCommand('copy')){result.textContent='Ссылка скопирована.';return;}}catch{}
   result.textContent='Ссылка выделена. Нажми Ctrl+C или выбери «Копировать» на телефоне.';
  }
 };
 container.replaceChildren(label,copy,result);container.hidden=false;
}
export function invitationUrl(token){
 const base=new URL('./',location.href);base.hash='join='+token;return base.href;
}
