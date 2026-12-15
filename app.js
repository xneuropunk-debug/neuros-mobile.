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
function reply(t){const s=t.toLowerCase();if(s.includes('kamera'))return'Öffne im Home-Bildschirm die Kamera-Kachel. Die Aufnahme wird über iOS/Safari gestartet.';if(s.includes('foto'))return'Über die Fotos-Kachel kannst du Bilder und Videos auswählen.';if(s.includes('anruf')||s.includes('telefon'))return'Öffne Telefon und gib eine Nummer ein. iOS übernimmt den Anruf.';return'Ich habe dich verstanden und deine Eingabe lokal empfangen. Die echte KI-Anbindung wird in einem späteren Schritt über einen geschützten Server ergänzt.';}
function sendPrompt(value){const v=value.trim();if(!v)return;showView('assistant');addMessage(v,'user');setTimeout(()=>addMessage(reply(v)),180);}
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
$('pcUrl').value=localStorage.getItem('neuros_pc_url')||'';$('saveUrl').addEventListener('click',()=>{localStorage.setItem('neuros_pc_url',$('pcUrl').value.trim());$('status').textContent='● GESPEICHERT';});
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
