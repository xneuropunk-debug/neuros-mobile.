const $ = id => document.getElementById(id);
const views = ['home','assistant','camera','photos','phone','messages','contacts','apps','settings'];
function showView(name){
  views.forEach(v=>{const el=$(v+'View'); if(el) el.classList.toggle('active',v===name);});
  window.scrollTo({top:0,behavior:'smooth'});
  if(name==='assistant') setTimeout(()=> $('startVoice')?.focus(),150);
}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.open)));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>showView('home')));
document.querySelectorAll('[data-link]').forEach(b=>b.addEventListener('click',()=>window.open(b.dataset.link,'_blank','noopener')));
function tick(){const d=new Date();$('clock').textContent=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});$('date').textContent=d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});} tick(); setInterval(tick,30000);
const log=$('chatlog');
function addMessage(t,who='bot'){const el=document.createElement('div');el.className='msg '+who;el.textContent=t;log.appendChild(el);log.scrollTop=log.scrollHeight;}
const API_KEY = 'neuros_api_base';
function apiBase(){return (localStorage.getItem(API_KEY)||'').trim().replace(/\/$/,'');}
function setApiStatus(text){const el=$('apiStatus');if(el)el.textContent=text;}
function speak(text){
  if(!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='de-DE'; utterance.rate=0.98; utterance.pitch=1.08;
  const voices=window.speechSynthesis.getVoices();
  const german=voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith('de'));
  const femaleHint=/female|anna|katja|petra|helena|siri|eva|marlene|vicki|samantha/i;
  utterance.voice=german.find(v=>femaleHint.test(v.name))||german[0]||null;
  window.speechSynthesis.speak(utterance);
}
async function askNeuros(text){
  const base=apiBase();
  if(!base) return 'Ich kann dich hören. Bitte verbinde zuerst meinen geschützten Backend-Server unter Einstellungen, damit ich echte KI-Antworten geben kann.';
  const response=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||'Backend-Fehler '+response.status);
  return data.reply||'Ich habe gerade keine Textantwort erhalten.';
}
function routeCommand(value){
  const v=value.trim();
  const q=v.toLocaleLowerCase('de-DE').replace(/[.!?]+$/,'').trim();
  const go=(view,reply)=>{showView(view);addMessage(v,'user');addMessage(reply,'bot');speak(reply);return true;};
  if(/^(kamera|foto aufnehmen|kamera öffnen|öffne kamera)$/.test(q)) return go('camera','Die Kamera ist bereit. Tippe auf die Auswahl, um die Aufnahme zu starten.');
  if(/^(fotos|fotoalbum|bilder|öffne fotos)$/.test(q)) return go('photos','Deine Foto- und Videoauswahl ist bereit.');
  if(/^(telefon|telefon öffnen|öffne telefon)$/.test(q)) return go('phone','Gib die Nummer ein. Der Anruf wird anschließend an iOS übergeben.');
  const call=q.match(/^(?:ruf|wähle|anrufen)\\s+([+0-9][0-9\\s()/.-]{4,})\\s*(?:an)?$/);
  if(call){$('phoneNumber').value=call[1].trim();return go('phone','Die Nummer ist eingetragen. Prüfe sie bitte und tippe dann auf „Telefon-App öffnen“.');}
  if(/^(nachrichten|sms|imessage|öffne nachrichten)$/.test(q)) return go('messages','Die Nachrichten-App kann jetzt über iOS geöffnet werden.');
  if(/^(kontakte|adressbuch|öffne kontakte)$/.test(q)) return go('contacts','Der Kontakte-Bereich ist geöffnet. iOS schützt den direkten Adressbuchzugriff.');
  if(/^(einstellungen|system|öffne einstellungen)$/.test(q)) return go('settings','Die NEUROS-Einstellungen sind geöffnet.');
  if(/^(apps|app liste|öffne apps)$/.test(q)) return go('apps','Hier findest du die in NEUROS hinterlegten App-Zugriffe.');
  if(/^(home|startseite|zurück nach hause)$/.test(q)) return go('home','Du bist wieder auf der NEUROS-Startseite.');
  if(/^(chatgpt|öffne chatgpt|starte chatgpt)$/.test(q)){addMessage(v,'user');addMessage('Ich öffne ChatGPT im Browser. iOS kann je nach Installation stattdessen Safari verwenden.','bot');window.open('https://chatgpt.com/','_blank','noopener');return true;}
  return false;
}
async function sendPrompt(value){
  const v=value.trim();if(!v)return;
  if(routeCommand(v))return;
  showView('assistant');addMessage(v,'user');
  const pending=document.createElement('div');pending.className='msg bot';pending.textContent='NEUROS denkt nach …';log.appendChild(pending);log.scrollTop=log.scrollHeight;
  try{const answer=await askNeuros(v);pending.textContent=answer;speak(answer);}
  catch(err){pending.textContent='Die Verbindung zu meinem KI-Core ist fehlgeschlagen: '+err.message+' Prüfe die Backend-Adresse und den Serverstatus.';}
  log.scrollTop=log.scrollHeight;
}
$('chatForm').addEventListener('submit',e=>{e.preventDefault();const p=$('prompt');sendPrompt(p.value);p.value='';});
$('quickGo').addEventListener('click',()=>{sendPrompt($('quickInput').value);$('quickInput').value='';});
$('quickInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('quickGo').click();});
// Voice-first mode: use browser speech recognition only after an explicit tap.
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
function voiceState(status,hint,listening=false){$('voiceStatus').textContent=status;$('voiceHint').textContent=hint;$('voiceOrb').classList.toggle('listening',listening);$('startVoice').disabled=listening;$('stopVoice').disabled=!listening;}
function startVoice(){
  if(!SpeechRecognition){
    voiceState('DIKTATUR','Dein Browser stellt keine eigene Spracherkennung bereit. Tippe ins Textfeld und nutze das Mikrofon auf der iPhone-Tastatur.');
    $('prompt').focus();
    return;
  }
  try{
    recognition = new SpeechRecognition();
    recognition.lang='de-DE'; recognition.continuous=false; recognition.interimResults=true; recognition.maxAlternatives=1;
    let finalText='';
    recognition.onstart=()=>voiceState('ICH HÖRE ZU','Sprich jetzt. Tippe auf Stopp oder warte, bis NEUROS deine Spracheingabe beendet.',true);
    recognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const text=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=text;else interim+=text;}$('voiceHint').textContent=finalText||interim||'Ich höre zu …';};
    recognition.onerror=e=>{voiceState('SPRACHFEHLER',e.error==='not-allowed'?'Mikrofon-/Spracherkennungszugriff wurde nicht erlaubt. Prüfe die Safari-Berechtigungen.':'Spracherkennung nicht verfügbar ('+e.error+'). Nutze alternativ die Diktierfunktion der iPhone-Tastatur.');};
    recognition.onend=()=>{voiceState('BEREIT',finalText?'Erkannt: '+finalText:'Sprachaufnahme beendet. Du kannst es erneut versuchen.');if(finalText.trim())sendPrompt(finalText.trim());};
    recognition.start();
  }catch(err){voiceState('NICHT VERFÜGBAR','Spracherkennung konnte nicht gestartet werden. Nutze das Mikrofon der iPhone-Tastatur.');}
}
$('startVoice').addEventListener('click',startVoice);
$('stopVoice').addEventListener('click',()=>{if(recognition)recognition.stop();});
$('cameraInput').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;const url=URL.createObjectURL(f);$('cameraPreview').src=url;$('cameraPreview').hidden=false;});
$('photoInput').addEventListener('change',e=>{const box=$('photoPreviews');box.innerHTML='';[...(e.target.files||[])].slice(0,8).forEach(f=>{if(!f.type.startsWith('image/'))return;const img=document.createElement('img');img.className='media-preview';img.alt=f.name;img.src=URL.createObjectURL(f);box.appendChild(img);});});
$('callButton').addEventListener('click',()=>{const n=$('phoneNumber').value.trim();if(!n){alert('Bitte zuerst eine Telefonnummer eingeben.');return;}location.href='tel:'+n.replace(/[^+\d]/g,'');});
$('smsButton').addEventListener('click',()=>{location.href='sms:';});
$('contactsButton').addEventListener('click',()=>{alert('Bitte öffne die Kontakte-App von iOS. Ein direkter Adressbuchzugriff ist in dieser PWA nicht verfügbar.');});
$('pcUrl').value=localStorage.getItem('neuros_pc_url')||'';$('apiUrl').value=apiBase();
$('saveApiUrl').addEventListener('click',()=>{const v=$('apiUrl').value.trim().replace(/\/$/,'');localStorage.setItem(API_KEY,v);setApiStatus(v?'Backend-Adresse lokal gespeichert.':'Backend-Adresse entfernt.');});
$('testApi').addEventListener('click',async()=>{const v=$('apiUrl').value.trim().replace(/\/$/,'');if(!v){setApiStatus('Bitte zuerst die Backend-Adresse eintragen.');return;}setApiStatus('Verbindung wird geprüft …');try{const r=await fetch(v+'/api/health');const d=await r.json();setApiStatus(r.ok?'Verbunden: '+(d.status||'OK'):'Server antwortet nicht korrekt.');}catch(e){setApiStatus('Nicht erreichbar. URL und Server prüfen.');}});
$('saveUrl').addEventListener('click',()=>{localStorage.setItem('neuros_pc_url',$('pcUrl').value.trim());$('status').textContent='● GESPEICHERT';});
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
