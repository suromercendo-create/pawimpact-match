"""PawImpact Match: transparent synthetic donor-campaign simulation.
No live PetFinder requests, real transactions, identities, or donation outcomes.
Run: python train.py --output model-data.js --report validation.json
"""
import argparse, json, math
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, average_precision_score, brier_score_loss, log_loss
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

FEATURES = ['cause_match','log_gift','urgency','gap_fraction','evidence_quality','match_ratio','returning','cause_match_x_evidence']

def sigmoid(x):
    return 1/(1+np.exp(-x))

def generate(n, seed, shift=False):
    rng=np.random.default_rng(seed)
    # One independent simulated donation opportunity per row; no personal identifiers.
    # A shift in later sessions explicitly changes behavior; labels are stochastic.
    d=pd.DataFrame({
      'cause_match':rng.binomial(1,0.48 if not shift else 0.38,n),
      'gift_myr':rng.choice([5,10,15,20,30,50,75,100],n,p=[.1,.20,.12,.20,.12,.15,.06,.05]),
      'urgency':rng.uniform(0,1,n),
      'gap_fraction':rng.beta(2.1,2.6,n),
      'evidence_quality':rng.choice([.35,.65,1.],n,p=[.22,.43,.35]),
      'match_ratio':rng.choice([0.,.25,.5,1.],n,p=[.5,.15,.20,.15]),
      'returning':rng.binomial(1,.29,n),
      'species':rng.choice(['dog','cat','other'],n,p=[.42,.45,.13]),
      'shelter_group':rng.integers(0,40,n)+(40 if shift else 0),
    })
    d['log_gift']=np.log1p(d.gift_myr)/np.log(101)
    d['cause_match_x_evidence']=d.cause_match*d.evidence_quality
    # Synthetic latent mechanism, not estimated from real users. No species effect.
    z=(-3.1 + 1.05*d.cause_match - 1.45*d.log_gift + .72*d.urgency
       +.40*d.gap_fraction+1.00*d.evidence_quality+.85*d.match_ratio
       +.56*d.returning+.52*d.cause_match_x_evidence
       -.35*(d.gap_fraction>.9)+rng.normal(0,.25,n))
    if shift:
        z=z-.35-.28*d.match_ratio+.22*d.returning
    d['donated']=rng.binomial(1,sigmoid(z))
    d['potential_funding_myr']=d.gift_myr*(1+d.match_ratio)
    d['simulated_funding_myr']=d.donated*d.potential_funding_myr
    return d

def scores(y,p):
    p=np.clip(np.array(p),1e-6,1-1e-6)
    return {'roc_auc':round(float(roc_auc_score(y,p)),4),'average_precision':round(float(average_precision_score(y,p)),4),
            'brier':round(float(brier_score_loss(y,p)),4),'log_loss':round(float(log_loss(y,p)),4)}

def calibration(y,p):
    out=[]
    for lo,hi in zip(np.linspace(0,1,6)[:-1],np.linspace(0,1,6)[1:]):
        m=(p>=lo)&(p<(hi if hi<1 else 1.000001))
        if m.sum():
            out.append({'range':[round(float(lo),2),round(float(hi),2)],'count':int(m.sum()),
                        'mean_predicted':round(float(p[m].mean()),4),'observed':round(float(np.array(y)[m].mean()),4)})
    return out

def fit_and_evaluate():
    train=generate(16000,20261230)
    test=generate(5000,20261231)
    shift=generate(5000,20270101,True)
    # Independent generated test seeds; shifted test has unseen shelter groups.
    full=make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000,random_state=11))
    urgency=make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000,random_state=11))
    no_match=make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000,random_state=11))
    full.fit(train[FEATURES],train.donated)
    urgency.fit(train[['urgency']],train.donated)
    omit=[x for x in FEATURES if x!='match_ratio']
    no_match.fit(train[omit],train.donated)
    prior=float(train.donated.mean())
    results={}
    for name,d in [('iid_holdout',test),('shifted_holdout',shift)]:
        y=d.donated
        p=full.predict_proba(d[FEATURES])[:,1]
        results[name]={'n':len(d),'positive_rate':round(float(y.mean()),4),
            'constant_baseline':scores(y,np.full(len(d),prior)),
            'urgency_only':scores(y,urgency.predict_proba(d[['urgency']])[:,1]),
            'without_match':scores(y,no_match.predict_proba(d[omit])[:,1]),
            'full':scores(y,p), 'calibration':calibration(y,p),
            'groups':{g:{'n':int(m.sum()),'brier':round(float(brier_score_loss(y[m],p[m])),4),
                          'mean_predicted':round(float(p[m].mean()),4),'observed':round(float(y[m].mean()),4)}
                      for g in ['dog','cat','other'] if (m:=d.species.eq(g)).sum()}}
    scaler,lr=full.steps[0][1],full.steps[1][1]
    model={'features':FEATURES,'mean':scaler.mean_.tolist(),'scale':scaler.scale_.tolist(),
       'coef':lr.coef_[0].tolist(),'intercept':float(lr.intercept_[0]),'seed':20261230,
       'training_rows':len(train),'metrics':results,
       'data_provenance':'Entirely synthetic stochastic sessions; no real campaign or donation observations.',
       'version':'1.0.0'}
    sample=test.iloc[:16][FEATURES]
    model['parity_cases']=[{'x':row,'p':float(p)} for row,p in zip(sample.to_numpy().tolist(),full.predict_proba(sample)[:,1])]
    return model,train,test,shift

def scenarios():
    # These are editable assumptions, not actual revenue forecasts.
    rows=[]
    for name,rate,gift,match,fee in [('conservative',.02,10,.15,.03),('base',.05,15,.30,.03),('optimistic',.10,20,.50,.03)]:
        visitors=1000; conversion=visitors*rate; donor=conversion*gift
        sponsor=min(300, donor*match); gross=donor+sponsor
        # Demo infrastructure static free-tier assumption; no paid inference.
        payment_fee=gross*fee
        rows.append({'scenario':name,'visitors':visitors,'conversion_rate':rate,'gift_myr':gift,'sponsor_fraction':match,
                     'donor_myr':round(donor,2),'sponsor_myr':round(sponsor,2),'gross_myr':round(gross,2),
                     'payment_gateway_example_myr':round(payment_fee,2),'hosting_myr':0,'inference_myr':0,
                     'net_before_operations_myr':round(gross-payment_fee,2)})
    return rows

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',default='model-data.js');p.add_argument('--report',default='validation.json')
    args=p.parse_args();model,train,test,shift=fit_and_evaluate()
    model['scenarios']=scenarios()
    Path(args.output).parent.mkdir(parents=True,exist_ok=True)
    Path(args.output).write_text('window.PAW_MODEL = '+json.dumps(model,separators=(',',':'))+';\n')
    report={'model':model,'python_version':__import__('sys').version,'numpy':np.__version__,
      'pandas':pd.__version__,'sklearn':__import__('sklearn').__version__}
    Path(args.report).parent.mkdir(parents=True,exist_ok=True);Path(args.report).write_text(json.dumps(report,indent=2))
    print(json.dumps({'training_rows':model['training_rows'],'iid_holdout':model['metrics']['iid_holdout']['full'],
      'shifted_holdout':model['metrics']['shifted_holdout']['full'],'scenarios':model['scenarios']},indent=2))
