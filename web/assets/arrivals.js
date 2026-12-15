'use strict';
// Display policy shared with ArrivalDisplay.java; inputs are normalized, not live queries.
const ArrivalDisplay = {
  fresh(age, state, failed) {
    return !failed && state !== 'stale' && age >= 0 && age < 90000;
  },
  describe(a, fresh) {
    if (!fresh) return {label:'Dato non aggiornato', tone:'neutral', eta:'—', note:''};
    const labels = {arriving:['In arrivo','info'], cancelled:['Soppressa','danger'],
      no_info:['No info realtime','neutral'], estimate:['Attesa riportata','info'],
      on_time:['In orario','good'], early:['In anticipo','good'], delayed:['In ritardo','danger'],
      unknown:['Stato non riconosciuto','neutral']};
    let [label,tone] = labels[a.status] || labels.unknown;
    // Absolute HH:mm is a prediction; source tolerance for punctuality is unverified.
    if (['early','delayed'].includes(a.status)) {
      if (/^\d{1,2}:\d{2}$/.test(a.rawStatus || '')) { label='Orario previsto'; tone='info'; }
      else if (Number.isInteger(a.delayMinutes)) label += ` ${a.delayMinutes>0?'+':''}${a.delayMinutes} min`;
    }
    let eta='—', note='';
    if (!['cancelled','no_info','unknown'].includes(a.status)) {
      if (a.status==='arriving') eta='In arrivo';
      else if (Number.isInteger(a.waitMinutes) && a.waitMinutes>=0) {
        eta=(a.status==='estimate'?'~':'')+a.waitMinutes+' min'; note='Attesa al rilevamento';
      } else if(a.predictedTime) { eta=a.predictedTime; note='Previsto'; }
      if(a.predictedTime && note==='Attesa al rilevamento') note='Previsto '+a.predictedTime+' · al rilevamento';
    }
    return {label,tone,eta,note};
  },
  sortKey(a, fresh) {
    if (!fresh) return 0;
    if(a.status==='arriving') return -1;
    if(a.status==='cancelled') return 20000;
    if(Number.isInteger(a.waitMinutes)) return a.waitMinutes;
    return 10000;
  }
};
if(typeof module!=='undefined') module.exports=ArrivalDisplay;
