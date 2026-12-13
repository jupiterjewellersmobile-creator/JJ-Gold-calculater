const PAY={Cash:1,Visa:1.04,Tabby:1.099},PUR={24:1,22:.92,21:.875,18:.75};
const r2=n=>Math.round(n*100+1e-7)/100;
const caratRate=(usd,k)=>r2(usd*13.7628/116.64*PUR[k]);
function sale(w,rate,mg,pcs,mp,pay,ct=0){const gold=r2(w*rate),making=r2(w*mg+pcs*mp),tax=r2((gold+making+ct)*.05),cash=r2(gold+making+ct+tax),total=r2(cash*PAY[pay]);return{gold,making,tax,cash,fee:r2(total-cash),total,visa:r2(cash*1.04),tabby:r2(cash*1.099)}}
function budget(b,rate,mg,pcs,mp,pay,ct=0){let m=Math.floor((b/PAY[pay]/1.05-pcs*mp-ct)/(rate+mg)*1000+1e-6);if(!(m>0))return null;while(m>0&&sale(m/1000,rate,mg,pcs,mp,pay,ct).total>b+1e-9)m--;while(m&&sale((m+1)/1000,rate,mg,pcs,mp,pay,ct).total<=b+1e-9)m++;return m?{w:m/1000,...sale(m/1000,rate,mg,pcs,mp,pay,ct)}:null}
const offerMaking=(offer,w,rate,pcs,mp,pay,ct=0)=>(offer/PAY[pay]/1.05-w*rate-pcs*mp-ct)/w;
if(typeof module!=='undefined')module.exports={caratRate,sale,budget,offerMaking};
