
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
if(bio){const gen=()=>{const s=Math.random().toString(36).slice(2,8).toUpperCase();bio.textContent='OC-VERIFY-'+s;};
document.getElementById('genCode').addEventListener('click',gen);gen();
document.getElementById('copyCode').addEventListener('click',async e=>{try{await navigator.clipboard.writeText(bio.textContent);e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy code',1600);}catch(_){}});}
// intake
const form=document.getElementById('intakeForm');
if(form){form.addEventListener('submit',async e=>{e.preventDefault();
const msg=document.getElementById('intakeMsg');msg.className='form-msg';msg.textContent='';
const data={name:fName.value.trim(),category:fCategory.value,tiktok:fTiktok.value.trim(),x:fX.value.trim(),instagram:fIg.value.trim(),wallet:fWallet.value.trim(),coin:fCoin.value.trim(),ticker:fTicker.value.trim().toUpperCase(),benefit:fBenefit.value.trim(),code:bio?bio.textContent:''};
const fail=t=>{msg.className='form-msg err';msg.textContent=t;};
if(!data.name||!data.coin||!data.ticker)return fail('Creator name, coin name and ticker are required.');
if(!data.tiktok&&!data.x&&!data.instagram)return fail('Add at least one social handle: TikTok, X or Instagram.');
if(!/^0x[a-fA-F0-9]{40}$/.test(data.wallet))return fail('Base wallet format looks invalid. Check address and retry.');
if(!document.getElementById('fAgree').checked)return fail('Confirm account ownership and disclosure terms first.');
try{const r=await fetch('https://onchaincreator-intake.houseartbase.workers.dev/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){msg.className='form-msg ok';msg.textContent='Application received. Keep bio code '+data.code+' visible during review. Intake reference: '+j.ref;form.reset();}
else fail(j.error||'Submission failed. Retry in a moment.');
}catch(_){fail('Network error during submission. Retry in a moment.');}});}
// contract checker
const check=document.getElementById('checkForm');
if(check){check.addEventListener('submit',e=>{e.preventDefault();
const v=document.getElementById('contractInput').value.trim(),msg=document.getElementById('checkMsg');
if(/^0x[a-fA-F0-9]{40}$/.test(v)){msg.className='form-msg ok';
msg.innerHTML='Address format valid. Review on <a href="https://basescan.org/address/'+v+'" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:900">BaseScan</a> and compare against verified profile links before trading.';}
else{msg.className='form-msg err';msg.textContent='Address format invalid. Base contracts use 0x plus 40 hex characters.';}});}
