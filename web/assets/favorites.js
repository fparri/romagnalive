/* Local portable favorites schema v1; no network or implicit replacement. */
(function(root){
  const basins=['rimini','ravenna','forli-cesena'];
  const stations=['Rimini Station','Kennedy','Pascoli','Lagomaggio','Toscanini','Bellariva','Marebello','Rivazzurra','Fiabilandia','Miramare Station','Miramare Airport','Marano',"D'Annunzio Nord",'Alba','Dante','Porto','Ceccarini Riccione Station'];
  const MAX=1048576, LIMIT=500;
  function id(v){if(typeof v!=='string'||! /^[A-Za-z0-9_.-]{1,100}$/.test(v)||v==='.'||v==='..')throw Error('Identificativo non valido');return v;}
  function text(v,n,required=false){if(v==null&&!required)return '';if(typeof v!=='string'||v.length>n||(required&&!v.trim())||/[\x00-\x1f\x7f]/.test(v))throw Error('Testo non valido');return v;}
  function clean(s){
    if(!s||typeof s!=='object'||Array.isArray(s)||!basins.includes(s.basin))throw Error('Preferito non valido');
    const o={basin:s.basin,name:text(s.name,250,true)};
    if(s.station!=null){if(s.basin!=='rimini'||!stations.includes(s.station))throw Error('Stazione non valida');o.station=s.station;}
    else{ o.stopId=id(s.stopId);o.targetId=s.targetId==null?null:id(s.targetId);if(!Array.isArray(s.routes)||s.routes.length>250)throw Error('Linee non valide');o.routes=s.routes.map(id);const point=Number.isFinite(s.lat)&&Number.isFinite(s.lon)&&Math.abs(s.lat)<=90&&Math.abs(s.lon)<=180&&(s.lat!==0||s.lon!==0);o.lat=point?s.lat:null;o.lon=point?s.lon:null; }
    for(const [k,n] of [['alias',80],['favoriteLine',100],['favoriteDestination',250]]){const v=text(s[k],n);if(v)o[k]=v;}
    return o;
  }
  function key(s){return s.basin+':'+(s.station!=null?'metro:'+s.station:'stop:'+s.stopId)+':'+String(s.favoriteLine||'').trim().toLowerCase()+':'+String(s.favoriteDestination||'').trim().toLowerCase();}
  function parse(raw){if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX)throw Error('File troppo grande');const d=JSON.parse(raw);if(!d||d.format!=='romagna-live-favorites'||d.schemaVersion!==1||!Array.isArray(d.favorites)||d.favorites.length>LIMIT)throw Error('Formato non supportato');return d.favorites.map(clean);}
  function encode(favorites){if(favorites.length>LIMIT)throw Error('Troppi preferiti');const raw=JSON.stringify({format:'romagna-live-favorites',schemaVersion:1,favorites:favorites.map(clean)},null,2);if(new TextEncoder().encode(raw).length>MAX)throw Error('File troppo grande');return raw;}
  function merge(current,incoming){const out=current.slice(),seen=new Set(current.map(key));for(const s of incoming){if(!seen.has(key(s))){out.push(s);seen.add(key(s));}}if(out.length>LIMIT)throw Error('Troppi preferiti');return out;}
  function persist(storage, storageKey, next){
    if(next.length>LIMIT)throw Error('Troppi preferiti');
    storage.setItem(storageKey,JSON.stringify(next));
    return next;
  }
  const api={parse,encode,merge,key,persist,MAX};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FavoriteBackup=api;
})(globalThis);
