const PAY={Cash:1,Visa:1.04,Tabby:1.099,Card:1.04},PUR={24:1,22:.92,21:.875,18:.75};
const r2=n=>Math.round(n*100+1e-7)/100;
const caratRate=(usd,k,buy)=>r2(usd*13.7628/116.64*(buy&&k==22?.916:PUR[k]));
// card/Tabby charge is kept inside the making charge, so bill lines add up to the total
function bill(s,ct,pay){if(pay!='Visa')return{making:s.making,tax:s.tax,total:s.total};const making=r2(s.total/1.05-s.gold-ct);return{making,tax:r2(s.total-s.gold-ct-making),total:s.total}}
function sale(w,rate,mg,pcs,mp,pay,ct=0){const gold=r2(w*rate),making=r2(w*mg+pcs*mp),tax=r2((gold+making+ct)*.05),cash=r2(gold+making+ct+tax),total=r2(cash*PAY[pay]);return{gold,making,tax,cash,fee:r2(total-cash),total,visa:r2(cash*1.04),tabby:r2(cash*1.099)}}
function budget(b,rate,mg,pcs,mp,pay,ct=0){let m=Math.floor((b/PAY[pay]/1.05-pcs*mp-ct)/(rate+mg)*1000+1e-6);if(!(m>0))return null;while(m>0&&sale(m/1000,rate,mg,pcs,mp,pay,ct).total>b+1e-9)m--;while(m&&sale((m+1)/1000,rate,mg,pcs,mp,pay,ct).total<=b+1e-9)m++;return m?{w:m/1000,...sale(m/1000,rate,mg,pcs,mp,pay,ct)}:null}
const offerMaking=(offer,w,rate,pcs,mp,pay,ct=0)=>(offer/PAY[pay]/1.05-w*rate-pcs*mp-ct)/w;
// shop rule: up to 5 g per piece quote AED 150 (last 75); above 5 g quote AED 35/g (last 20/g)
const quote=(w,q)=>w/q<=5?[0,150]:[35,0],last=(w,q)=>w/q<=5?75*q:20*w;
function autoBudget(b,rate,q,pay){const s=budget(b,rate,35,q,0,pay);if(s&&s.w/q>5)return s;const f=budget(b,rate,0,q,150,pay);return !f?null:f.w/q<=5?f:{w:5*q,...sale(5*q,rate,0,q,150,pay)}}
if(typeof module!=='undefined')module.exports={autoBudget,quote,last,bill,caratRate,sale,budget,offerMaking};
