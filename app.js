/* Changing Cities: comportamento condiviso da tutte le lingue.
   I testi stanno nelle pagine HTML; qui ci sono solo icone, filtri, test e modulo.
   Le frasi che lo script deve scrivere arrivano dal blocco <script id="t"> di ogni pagina. */
{
const T=JSON.parse(document.getElementById('t').textContent);
const I={
bambini:'<path d="M24 5l12 14-12 16-12-16z"/><path d="M24 5v30M12 19h24M24 35c-3 3 3 5 0 8"/>',
anziani:'<circle cx="20" cy="8" r="4"/><path d="M20 12v16l-6 14M20 28l6 14M20 17l10 6M30 23v19"/>',
donne:'<path d="M16 44V12c0-4 4-7 9-7h7M32 5l6 8H26z"/><path d="M30 18l-3 5M36 18l3 5M33 19v5"/>',
disabilita:'<circle cx="20" cy="7" r="3.5"/><path d="M20 12v12h10l5 11"/><path d="M15 21a11 11 0 1 0 14 14"/>',
mobilita:'<circle cx="11" cy="33" r="8"/><circle cx="37" cy="33" r="8"/><path d="M11 33l8-14h13l5 14M19 19l7 14H11M29 13h5"/>',
sicurezza:'<circle cx="24" cy="24" r="17"/><path d="M17 19h5l-4 5c4 0 4 6 0 6h-2M28 19c3 0 4 2 4 5s-1 6-4 6-4-3-4-6 1-5 4-5z"/>',
spazio:'<path d="M6 32h36M10 32v8M38 32v8M8 26h32"/><path d="M24 20V6M16 12c0-6 16-6 16 0z"/>',
clima:'<path d="M24 5C16 17 12 23 12 30a12 12 0 0 0 24 0C36 23 32 17 24 5z"/><path d="M24 40V24M24 30l-5-4M24 26l5-4"/>',
partecipazione:'<path d="M5 9h24v15H15l-6 6v-6H5z"/><path d="M33 17h10v16h-4v5l-5-5H21v-5"/>'
};
for(const el of document.querySelectorAll('[data-ic]'))el.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><g class="ico">${I[el.dataset.ic]||''}</g></svg>`;

/* lingua: chiude il menu cliccando fuori */
const lang=document.querySelector('.lang');
document.addEventListener('click',e=>{if(lang&&lang.open&&!lang.contains(e.target))lang.open=false});

/* filtri sulle buone pratiche */
const chips=document.getElementById('chips'),cards=[...document.querySelectorAll('.card')],count=document.getElementById('count'),qi=document.getElementById('q'),empty=document.getElementById('empty');
let cat='tutti';
function render(){
  const s=qi.value.trim().toLowerCase();let n=0;
  cards.forEach((c,i)=>{const ok=(cat==='tutti'||c.dataset.tags.split(' ').includes(cat))&&(!s||c.textContent.toLowerCase().includes(s));c.hidden=!ok;if(ok){c.querySelector('.top').className='top c'+(n%3);n++}});
  count.textContent=n===1?T.one:T.many.replace('{n}',n);
  empty.hidden=n>0;
  for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.k===cat);
}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b){cat=b.dataset.k;render()}});
qi.addEventListener('input',render);
document.getElementById('whoList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.k;render();document.getElementById('pratiche').scrollIntoView()});
render();

/* test del bambino */
const qs=document.getElementById('qs'),rows=qs.querySelectorAll('.qrow'),A=Array(rows.length).fill(null);
qs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;A[i]=+b.dataset.v;
  b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.v===A[i]));
  const s=A.filter(x=>x===1).length,done=A.filter(x=>x!==null).length,tot=A.length;
  document.getElementById('sc').innerHTML=s+'<small> / '+tot+'</small>';
  document.getElementById('mt').style.width=(s/tot*100)+'%';
  if(done){const v=T.verdicts.filter(x=>s>=x[0]).pop();document.getElementById('vt').textContent=v[1];document.getElementById('vd').textContent=v[2]}
});

/* passi: niente script */

/* modulo di segnalazione: invia con Web3Forms a info@changingcities.eu */
const form=document.getElementById('f'),fm=document.getElementById('fm'),btn=form.querySelector('button');
form.addEventListener('submit',async e=>{e.preventDefault();
  const c=document.getElementById('fc').value,p=document.getElementById('fp').value,m=document.getElementById('fe').value;
  if(document.getElementById('bot').checked)return;
  btn.disabled=true;fm.textContent=T.sending;
  try{
    const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({access_key:'dc79bfb0-dce2-4496-8ae9-6b9a58828468',subject:T.mailSubject+': '+c,from_name:'Changing Cities',email:m,replyto:m,
        [T.mailCity]:c,message:p,lingua:document.documentElement.lang})});
    const j=await r.json();
    if(!r.ok||!j.success)throw new Error(j.message||r.status);
    fm.textContent=T.sent;form.reset();
  }catch(err){fm.textContent=T.failed}
  finally{btn.disabled=false}
});
}
