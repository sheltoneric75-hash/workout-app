'use strict';
const B=window.ForgeBackup, $=id=>document.getElementById(id);
let pending=null, busy=false;
function displayDate(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'No export recorded';
  return new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
}
function showInventory(element,data) {
  element.replaceChildren(...B.inventory(data).map(item=>{
    const row=document.createElement('li');
    const icon=document.createElement('span');
    icon.className='coverage-mark'+(item.present?' present':'');
    icon.setAttribute('aria-hidden','true');icon.textContent=item.present?'✓':'–';
    const details=document.createElement('div'), label=document.createElement('strong'), subtitle=document.createElement('small');
    label.textContent=item.label;subtitle.textContent=item.detail;details.append(label,subtitle);row.append(icon,details);
    return row;
  }));
}
function status(message,error=false) {
  $('backup-status').textContent=message;
  $('backup-status').classList.toggle('error',error);
}
function sync() {
  try {
    const data=B.readLocal(localStorage);
    showInventory($('inventory'),data);
    $('export-all').disabled=busy||!Object.keys(data).length;
    $('last-export').textContent=displayDate(localStorage.getItem(B.LAST_EXPORT));
    return data;
  } catch(e) {
    $('export-all').disabled=true;
    status(e.message,true);
    return null;
  }
}
function clearPreview() {
  pending=null;$('review').hidden=true;$('pick').value='';
}
function work(value) {
  busy=value;
  $('pick-backup').disabled=value;
  $('confirm-restore').disabled=value;
  $('cancel-restore').disabled=value;
  if(value)$('export-all').disabled=true;else sync();
}
function download(blob,name) {
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function filename(payload) {
  return 'Forge-OS-backup-'+payload.createdAt.replace(/[:.]/g,'-')+'.json';
}
$('export-all').addEventListener('click',async()=>{
  if(busy)return;
  work(true);status('');
  try {
    const payload=B.snapshot(localStorage), file=new File([JSON.stringify(payload)],filename(payload),{type:'application/json'});
    if(file.size>B.MAX_BYTES)throw Error('Backup exceeds the supported file size. No data has changed.');
    if(navigator.canShare && navigator.share && navigator.canShare({files:[file]})) {
      try { await navigator.share({files:[file],title:'Forge OS backup'}); }
      catch(e) { if(e.name==='AbortError'){status('Export canceled. Your data is unchanged.');return;} download(file,file.name); }
    } else download(file,file.name);
    try {localStorage.setItem(B.LAST_EXPORT,payload.createdAt);}
    catch {status('Backup created. The export date could not be saved on this device.');return;}
    status('Backup created. Verify that the JSON file is saved in Files or another safe location.');
  } catch(e){status('Export failed: '+e.message,true);}
  finally{work(false);}
});
$('pick-backup').addEventListener('click',()=>$('pick').click());
$('pick').addEventListener('change',async()=>{
  const file=$('pick').files[0]; if(!file||busy)return;
  clearPreview();work(true);status('');
  try {
    if(!file.size||file.size>B.MAX_BYTES)throw Error('Select a nonempty JSON backup under 20 MB.');
    const raw=JSON.parse(await file.text()), incoming=B.validate(raw), local=B.readLocal(localStorage);
    pending={raw,local:JSON.stringify(local)};
    $('review-file').textContent=file.name;
    $('review-date').textContent=raw.createdAt&&Number.isFinite(Date.parse(raw.createdAt))?'Created '+displayDate(raw.createdAt):'Export date unavailable';
    showInventory($('incoming'),incoming);
    $('review').hidden=false;
    $('review').scrollIntoView({block:'nearest',behavior:'smooth'});
    $('review-title').focus({preventScroll:true});
  } catch(e){status('Backup not imported: '+(e instanceof SyntaxError?'Invalid JSON file.':e.message),true);}
  finally{work(false);}
});
$('cancel-restore').addEventListener('click',()=>{
  clearPreview();status('Restore canceled. Existing records are unchanged.');$('pick-backup').focus();
});
$('confirm-restore').addEventListener('click',()=>{
  if(!pending||busy)return;
  if(!window.confirm('Restore this Forge OS backup? Existing records take priority when they conflict. Close other Forge OS tabs or windows before restoring.'))return;
  work(true);
  try{
    B.restore(localStorage,pending.raw,pending.local);
    clearPreview();status('Restore complete. Your existing records were kept; missing records were added.');
    $('backup-status').focus();
  }catch(e){clearPreview();status('Restore failed: '+e.message,true);}
  finally{work(false);}
});
window.addEventListener('storage',()=>{if(!busy)sync();});
window.addEventListener('pageshow',()=>{if(!busy)sync();});
$('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
sync();
