
const burger=document.getElementById('burger'),panel=document.getElementById('panel');
if(burger&&panel){burger.addEventListener('click',()=>{const open=panel.classList.toggle('open');burger.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);});}
const fmt=n=>"$"+Math.round(n).toLocaleString("en-US");
const vol=document.getElementById("volRange"),volOut=document.getElementById("volOut");
if(vol){const paint=()=>{const v=+vol.value;volOut.textContent=fmt(v);vol.style.setProperty("--fill",((v-1000)/(250000-1000)*100)+"%");document.querySelectorAll("[data-amt]").forEach(el=>{el.textContent=fmt(v*parseFloat(el.dataset.amt))});};vol.addEventListener("input",paint);paint();}
const stake=document.getElementById("stakeRange");
if(stake){const amt=document.getElementById("stakeAmt"),out=document.getElementById("stakeOut"),w=document.getElementById("stakeWeight");
const paint=()=>{const v=+stake.value;amt.textContent=v.toLocaleString("en-US");out.textContent=v.toLocaleString("en-US")+" tokens";w.textContent=(v/10000).toFixed(2)+"×";stake.style.setProperty("--fill",((v-1000)/(100000-1000)*100)+"%");};stake.addEventListener("input",paint);paint();}
// directory filter + search
const grid=document.getElementById('dirGrid');
if(grid){const cards=[...grid.children];let filter='all';
const apply=()=>{const q=(document.getElementById('dirSearch').value||'').toLowerCase();
cards.forEach(c=>{const okF=filter==='all'||c.dataset.cat===filter;const okQ=!q||c.dataset.search.includes(q);c.style.display=(okF&&okQ)?'':'none';});};
document.getElementById('dirSearch').addEventListener('input',apply);
document.querySelectorAll('#dirFilters .filter-btn').forEach(b=>b.addEventListener('click',()=>{
document.querySelectorAll('#dirFilters .filter-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;apply();}));}
// bio code
const bio=document.getElementById('bioCode');
let issuedCode='';
if(bio){const genBtn=document.getElementById('genCode');
genBtn.addEventListener('click',async()=>{const payload={tiktok:fTiktok.value.trim(),x:fX.value.trim(),instagram:fIg.value.trim(),wallet:fWallet.value.trim()};
if(!payload.tiktok&&!payload.x&&!payload.instagram){bio.textContent='Add at least one social handle first.';return;}
if(!/^0x[a-fA-F0-9]{40}$/.test(payload.wallet)){bio.textContent='Add a valid Base wallet first.';return;}
genBtn.disabled=true;bio.textContent='Requesting code from server...';
try{const r=await fetch('https://onchaincreator-intake.houseartbase.workers.dev/code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok&&j.code){issuedCode=j.code;bio.textContent=j.code;}
else{bio.textContent=j.error||'Code request failed. Retry in a moment.';}
}catch(_){bio.textContent='Network error during code request. Retry in a moment.';}
genBtn.disabled=false;});
document.getElementById('copyCode').addEventListener('click',async e=>{if(!issuedCode)return;try{await navigator.clipboard.writeText(issuedCode);e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy code',1600);}catch(_){}});}
// intake
const form=document.getElementById('intakeForm');
if(form){form.addEventListener('submit',async e=>{e.preventDefault();
const msg=document.getElementById('intakeMsg');msg.className='form-msg';msg.textContent='';
const data={name:fName.value.trim(),category:fCategory.value,tiktok:fTiktok.value.trim(),x:fX.value.trim(),instagram:fIg.value.trim(),wallet:fWallet.value.trim(),coin:fCoin.value.trim(),ticker:fTicker.value.trim().toUpperCase(),benefit:fBenefit.value.trim(),email:fEmail.value.trim(),code:issuedCode};
const fail=t=>{msg.className='form-msg err';msg.textContent=t;};
if(!data.name||!data.coin||!data.ticker)return fail('Creator name, coin name and ticker are required.');
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email))return fail('Contact email format looks invalid.');
if(!data.code)return fail('Generate a server-issued bio code first, place code in bio, then submit.');
if(!data.tiktok&&!data.x&&!data.instagram)return fail('Add at least one social handle: TikTok, X or Instagram.');
if(!/^0x[a-fA-F0-9]{40}$/.test(data.wallet))return fail('Base wallet format looks invalid. Check address and retry.');
if(!document.getElementById('fAgree').checked)return fail('Confirm account ownership and disclosure terms first.');
const btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Submitting...';
try{const r=await fetch('https://onchaincreator-intake.houseartbase.workers.dev/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){msg.className='form-msg ok';msg.textContent='Application received. Keep bio code '+data.code+' visible during review. Review updates go to '+data.email+'. Intake reference: '+j.ref;
try{await fetch('https://formsubmit.co/ajax/appurbanova@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({_subject:'OnchainCreator intake '+j.ref,ref:j.ref,name:data.name,email:data.email,category:data.category,tiktok:data.tiktok,x:data.x,instagram:data.instagram,wallet:data.wallet,coin:data.coin,ticker:data.ticker,benefit:data.benefit,code:data.code})});}catch(_){}
form.reset();issuedCode='';if(bio)bio.textContent='Fill handles + wallet, then generate code';}
else fail(j.error||'Submission failed. Retry in a moment.');
}catch(_){fail('Network error during submission. Retry in a moment.');}
btn.disabled=false;btn.textContent='Submit application';});}
// contract checker
const check=document.getElementById('checkForm');
if(check){check.addEventListener('submit',e=>{e.preventDefault();
const v=document.getElementById('contractInput').value.trim(),msg=document.getElementById('checkMsg');
if(/^0x[a-fA-F0-9]{40}$/.test(v)){msg.className='form-msg ok';
msg.innerHTML='Address format valid. Review on <a href="https://basescan.org/address/'+v+'" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:900">BaseScan</a> and compare against verified profile links before trading.';}
else{msg.className='form-msg err';msg.textContent='Address format invalid. Base contracts use 0x plus 40 hex characters.';}});}
