const $ = (id) => document.getElementById(id);
const log = $('chatlog');
const addMessage = (text, who='bot') => { const el=document.createElement('div'); el.className='msg '+who; el.textContent=text; log.appendChild(el); log.scrollTop=log.scrollHeight; };
function localReply(input){
  const s=input.toLowerCase();
  if(s.includes('hallo')||s.includes('hi ')) return 'Hallo! Ich bin NEUROS. Mein Chat ist aktuell noch im lokalen Prototyp-Modus.';
  if(s.includes('projekt')||s.includes('neuros')) return 'NEUROS MOBILE 0.1 läuft als PWA-Prototyp. Als Nächstes ergänzen wir eine sichere KI-Schnittstelle und später deinen PC Core.';
  if(s.includes('merken')||s.includes('gedächtnis')) return 'Du kannst Notizen über den Bereich „Gedächtnis“ lokal auf diesem Gerät speichern.';
  return 'Ich habe deine Nachricht lokal empfangen. Die echte Modellanbindung kommt im nächsten Entwicklungsschritt. Aktuell wird nichts an einen Server übertragen.';
}
$('chatForm').addEventListener('submit',e=>{e.preventDefault();const input=$('prompt');const value=input.value.trim();if(!value)return;addMessage(value,'user');input.value='';setTimeout(()=>addMessage(localReply(value)),180);});
function focusChat(){ $('chatCard').scrollIntoView({behavior:'smooth'});$('prompt').focus(); }
function showSettings(){ $('settingsCard').hidden=false;$('memoryCard').hidden=true;$('settingsCard').scrollIntoView({behavior:'smooth'}); }
function showMemory(){ $('memoryCard').hidden=false;$('settingsCard').hidden=true;renderMemory();$('memoryCard').scrollIntoView({behavior:'smooth'}); }
function installHelp(){addMessage('Installation auf dem iPhone: Öffne diese veröffentlichte Website in Safari, tippe auf „Teilen“ und wähle „Zum Home-Bildschirm“. Die PWA muss zuerst über HTTPS bereitgestellt sein.');focusChat();}
function testInfo(){addMessage('Die PC-Verbindung ist in 0.1 noch nicht aktiv. Wir richten zuerst einen privaten VPN-Zugang und einen authentifizierten Backend-Endpunkt ein.');}
$('saveUrl').addEventListener('click',()=>{localStorage.setItem('neuros_pc_url',$('pcUrl').value.trim());$('status').textContent='● GESPEICHERT';});
$('pcUrl').value=localStorage.getItem('neuros_pc_url')||'';
const getMemory=()=>JSON.parse(localStorage.getItem('neuros_memory')||'[]');
function renderMemory(){const items=getMemory();$('memoryList').textContent=items.length?items.map((x,i)=>`${i+1}. ${x}`).join('\n'):'Noch keine Notizen gespeichert.';}
$('saveMemory').addEventListener('click',()=>{const v=$('memoryInput').value.trim();if(!v)return;const items=getMemory();items.push(v);localStorage.setItem('neuros_memory',JSON.stringify(items));$('memoryInput').value='';renderMemory();});
$('clearMemory').addEventListener('click',()=>{if(confirm('Alle lokal gespeicherten NEUROS-Notizen löschen?')){localStorage.removeItem('neuros_memory');renderMemory();}});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
