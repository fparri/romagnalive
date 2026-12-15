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
  minutes(value) {
    const m=/^(\d{1,2}):([0-5]\d)$/.exec(value||'');
    return m && +m[1]<=47 ? +m[1]*60 + +m[2] : null;
  },
  sortKey(a, fresh, clock) {
    if(a.status==='cancelled') return 20000;
    if(fresh && a.status==='arriving') return -10000;
    const usable=fresh && !['no_info','unknown'].includes(a.status);
    if(usable && Number.isInteger(a.waitMinutes) && a.waitMinutes>=0) return a.waitMinutes;
    const t=this.minutes(usable && a.predictedTime ? a.predictedTime : a.scheduledTime);
    const now=this.minutes(clock);
    if(t===null) return 10000;
    if(now===null) return t;
    if(t>=1440) return t-now;
    // Near-midnight rollover; HH:mm lacks a service-day date. Keep the nearest day.
    return ((t-now+2160)%1440)-720;
  },
  matchesFavorite(a,line='',destination='') {
    const norm=s=>String(s??'').trim().normalize('NFC').toLowerCase();
    return (!norm(line)||norm(a.line)===norm(line))&&(!norm(destination)||norm(a.destination)===norm(destination));
  },
  lineLabel(line) { return /^metromare$/i.test(line||'')?'M':String(line||''); }
};
if(typeof module!=='undefined') module.exports=ArrivalDisplay;
