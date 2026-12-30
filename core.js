(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PawCore=api})(typeof window!=='undefined'?window:globalThis,()=>{
'use strict';
const CAMPAIGNS=[
 {id:'c1',name:'Miso’s recovery',shelter:'Demo Willow Rescue',species:'cat',cause:'Medical care',story:'A post-treatment recovery fund for medication and checkups.',goal:650,raised:260,urgency:.9,evidence:1,match:1,icon:'🐈',color:'rose'},
 {id:'c2',name:'The midnight meal club',shelter:'Demo City Paws',species:'dog',cause:'Food',story:'A community pantry fund for rescued dogs needing regular meals.',goal:450,raised:320,urgency:.55,evidence:1,match:.5,icon:'🐕',color:'gold'},
 {id:'c3',name:'Luna’s foster bridge',shelter:'Demo North Haven',species:'dog',cause:'Foster support',story:'A temporary foster fund for safe recovery and routine care.',goal:520,raised:150,urgency:.75,evidence:.65,match:1,icon:'🐶',color:'mint'},
 {id:'c4',name:'Tiny paws, big starts',shelter:'Demo Willow Rescue',species:'cat',cause:'Food',story:'Support a kitten feeding and nutrition budget.',goal:300,raised:90,urgency:.6,evidence:1,match:.25,icon:'🐱',color:'lavender'},
 {id:'c5',name:'A ride to care',shelter:'Demo Island Helpers',species:'other',cause:'Transport',story:'Digital funding for safe transport to veterinary appointments.',goal:240,raised:60,urgency:.7,evidence:.65,match:.5,icon:'🐾',color:'sky'},
 {id:'c6',name:'Buddy’s checkup',shelter:'Demo City Paws',species:'dog',cause:'Medical care',story:'A fund for examination, tests, and preventative care.',goal:380,raised:80,urgency:.8,evidence:.65,match:.25,icon:'🐕',color:'mint'},
 {id:'c7',name:'Shared safe homes',shelter:'Demo North Haven',species:'cat',cause:'Foster support',story:'A pooled fund supporting vetted temporary foster homes.',goal:720,raised:40,urgency:.4,evidence:.35,match:0,icon:'🐈',color:'lavender'},
 {id:'c8',name:'Small animal clinic fund',shelter:'Demo Island Helpers',species:'other',cause:'Medical care',story:'An illustrated campaign for small rescued animals’ checkups.',goal:300,raised:130,urgency:.65,evidence:1,match:.5,icon:'🐇',color:'sky'}
];
const cents=x=>Math.round((Number(x)+Number.EPSILON)*100);
const cash=x=>x/100;
function fresh(){return {sponsorCents:30000,receipts:[],processed:[],raisedCents:Object.fromEntries(CAMPAIGNS.map(c=>[c.id,cents(c.raised)])),lastAt:0};}
function validateState(s){return s&&Number.isInteger(s.sponsorCents)&&s.sponsorCents>=0&&s.sponsorCents<=30000&&Array.isArray(s.receipts)&&Array.isArray(s.processed)&&s.raisedCents&&CAMPAIGNS.every(c=>Number.isInteger(s.raisedCents[c.id])&&s.raisedCents[c.id]>=cents(c.raised)&&s.raisedCents[c.id]<=cents(c.goal))&&Number.isFinite(s.lastAt)}
function prob(model,x){if(!Array.isArray(x)||x.length!==model.coef.length||x.some(v=>!Number.isFinite(v)))throw new Error('Invalid feature vector');let z=model.intercept;for(let i=0;i<x.length;i++)z+=((x[i]-model.mean[i])/model.scale[i])*model.coef[i];return 1/(1+Math.exp(-z));}
function quote(c,requested,s){
 const r=cents(requested);if(!Number.isFinite(r)||r<500||r>10000)throw new Error('Choose a gift from MYR 5 to MYR 100.');
 const gap=Math.max(0,cents(c.goal)-s.raisedCents[c.id]);
 const donor=Math.min(r,gap);
 const partner=Math.min(Math.round(donor*c.match),s.sponsorCents,Math.max(0,gap-donor),2000);
 return {donor,partner,total:donor+partner,gap};
}
function rank(model,profile,s){
 const selected=profile.cause||'Any cause';const amount=Number(profile.amount);
 return CAMPAIGNS.map(c=>{
   const q=quote(c,amount,s);const gapFraction=q.gap/cents(c.goal);
   const causeMatch=selected==='Any cause'||selected===c.cause?1:0;
   const x=[causeMatch,Math.log1p(cash(q.donor))/Math.log(101),c.urgency,gapFraction,c.evidence,q.donor?q.partner/q.donor:0,profile.returning?1:0,causeMatch*c.evidence];
   const p=prob(model,x);
   // Modest unmet-need multiplier; user preference remains primary and amount is never raised.
   const score=p*cash(q.total)*(1+.20*gapFraction);
   return {campaign:c,q,p,score,features:x}
 }).filter(a=>a.q.gap>=500).sort((a,b)=>b.score-a.score||a.campaign.id.localeCompare(b.campaign.id));
}
function checkout(s,id,amount,nonce,now=Date.now()){
 if(!validateState(s))return {ok:false,error:'Local demo state invalid. Reset the demo.'};
 const c=CAMPAIGNS.find(c=>c.id===id);if(!c)return {ok:false,error:'Campaign not found.'};
 if(typeof nonce!=='string'||nonce.length<8||nonce.length>100)return {ok:false,error:'Invalid receipt token.'};
 if(s.processed.includes(nonce))return {ok:false,error:'Duplicate receipt blocked: no second donation or sponsor credit.'};
 if(s.lastAt&&now-s.lastAt<1200)return {ok:false,error:'Please wait before another simulated gift.'};
 if(s.receipts.length>=25)return {ok:false,error:'Demo session limit reached. Reset to continue.'};
 let q;try{q=quote(c,amount,s)}catch(e){return {ok:false,error:e.message}}
 if(q.donor<500)return {ok:false,error:'Campaign goal is reached or remaining need is below MYR 5.'};
 const receipt={receiptId:nonce,campaignId:id,campaign:c.name,donorCents:q.donor,sponsorCents:q.partner,totalCents:q.total,timestamp:new Date(now).toISOString(),status:'SIMULATED ONLY'};
 const next={...s,raisedCents:{...s.raisedCents,[id]:s.raisedCents[id]+q.total},sponsorCents:s.sponsorCents-q.partner,receipts:[receipt,...s.receipts],processed:[...s.processed,nonce],lastAt:now};
 return {ok:true,state:next,receipt};
}
function economics(conversion,gift,sponsorPercent,host=0,fee=3){
 const visitors=1000,rate=Math.min(100,Math.max(0,Number(conversion)))/100,amount=Math.min(100,Math.max(0,Number(gift))),m=Math.min(100,Math.max(0,Number(sponsorPercent)))/100;
 const donor=cents(visitors*rate*amount),sponsor=Math.min(30000,Math.round(donor*m)),gross=donor+sponsor,processing=Math.round(gross*Math.min(20,Math.max(0,fee))/100),hosting=cents(Math.max(0,host));
 return {visitors,converted:visitors*rate,donor,sponsor,gross,processing,hosting,net:gross-processing-hosting};
}
return {CAMPAIGNS,cents,cash,fresh,validateState,prob,quote,rank,checkout,economics};
});
