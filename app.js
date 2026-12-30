'use strict';
const C=window.PawCore,M=window.PAW_MODEL,$=id=>document.getElementById(id),fmt=n=>'RM '+(n/100).toFixed(2);
const storeKey='pawimpact-v1-demo';
let state=C.fresh(),pending=null;
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(C.validateState(saved))state=saved}catch(_){}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(state))}catch(_){}}
function profile(){return {cause:$('cause').value,amount:Number($('amount').value),returning:$('returning').checked}}
function amountButtons(){document.querySelectorAll('[data-gift]').forEach(b=>b.classList.toggle('chosen',Number(b.dataset.gift)===Number($('amount').value)))}
function render(){let ranking;try{ranking=C.rank(M,profile(),state)}catch(e){$('cards').innerHTML='<div class="panel notice">Choose a gift between RM 5 and RM 100.</div>';$('result-count').textContent='Invalid gift';return}
 $('result-count').textContent=ranking.length+' available campaign'+(ranking.length===1?'':'s');
 $('cards').replaceChildren();
 ranking.forEach((r,i)=>{const c=r.campaign,q=r.q,el=document.createElement('article');el.className='card';
 const raised=state.raisedCents[c.id],pct=Math.min(100,100*raised/C.cents(c.goal));
 el.innerHTML='<div class="card-art '+c.color+'"><span aria-hidden="true">'+c.icon+'</span><span class="rank-chip">'+(i===0?'Recommended':'Match '+(i+1))+'</span><span class="match-chip">'+(q.partner>0?'Sponsor match available':'No match available')+'</span></div><div class="card-body"><span class="cause">'+c.cause+'</span><h3>'+c.name+'</h3><span class="shelter">'+c.shelter+' · fictional</span><p>'+c.story+'</p><div class="progress" role="progressbar" aria-label="Demo funding progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(pct)+'"><i style="width:'+pct.toFixed(1)+'%"></i></div><div class="money-line"><span>'+fmt(raised)+' funded</span><span>Goal RM '+c.goal+'</span></div><div class="matched"><div><small>Gift '+fmt(q.donor)+' + sponsor '+fmt(q.partner)+'</small><b>'+fmt(q.total)+'</b><small>combined demo allocation</small></div></div><details class="why"><summary>Why this match?</summary><p>Simulation score: '+(r.p*100).toFixed(1)+'% modeled donation likelihood. '+(r.features[0]?'Matches your selected cause. ':'Different cause preference. ')+'Funding gap '+Math.round(r.features[3]*100)+'%; evidence quality '+(r.features[4]===1?'high':r.features[4]>.5?'medium':'limited')+'; capped sponsor amount '+fmt(q.partner)+'. Ranking balances modeled funding with unmet need.</p></details><button class="button primary" type="button">Simulate gift</button></div>';
 el.querySelector('button').addEventListener('click',()=>openConfirm(c.id));$('cards').append(el)});
 if(!ranking.length)$('cards').innerHTML='<div class="panel">All demo needs are funded. Reset the demo to test a new journey.</div>';
 amountButtons();
}
function updateLedger(){
 const sum=state.receipts.reduce((a,r)=>({donor:a.donor+r.donorCents,match:a.match+r.sponsorCents}),{donor:0,match:0});
 $('hero-pool').textContent=fmt(state.sponsorCents);$('stat-donor').textContent=fmt(sum.donor);$('stat-match').textContent=fmt(sum.match);$('stat-total').textContent=fmt(sum.donor+sum.match);$('stat-receipts').textContent=state.receipts.length;
 $('ledger-body').replaceChildren();
 if(!state.receipts.length){const tr=document.createElement('tr');tr.innerHTML='<td colspan="5">No demo gifts yet.</td>';$('ledger-body').append(tr)}
 state.receipts.forEach(r=>{const tr=document.createElement('tr');[r.campaign,fmt(r.donorCents),fmt(r.sponsorCents),fmt(r.totalCents),'Simulated'].forEach(a=>{let td=document.createElement('td');td.textContent=a;tr.append(td)});$('ledger-body').append(tr)});
 $('duplicate').disabled=!state.receipts.length;
}
function openConfirm(id){const c=C.CAMPAIGNS.find(c=>c.id===id);let q;try{q=C.quote(c,profile().amount,state)}catch(e){$('ledger-status').textContent=e.message;return}
 pending={id,amount:profile().amount,nonce:crypto.randomUUID?.()??('demo-'+Date.now()+'-'+Math.random().toString(16).slice(2))};
 $('confirm-info').innerHTML='<h3>'+c.name+'</h3><div class="coef"><span>Your gift</span><strong>'+fmt(q.donor)+'</strong></div><div class="coef"><span>Sponsor match</span><strong>'+fmt(q.partner)+'</strong></div><div class="coef"><span>Combined allocation</span><strong>'+fmt(q.total)+'</strong></div>';
 $('confirm-error').textContent='';$('confirm').showModal();
}
$('confirm-gift').onclick=()=>{if(!pending)return;const result=C.checkout(state,pending.id,pending.amount,pending.nonce);if(!result.ok){$('confirm-error').textContent=result.error;return}state=result.state;pending=null;persist();$('confirm').close();$('ledger-status').textContent='Simulated gift recorded. '+fmt(result.receipt.totalCents)+' allocated in the demo; no real money moved.';render();updateLedger();};
$('confirm').addEventListener('close',()=>{pending=null});
$('preferences').onsubmit=e=>{e.preventDefault();render()};
['cause','returning','amount'].forEach(id=>$(id).addEventListener('change',render));
document.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{$('amount').value=b.dataset.gift;render()});
$('duplicate').onclick=()=>{const last=state.receipts[0];if(!last)return;const result=C.checkout(state,last.campaignId,C.cash(last.donorCents),last.receiptId,Date.now()+2000);$('ledger-status').textContent=result.ok?'Unexpected failure: duplicate accepted':result.error;};
$('reset').onclick=()=>{if(!confirm('Reset this device’s simulated ledger and sponsor pool?'))return;state=C.fresh();persist();render();updateLedger();$('ledger-status').textContent='Demo reset.'};
$('export').onclick=()=>{const lines=[['receipt_id','campaign','donor_myr','sponsor_myr','total_myr','status','timestamp'],...state.receipts.map(r=>[r.receiptId,r.campaign,C.cash(r.donorCents),C.cash(r.sponsorCents),C.cash(r.totalCents),r.status,r.timestamp])];const csv=lines.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=u;a.download='pawimpact-simulated-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
function evidence(){const m=M.metrics.iid_holdout,sh=M.metrics.shifted_holdout;$('metrics').innerHTML=[['ROC-AUC',m.full.roc_auc],['Brier score',m.full.brier],['Shifted AUC',sh.full.roc_auc],['Holdout rows',m.n.toLocaleString()]].map(([k,v])=>'<div class="metric"><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('bars').innerHTML=[['Constant',m.constant_baseline.roc_auc],['Urgency only',m.urgency_only.roc_auc],['No match',m.without_match.roc_auc],['Full model',m.full.roc_auc]].map(([k,v])=>'<div class="barline"><span>'+k+'</span><div class="bar"><i style="width:'+(v*100)+'%"></i></div><b>'+v.toFixed(3)+'</b></div>').join('');
 const names={'cause_match':'Cause matches preference','log_gift':'Gift size (log)','urgency':'Urgency signal','gap_fraction':'Unmet funding fraction','evidence_quality':'Evidence quality','match_ratio':'Sponsor match ratio','returning':'Previous support','cause_match_x_evidence':'Cause × evidence'};
 $('coefficients').innerHTML=M.features.map((f,i)=>'<div class="coef"><span>'+names[f]+'</span><strong>'+(M.coef[i]>=0?'+':'')+M.coef[i].toFixed(3)+'</strong></div>').join('');
}
function econ(){const x=C.economics($('conversion').value,$('avg').value,$('matchpct').value,$('hosting').value);$('conversion-v').textContent=$('conversion').value+'%';$('avg-v').textContent='RM '+$('avg').value;$('matchpct-v').textContent=$('matchpct').value+'%';$('hosting-v').textContent=$('hosting').value;
 $('econ').innerHTML='<small>Estimated monthly net before operations</small><strong>'+fmt(x.net)+'</strong>'+[['Donor gifts',x.donor],['Sponsor match',x.sponsor],['Combined funding',x.gross],['Example payment fees',x.processing],['Estimated hosting',x.hosting],['Paid inference',0]].map(([k,v])=>'<div class="coef"><span>'+k+'</span><strong>'+fmt(v)+'</strong></div>').join('')+'<small>'+x.converted.toFixed(0)+' simulated conversions from 1,000 visitors. No sponsor funding has been secured.</small>'}
['conversion','avg','matchpct','hosting'].forEach(id=>$(id).addEventListener('input',econ));
render();updateLedger();evidence();econ();
