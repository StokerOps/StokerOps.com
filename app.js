const DB_NAME='harborcheck-local';
const DB_VERSION=1;
let dbPromise;
let selectedPhotos=[];
let toastTimer;

function openDb(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('records'))db.createObjectStore('records',{keyPath:'id'});};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return dbPromise;
}
async function getRecords(){const db=await openDb();return new Promise((resolve,reject)=>{const r=db.transaction('records','readonly').objectStore('records').getAll();r.onsuccess=()=>resolve(r.result.sort((a,b)=>b.createdAt-a.createdAt));r.onerror=()=>reject(r.error);});}
async function saveRecord(record){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put(record);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
function showToast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3200);}
function setConnection(){const online=navigator.onLine;const el=document.querySelector('#connection-status');el.classList.toggle('offline',!online);el.innerHTML=`<i></i><span>${online?'Online':'Offline'}</span>`;document.querySelector('#offline-notice').hidden=online;}
function setView(name){document.querySelectorAll('.view').forEach(v=>v.hidden=true);const view=document.querySelector(`#view-${name}`);if(view)view.hidden=false;document.querySelectorAll('.nav-link').forEach(n=>n.classList.toggle('active',n.dataset.view===name));if(name==='records'||name==='home')renderRecords();window.scrollTo({top:0,behavior:'smooth'});}
function safe(text){const d=document.createElement('div');d.textContent=text||'';return d.innerHTML;}
function formatDate(ts){return new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(ts));}
function recordMarkup(r){const issue=r.hasIssue?'<span class="record-badge issue">Issue flagged · saved locally</span>':'<span class="record-badge">Saved on this device</span>';return `<article class="record-item"><div><p class="record-title">${safe(r.asset)} <span style="font-weight:500;color:#74858b">· ${safe(r.checkType)}</span></p><p class="record-meta">${safe(r.staff)} · ${formatDate(r.createdAt)}${r.reference?` · Ref: ${safe(r.reference)}`:''}<br>${r.photos.length} photo${r.photos.length===1?'':'s'} · ${r.checked.length} checklist item${r.checked.length===1?'':'s'} checked${r.notes?`<br>${safe(r.notes)}`:''}</p></div>${issue}</article>`;}
async function renderRecords(){try{const records=await getRecords();document.querySelector('#record-count').textContent=records.length;const recent=records.slice(0,4);document.querySelector('#recent-records').innerHTML=recent.map(recordMarkup).join('');document.querySelector('#all-records').innerHTML=records.map(recordMarkup).join('');document.querySelector('#empty-home').hidden=records.length>0;document.querySelector('#empty-records').hidden=records.length>0;}catch(err){console.error(err);showToast('Local storage could not be opened. Check browser storage settings.');}}
function previewPhotos(){const target=document.querySelector('#photo-preview');target.innerHTML='';selectedPhotos.forEach(file=>{const img=document.createElement('img');img.alt='Selected inspection photo preview';img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);target.append(img);});}

document.addEventListener('click',event=>{const nav=event.target.closest('[data-view]');const go=event.target.closest('[data-go]');if(nav){event.preventDefault();setView(nav.dataset.view);}else if(go){setView(go.dataset.go);if(go.dataset.focusIssue)document.querySelector('#issue-toggle').checked=true;}});
document.querySelector('#photo-input').addEventListener('change',event=>{const files=Array.from(event.target.files||[]);if(files.length>5){showToast('Choose up to 5 photos per check.');event.target.value='';return;}if(files.some(f=>f.size>8*1024*1024)){showToast('Each photo must be smaller than 8 MB.');event.target.value='';return;}selectedPhotos=files;previewPhotos();});
document.querySelector('#issue-toggle').addEventListener('change',event=>{document.querySelector('#urgent-guidance').hidden=!event.target.checked;});
document.querySelector('#inspection-form').addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const data=new FormData(form);const record={id:crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random()}`,createdAt:Date.now(),checkType:data.get('checkType'),asset:String(data.get('asset')).trim(),staff:String(data.get('staff')).trim(),reference:String(data.get('reference')||'').trim(),checked:data.getAll('checklist'),notes:String(data.get('notes')||'').trim(),hasIssue:data.get('hasIssue')==='on',photos:selectedPhotos.map(file=>({name:file.name,type:file.type,blob:file}))};try{await saveRecord(record);form.reset();selectedPhotos=[];previewPhotos();document.querySelector('#urgent-guidance').hidden=true;await renderRecords();setView('home');showToast(record.hasIssue?'Saved locally. Office delivery is not configured.':'Check saved on this device.');}catch(err){console.error(err);showToast('Could not save this check. Make room in device storage and try again.');}});
window.addEventListener('online',setConnection);window.addEventListener('offline',setConnection);setConnection();renderRecords();
let installPrompt;window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;const button=document.querySelector('#install-button');button.hidden=false;button.addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;button.hidden=true;},{once:true});});
if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service worker registration failed',err)));}
