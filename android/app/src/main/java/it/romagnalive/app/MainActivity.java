package it.romagnalive.app;
import android.Manifest;import android.app.*;import android.os.*;import android.content.*;import android.content.pm.PackageManager;import android.content.res.Configuration;import android.graphics.Color;import android.graphics.Typeface;import android.graphics.drawable.GradientDrawable;import android.location.*;import android.view.*;import android.widget.*;import android.text.*;import org.json.*;import java.util.*;import java.util.concurrent.*;import java.text.Normalizer;import java.time.*;import java.io.*;
public class MainActivity extends Activity {
 final Transit api=new Transit();final ExecutorService worker=Executors.newSingleThreadExecutor();final Handler handler=new Handler(Looper.getMainLooper());final Map<Integer,JSONArray> catalogs=new HashMap<>();final Map<Integer,Long> catAt=new HashMap<>();android.content.SharedPreferences prefs;LinearLayout root,body,live;ScrollView scroll;int bg,panel,ink,muted,accent,badge,basin=0,gen=0,metroIndex=-1;boolean resumed=false,busy=false,offline=false,experimental=false;JSONObject selected,last;LocationManager locationManager;LocationListener locationListener;long received;int failures;long nextAllowed;boolean blocked;String error="",filter="",screen="home";JSONArray favorites=new JSONArray();final Runnable tick=()->refresh();final Runnable expire=()->{if(resumed)renderLive();};
 interface Job{Object run()throws Exception;}interface Done{void accept(Object result)throws Exception;}
 @Override public void onCreate(Bundle b){super.onCreate(b);prefs=getSharedPreferences("settings",MODE_PRIVATE);basin=prefs.getInt("basin",0);offline=prefs.getBoolean("offline",false);experimental=prefs.getBoolean("experimental",false);try{favorites=new JSONArray(prefs.getString("favorites","[]"));}catch(Exception ignored){}home();int f=getIntent().getIntExtra("favorite_index",-1);if(f>=0&&f<favorites.length())open(favorites.optJSONObject(f));}
 @Override protected void onResume(){super.onResume();resumed=true;if(selected!=null||metroIndex>=0){renderLive();if(last!=null)handler.postDelayed(expire,Math.max(0,90000-(SystemClock.elapsedRealtime()-received)));refresh();}}@Override protected void onPause(){resumed=false;handler.removeCallbacks(tick);handler.removeCallbacks(expire);stopLocation();super.onPause();}@Override protected void onDestroy(){handler.removeCallbacksAndMessages(null);worker.shutdownNow();super.onDestroy();}@Override public void onBackPressed(){home();}
 int dp(float x){return (int)(getResources().getDisplayMetrics().density*x+.5f);}void palette(){String theme=prefs.getString("theme","system");boolean dark=theme.equals("dark")||theme.equals("system")&&(getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;bg=Color.parseColor(dark?"#101925":"#f4f6f9");panel=Color.parseColor(dark?"#1e2c3c":"#ffffff");ink=Color.parseColor(dark?"#f0f5fa":"#172b3b");muted=Color.parseColor(dark?"#b4c3d2":"#516477");accent=Color.parseColor(dark?"#71e1c4":"#087c73");badge=Color.parseColor(dark?"#32475d":"#e5eef5");}
 GradientDrawable shape(int color){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(12));return d;}LinearLayout col(){LinearLayout x=new LinearLayout(this);x.setOrientation(LinearLayout.VERTICAL);return x;}LinearLayout row(){LinearLayout x=new LinearLayout(this);x.setGravity(Gravity.CENTER_VERTICAL);return x;}
 TextView text(String s,int size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(null,Typeface.BOLD);return t;}void line(String s){body.addView(text(s,14,muted,false));}void heading(String s,String sub){body.addView(text(s,26,ink,true));if(!sub.isEmpty())line(sub);}Button button(String s,Runnable action){Button b=new Button(this);b.setAllCaps(false);b.setText(s);b.setTextColor(ink);b.setBackground(new android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(0x22087C73),shape(panel),null));b.setMinHeight(dp(48));b.setPadding(dp(9),dp(8),dp(9),dp(8));b.setOnClickListener(v->action.run());return b;}void addButton(LinearLayout p,String s,Runnable r){Button b=button(s,r);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.setMargins(0,dp(5),0,dp(5));p.addView(b,lp);}void setup(String name){stopLocation();gen++;handler.removeCallbacks(tick);handler.removeCallbacks(expire);failures=0;blocked=false;selected=null;metroIndex=-1;last=null;error="";screen=name;palette();root=col();root.setBackgroundColor(bg);LinearLayout bar=row();bar.setPadding(dp(16),dp(12),dp(16),dp(12));TextView brand=text("romagnalive.",27,ink,true);SpannableString logo=new SpannableString("romagnalive.");logo.setSpan(new android.text.style.ForegroundColorSpan(accent),7,logo.length(),Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);brand.setText(logo);bar.addView(brand,new LinearLayout.LayoutParams(0,-2,1));Button settings=button("⚙",this::settings);settings.setContentDescription("Impostazioni");bar.addView(settings);root.addView(bar);scroll=new ScrollView(this);body=col();body.setPadding(dp(16),dp(6),dp(16),dp(16));scroll.addView(body);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));LinearLayout nav=row();String[] labels={"Preferiti","Fermate","Metromare","Altro"};Runnable[] actions={this::home,this::search,this::metroList,this::more};for(int i=0;i<labels.length;i++){Button b=button(labels[i],actions[i]);b.setTextSize(12);if(name.equals(new String[]{"home","search","metro","more"}[i])||(i==3&&name.equals("occupancy"))||(i==2&&name.equals("metroLive"))||(i==1&&(name.equals("arrivals")||name.equals("nearby")||name.equals("schedule")||name.equals("trip")))){b.setBackground(new android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(0x22087C73),shape(badge),null));b.setTextColor(accent);b.setSelected(true);}nav.addView(b,new LinearLayout.LayoutParams(0,-2,1));}root.addView(nav);setContentView(root);}
 void job(Job task,Done done){int token=gen;worker.execute(()->{try{Object x=task.run();handler.post(()->{if(token!=gen||isDestroyed())return;try{done.accept(x);}catch(Exception e){line("Dati non riconosciuti");}});}catch(Exception e){handler.post(()->{if(token==gen&&!isDestroyed())line(e instanceof IOException?e.getMessage():"Dati non disponibili");});}});}
 String norm(String x){return Normalizer.normalize(x,Normalizer.Form.NFD).replaceAll("\\p{M}+","").toLowerCase(Locale.ROOT);}boolean fav(JSONObject s){for(int i=0;i<favorites.length();i++){JSONObject f=favorites.optJSONObject(i);if(f!=null&&key(f).equals(key(s)))return true;}return false;}String key(JSONObject s){return s.optString("basin")+":"+s.optString("stopId")+":"+s.optString("station");}void toggle(JSONObject s){JSONArray a=new JSONArray();boolean had=fav(s);for(int i=0;i<favorites.length();i++)if(!key(favorites.optJSONObject(i)).equals(key(s)))a.put(favorites.optJSONObject(i));if(!had)a.put(s);favorites=a;prefs.edit().putString("favorites",a.toString()).apply();FavoriteWidget.refresh(this);}void open(JSONObject s){if(s.has("station"))openMetro(s.optInt("station"));else openStop(s);}
 void home(){setup("home");heading("Preferiti","Le fermate che usi più spesso");addButton(body,"Cerca fermata",this::search);if(favorites.length()==0)line("Salva le fermate con la stella.");for(int i=0;i<favorites.length();i++){JSONObject s=favorites.optJSONObject(i);if(s!=null)addButton(body,s.optString("name"),()->open(s));}}
 File cache(String name){return new File(getFilesDir(),name+".json");}void save(String k,String s)throws Exception{if(!offline)return;File f=cache(k),t=cache(k+"-temp");try(FileOutputStream o=new FileOutputStream(t)){o.write(s.getBytes(java.nio.charset.StandardCharsets.UTF_8));}if(!t.renameTo(f))t.delete();}String load(String k)throws Exception{if(!offline||!cache(k).isFile()||cache(k).length()>16*1024*1024)return null;try(FileInputStream in=new FileInputStream(cache(k));ByteArrayOutputStream o=new ByteArrayOutputStream()){byte[] b=new byte[8192];int n;while((n=in.read(b))>=0)o.write(b,0,n);return o.toString("UTF-8");}}
 JSONArray getCatalog(int b)throws Exception{if(catalogs.containsKey(b)&&System.currentTimeMillis()-catAt.getOrDefault(b,0L)<86400000)return catalogs.get(b);try{JSONArray a=api.catalog(b);catalogs.put(b,a);catAt.put(b,System.currentTimeMillis());save("catalog-"+b,a.toString());return a;}catch(Exception e){if(catalogs.containsKey(b))return catalogs.get(b);String s=load("catalog-"+b);if(s!=null)return new JSONArray(s);throw e;}}
 Spinner spin(String[] names){Spinner s=new Spinner(this);ArrayAdapter<String> a=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,names);s.setAdapter(a);return s;}EditText input(String hint){EditText e=new EditText(this);e.setSingleLine(true);e.setHint(hint);e.setTextColor(ink);e.setHintTextColor(muted);return e;}void search(){setup("search");heading("Fermate","Cerca nome, palina o linea");Spinner b=spin(Transit.NAMES);b.setSelection(basin);body.addView(b);EditText q=input("Nome, codice o linea");body.addView(q);addButton(body,"Vicino a me",this::nearby);LinearLayout list=col();body.addView(list);list.addView(text("Caricamento…",14,muted,false));int which=basin;b.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onNothingSelected(android.widget.AdapterView<?> a){}public void onItemSelected(android.widget.AdapterView<?> a,View v,int pos,long id){if(pos!=basin){basin=pos;prefs.edit().putInt("basin",pos).apply();search();}}});job(()->getCatalog(which),x->{JSONArray rows=(JSONArray)x;Runnable show=()->{list.removeAllViews();String f=norm(q.getText().toString());List<JSONObject> matches=new ArrayList<>();for(int i=0;i<rows.length();i++){JSONObject stop=rows.optJSONObject(i);if(stop!=null&&norm(stop.optString("name")+" "+stop.optString("stopId")+" "+stop.optString("routes")).contains(f))matches.add(stop);}list.addView(text(matches.size()+" fermate trovate"+(matches.size()>100?" · prime 100 mostrate":""),14,muted,false));for(int i=0;i<Math.min(100,matches.size());i++){JSONObject stop=matches.get(i);JSONArray routes=stop.optJSONArray("routes");List<String> labels=new ArrayList<>();if(routes!=null)for(int k=0;k<routes.length();k++)labels.add(routes.optString(k));addButton(list,stop.optString("name")+" · "+stop.optString("stopId")+(labels.isEmpty()?"":"\nLinee "+String.join(", ",labels)),()->openStop(stop));}};q.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int a,int c,int d){}public void onTextChanged(CharSequence s,int a,int b,int c){show.run();}public void afterTextChanged(Editable e){}});show.run();});}
 void stopLocation(){if(locationManager!=null&&locationListener!=null){try{locationManager.removeUpdates(locationListener);}catch(Exception ignored){}locationListener=null;}}
 void nearby(){if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)!=PackageManager.PERMISSION_GRANTED&&checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)!=PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},4);return;}setup("nearby");heading("Fermate vicine","Distanza in linea d’aria · posizione locale");locationManager=(LocationManager)getSystemService(LOCATION_SERVICE);Location loc=null;try{for(String p:locationManager.getProviders(true)){Location v=locationManager.getLastKnownLocation(p);if(v!=null&&(loc==null||v.getTime()>loc.getTime()))loc=v;}}catch(SecurityException ignored){}if(loc!=null&&System.currentTimeMillis()-loc.getTime()<=120000){showNearby(loc);return;}line("Ricerca posizione…");int token=gen;locationListener=new LocationListener(){public void onLocationChanged(Location l){if(token==gen&&resumed){stopLocation();showNearby(l);}}public void onProviderEnabled(String p){}public void onProviderDisabled(String p){}public void onStatusChanged(String p,int status,Bundle extras){}};try{String provider=locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)?LocationManager.NETWORK_PROVIDER:LocationManager.GPS_PROVIDER;locationManager.requestSingleUpdate(provider,locationListener,Looper.getMainLooper());handler.postDelayed(()->{if(token==gen&&locationListener!=null){stopLocation();line("Posizione non disponibile. Riprova.");}},15000);}catch(Exception e){stopLocation();line("Posizione non disponibile");}}
 void showNearby(Location here){job(()->{List<JSONObject> ss=new ArrayList<>();int ok=0;for(int b=0;b<3;b++){try{JSONArray a=getCatalog(b);ok++;for(int i=0;i<a.length();i++){JSONObject s=a.getJSONObject(i);if(!s.isNull("lat")&&!s.isNull("lon"))ss.add(s);}}catch(Exception ignored){}}Transit.require(ok>0,"Cataloghi non disponibili");ss.sort(Comparator.comparingDouble(s->distance(here,s)));return ss;},x->{line("Precisione: "+Math.round(here.getAccuracy())+" m · bacini disponibili");for(Object o:((List<?>)x).subList(0,Math.min(30,((List<?>)x).size()))){JSONObject s=(JSONObject)o;addButton(body,s.optString("name")+" · "+Math.round(distance(here,s))+" m · "+Transit.NAMES[Transit.basin(s)],()->openStop(s));}});}
 float distance(Location l,JSONObject s){float[] d=new float[1];Location.distanceBetween(l.getLatitude(),l.getLongitude(),s.optDouble("lat"),s.optDouble("lon"),d);return d[0];}@Override public void onRequestPermissionsResult(int r,String[] p,int[] g){super.onRequestPermissionsResult(r,p,g);if(r==4)nearbyAfter();}void nearbyAfter(){if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED||checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED)nearby();else line("Posizione non autorizzata");}
 void metroList(){setup("metro");heading("Metromare","17 stazioni · entrambe le direzioni");for(int i=0;i<Transit.METRO.length;i++){int n=i;addButton(body,Transit.METRO[i],()->openMetro(n));}}
 void openMetro(int n){setup("metroLive");metroIndex=n;try{JSONObject s=Transit.obj("basin","rimini","station",n,"name",Transit.METRO[n]);heading(Transit.METRO[n],"Metromare · attese riportate");favoriteButton(s);for(int k:new int[]{n+1,34-n}){String sid=String.format(Locale.ROOT,"TRC%03d",k);addButton(body,"Palina "+sid,()->job(()->getCatalog(0),x->{JSONArray a=(JSONArray)x;for(int i=0;i<a.length();i++){JSONObject st=a.getJSONObject(i);if(sid.equals(st.optString("stopId"))){openStop(st);return;}}line("Palina non presente");}));}}catch(Exception ignored){}liveControls();}
 void openStop(JSONObject s){setup("arrivals");selected=s;heading(s.optString("name"),Transit.NAMES[Transit.basin(s)]+" · "+s.optString("stopId"));favoriteButton(s);if(s.optJSONArray("routes")!=null&&s.optJSONArray("routes").length()>0)addButton(body,"Orari programmati",()->schedule(s));liveControls();}
 void favoriteButton(JSONObject stop){
    Button star=button(fav(stop)?"★ Rimuovi preferito":"☆ Aggiungi preferito",()->{});
    star.setOnClickListener(v->{toggle(stop);star.setText(fav(stop)?"★ Rimuovi preferito":"☆ Aggiungi preferito");});
    body.addView(star);
 }
 void liveControls(){filter="";addButton(body,"Aggiorna",()->{blocked=false;refresh();});EditText q=input("Filtra linea o destinazione");body.addView(q);q.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int a,int c,int d){}public void onTextChanged(CharSequence s,int a,int b,int c){filter=norm(s.toString());renderLive();}public void afterTextChanged(Editable e){}});live=col();body.addView(live);live.addView(text("Caricamento…",14,muted,false));refresh();}
 void refresh(){
    handler.removeCallbacks(tick);
    if(!resumed || blocked || (selected==null && metroIndex<0)) return;
    if(busy){handler.postDelayed(tick,1000);return;}
    long cooldown=nextAllowed-SystemClock.elapsedRealtime();
    if(cooldown>0){handler.postDelayed(tick,cooldown);return;}
    busy=true;nextAllowed=Math.max(nextAllowed,SystemClock.elapsedRealtime()+5000);
    int token=gen, station=metroIndex;
    JSONObject stop=selected;
    worker.execute(()->{
        JSONObject data=null;
        String err="";long retryDelay=0;
        try {
            if(station>=0) data=api.metro(station);
            else {
                // Prefer stable catalog identifiers; refresh catalog only when needed.
                JSONArray catalog=getCatalog(Transit.basin(stop));
                JSONObject fresh=null;
                for(int i=0;i<catalog.length();i++) {
                    JSONObject item=catalog.getJSONObject(i);
                    if(stop.optString("stopId").equals(item.optString("stopId"))) {fresh=item;break;}
                }
                Transit.require(fresh!=null,"Palina non presente nel catalogo");
                data=api.arrivals(fresh);
            }
        } catch(Exception e) {err=e instanceof IOException?e.getMessage():"Dati non disponibili";if(e instanceof Transit.RateLimited)retryDelay=((Transit.RateLimited)e).delayMs;}
        JSONObject result=data;
        String failure=err==null?"Dati non disponibili":err;long delay=retryDelay;
        handler.post(()->{
            busy=false;
            if(delay>0)nextAllowed=SystemClock.elapsedRealtime()+delay;
            if(token!=gen||isDestroyed())return;
            if(result!=null){last=result;received=SystemClock.elapsedRealtime();failures=0;}
            else failures=Math.min(failures+1,3);
            error=failure;blocked=failure.contains("HTTP 403");
            renderLive();
            handler.removeCallbacks(expire);
            if(resumed){
                if(result!=null)handler.postDelayed(expire,90000);
                handler.removeCallbacks(tick);
                if(!blocked)handler.postDelayed(tick,Math.max(60000L*(1L<<failures),nextAllowed-SystemClock.elapsedRealtime()));
            }
        });
    });
 }
 static Integer nullableInt(JSONObject item,String key){return item.isNull(key)?null:item.optInt(key);}
 int statusColor(String tone){
    boolean dark=Color.red(bg)<100;
    switch(tone){
        case "good":return Color.parseColor(dark?"#9AE6B4":"#17683C");
        case "danger":return Color.parseColor(dark?"#FFADB6":"#A52936");
        case "info":return Color.parseColor(dark?"#9DCCFF":"#175B9C");
        default:return muted;
    }
 }
 void renderLive(){
    if(live==null || (selected==null&&metroIndex<0))return;
    live.removeAllViews();
    if(!error.isEmpty())live.addView(text(error,14,statusColor("danger"),true));
    if(last==null){if(error.isEmpty())live.addView(text("Caricamento arrivi…",14,muted,false));return;}
    long age=SystemClock.elapsedRealtime()-received;
    boolean fresh=ArrivalDisplay.fresh(age,last.optString("state"),!error.isEmpty());
    live.addView(text((fresh?"Ultimo rilevamento":"Realtime non aggiornato")+" · "+Math.max(0,age/1000)+" s fa",13,fresh?muted:statusColor("danger"),false));
    if(!last.optString("sourceTime").isEmpty())live.addView(text(last.optString("sourceTime"),12,muted,false));
    if(last.optString("state").equals("partial"))live.addView(text("Risposta parziale",14,muted,true));
    JSONArray data=last.optJSONArray("data");
    if(data==null||data.length()==0){live.addView(text("Nessuna corsa restituita",16,ink,false));return;}
    List<JSONObject> items=new ArrayList<>();
    for(int i=0;i<data.length();i++){JSONObject item=data.optJSONObject(i);if(item!=null)items.add(item);}
    items.sort(Comparator.comparingInt(x->ArrivalDisplay.sortKey(x.optString("status"),nullableInt(x,"waitMinutes"),fresh)));
    int shown=0;
    for(JSONObject item:items){
        if(!norm(item.optString("line")+" "+item.optString("destination")).contains(filter))continue;
        shown++;
        String predicted=item.isNull("predictedTime")?"":item.optString("predictedTime");
        ArrivalDisplay d=ArrivalDisplay.describe(item.optString("status"),item.optString("rawStatus"),nullableInt(item,"delayMinutes"),nullableInt(item,"waitMinutes"),predicted,fresh);
        LinearLayout card=col();
        card.setPadding(dp(14),dp(12),dp(14),dp(12));card.setBackground(shape(panel));
        LinearLayout row=row();
        TextView tag=text(item.optString("line"),16,accent,true);tag.setBackground(shape(badge));tag.setPadding(dp(8),dp(8),dp(8),dp(8));row.addView(tag);
        LinearLayout details=col();details.setPadding(dp(10),0,dp(8),0);
        details.addView(text(item.optString("destination"),16,ink,true));
        if(!d.label.equals(d.eta))details.addView(text(d.label,13,statusColor(d.tone),true));
        if(!item.isNull("scheduledTime"))details.addView(text("Programmato "+item.optString("scheduledTime"),12,muted,false));
        if(fresh&&item.optString("status").equals("unknown")&&!item.optString("rawStatus").isEmpty())details.addView(text("Fonte: "+item.optString("rawStatus"),12,muted,false));
        row.addView(details,new LinearLayout.LayoutParams(0,-2,1));
        LinearLayout timing=col();timing.setGravity(Gravity.END);
        TextView eta=text(d.eta,d.eta.length()>8?15:22,d.label.equals(d.eta)?statusColor(d.tone):ink,true);eta.setGravity(Gravity.END);timing.addView(eta);
        if(!d.note.isEmpty()){TextView note=text(d.note,11,muted,false);note.setMaxWidth(dp(104));note.setGravity(Gravity.END);timing.addView(note);}
        row.addView(timing);card.addView(row);
        JSONObject stop=selected;
        if(stop!=null&&!item.optString("tripId").isEmpty()&&!item.isNull("tripId"))addButton(card,"Percorso ›",()->trip(stop,item));
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.setMargins(0,dp(4),0,dp(4));live.addView(card,lp);
    }
    if(shown==0)live.addView(text("Nessuna corsa corrisponde al filtro.",14,muted,false));
 }

 void trip(JSONObject s,JSONObject a){setup("trip");heading(a.optString("line")+" · "+a.optString("destination"),"Percorso programmato · non GPS");addButton(body,"Torna agli arrivi",()->openStop(s));if(experimental&&!a.isNull("vehicleId")&&!a.optString("vehicleId").isEmpty())addButton(body,"Cerca rilevazioni veicolo",()->occupancyView(s.optString("basin"),a.optString("vehicleId")));job(()->api.trip(s.getString("stopId"),a.getString("tripId")),x->{JSONArray rows=(JSONArray)x;for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);boolean sel=r.optString("rowClass").equals("current-stop")&&r.optString("stop_id").equals(s.optString("stopId"));body.addView(text(r.optString("arrival_time")+"  "+r.optString("stop_name")+(sel?" · Fermata scelta":""),16,sel?accent:ink,sel));}});}
 String today(){return LocalDate.now(ZoneId.of("Europe/Rome")).toString();}void schedule(JSONObject s){setup("schedule");heading("Orari programmati",s.optString("name"));addButton(body,"Torna",()->openStop(s));JSONArray routes=s.optJSONArray("routes");String[] rr=new String[routes.length()];for(int i=0;i<rr.length;i++)rr[i]=routes.optString(i);Spinner r=spin(rr);body.addView(r);EditText date=input("Data di servizio AAAA-MM-GG");date.setText(today());body.addView(date);LinearLayout out=col();addButton(body,"Consulta",()->{String route=(String)r.getSelectedItem(),day=date.getText().toString().replace("-","");int b=Transit.basin(s);job(()->{String k="line-"+b+"-"+Transit.id(route);JSONObject d;boolean cached=false;try{d=api.schedule(b,route);save(k,d.toString());}catch(Exception e){String raw=load(k);if(raw==null)throw e;d=new JSONObject(raw);cached=true;}List<String> rows=Transit.scheduleRows(d,s.optString("stopId"),day);if(cached)rows.add(0,"Cache precedente · verifica validità");JSONArray variants=d.getJSONArray("variants"),shape=null;for(int i=0;i<variants.length();i++){JSONObject v=variants.getJSONObject(i);JSONArray stops=v.getJSONArray("stops");for(int j=0;j<stops.length();j++)if(s.optString("stopId").equals(stops.getJSONObject(j).optString("id"))){shape=v.optJSONArray("shape");break;}if(shape!=null)break;}return new Object[]{rows,shape};},x->{out.removeAllViews();Object[] result=(Object[])x;List<?> rows=(List<?>)result[0];if(rows.isEmpty())out.addView(text("Nessun passaggio programmato",16,ink,false));for(Object l:rows)out.addView(text(l.toString(),16,ink,false));if(result[1] instanceof JSONArray){out.addView(text("Tracciato di una variante · non navigazione",13,muted,false));out.addView(new RouteSketch(this,(JSONArray)result[1],accent,panel),new LinearLayout.LayoutParams(-1,dp(190)));}});});if(experimental)addButton(body,"Avvisi linea (P2)",()->{int b=Transit.basin(s);String code=(String)r.getSelectedItem();job(()->api.lineAlerts(b,code),x->{out.removeAllViews();JSONArray rows=(JSONArray)x;for(int i=0;i<rows.length();i++)out.addView(text(rows.getString(i),15,ink,false));if(rows.length()==0)out.addView(text("Nessun avviso restituito",15,muted,false));});});body.addView(out);}
 long occupancyNext=0; boolean occupancyBusy=false, occupancyBlocked=false;
 void occupancyView(String initialBasin,String initialVehicle){
    setup("occupancy");heading("Capienza e mezzi","Rilevazioni Start Romagna · non posizione GPS");
    if(!experimental){line("Abilita P2 nelle impostazioni solo per uso autorizzato.");return;}
    if(!initialVehicle.isEmpty())line("Ricerca per identificativo veicolo: corrispondenza tra le fonti non verificata.");
    String[] areas={"Tutti i bacini","Rimini","Ravenna","Forlì-Cesena"};
    Spinner area=spin(areas);area.setContentDescription("Bacino");area.setSelection(Arrays.asList(Transit.BASINS).indexOf(initialBasin)+1);body.addView(area);
    EditText query=input("Linea, fermata, codice o veicolo");query.setText(initialVehicle);body.addView(query);
    Spinner level=spin(new String[]{"Tutti gli stati","Completo","Normale","Non disponibile","Sconosciuto"});level.setContentDescription("Capienza rilevata");body.addView(level);
    LinearLayout results=col();TextView info=text("Carica una rilevazione su richiesta.",14,muted,false);
    final JSONObject[] snapshot={null};final long[] loadedAt={0};final int token=gen;
    Runnable render=()->{
        if(token!=gen||snapshot[0]==null)return;
        results.removeAllViews();JSONArray data=snapshot[0].optJSONArray("data");if(data==null)return;
        String search=norm(query.getText().toString().trim());int count=0;
        int a=area.getSelectedItemPosition(), l=level.getSelectedItemPosition();
        for(int i=0;i<data.length();i++){
            JSONObject r=data.optJSONObject(i);if(r==null)continue;
            if(a>0&&!Transit.BASINS[a-1].equals(r.optString("basin")))continue;
            if(l>0&&!new String[]{"","full","normal","unavailable","unknown"}[l].equals(r.optString("level")))continue;
            if(!initialVehicle.isEmpty()&&query.getText().toString().trim().equals(initialVehicle)){if(!initialVehicle.equals(r.optString("vehicleId")))continue;}
            else if(!norm(r.optString("line")+" "+r.optString("stopName")+" "+r.optString("stopId")+" "+r.optString("vehicleId")).contains(search))continue;
            count++;if(count>100)continue;LinearLayout card=col();card.setPadding(dp(12),dp(10),dp(12),dp(10));card.setBackground(shape(panel));
            LinearLayout top=row();TextView tag=text(r.optString("line"),15,accent,true);tag.setBackground(shape(badge));tag.setPadding(dp(8),dp(6),dp(8),dp(6));top.addView(tag);
            LinearLayout description=col();description.setPadding(dp(10),0,0,0);description.addView(text(r.optString("stopName"),16,ink,true));description.addView(text(Transit.NAMES[Transit.basin(r)]+" · "+r.optString("stopId")+" · Veicolo "+r.optString("vehicleId"),12,muted,false));top.addView(description,new LinearLayout.LayoutParams(0,-2,1));card.addView(top);
            String age=OccupancyRules.age(r.optLong("observedAt"),loadedAt[0]), state=r.optString("level");
            String note=switch(age){case "recent"->"Recente";case "old"->"Ultimo dato noto";case "stale"->"Dato obsoleto";default->"Orario non utilizzabile";};
            int color=age.equals("recent")?statusColor(state.equals("full")?"danger":state.equals("normal")?"good":"neutral"):muted;
            card.addView(text(OccupancyRules.label(state)+" al rilevamento",14,color,true));card.addView(text(note+" al caricamento · "+r.optString("sourceTime"),12,muted,false));
            addButton(card,"Apri fermata",()->job(()->getCatalog(Transit.basin(r)),x->{JSONArray catalog=(JSONArray)x;JSONObject found=null;for(int j=0;j<catalog.length();j++){JSONObject s=catalog.optJSONObject(j);if(s!=null&&s.optString("stopId").equals(r.optString("stopId"))){Transit.require(found==null,"Palina ambigua");found=s;}}if(found!=null)openStop(found);else line("Palina non associabile al catalogo");}));
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.setMargins(0,dp(4),0,dp(4));results.addView(card,lp);
        }
        info.setText(count+" rilevazioni"+(count>100?" · prime 100 mostrate":"")+(snapshot[0].optString("state").equals("partial")?" · risposta parziale":""));
        if(count==0)results.addView(text("Nessuna rilevazione corrispondente.",14,muted,false));
    };
    AdapterView.OnItemSelectedListener listener=new AdapterView.OnItemSelectedListener(){public void onNothingSelected(AdapterView<?> p){}public void onItemSelected(AdapterView<?> p,View v,int pos,long id){render.run();}};
    area.setOnItemSelectedListener(listener);level.setOnItemSelectedListener(listener);
    query.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int start,int count,int after){}public void onTextChanged(CharSequence s,int start,int before,int count){render.run();}public void afterTextChanged(Editable e){}});
    Button load=button("Carica / aggiorna rilevazioni",()->{
        if(occupancyBlocked){info.setText("Accesso negato dalla fonte: richieste sospese.");return;}
        if(occupancyBusy||SystemClock.elapsedRealtime()<occupancyNext){info.setText("Attendi prima di richiedere un nuovo rilevamento.");return;}
        occupancyBusy=true;occupancyNext=SystemClock.elapsedRealtime()+60000;snapshot[0]=null;results.removeAllViews();info.setText("Caricamento…");
        worker.execute(()->{
            JSONObject result=null;Exception failure=null;try{result=Occupancy.fetch();}catch(Exception e){failure=e;}
            final JSONObject value=result;final Exception problem=failure;
            handler.post(()->{occupancyBusy=false;if(problem instanceof Transit.RateLimited)occupancyNext=Math.max(occupancyNext,SystemClock.elapsedRealtime()+((Transit.RateLimited)problem).delayMs);if(problem!=null&&String.valueOf(problem.getMessage()).contains("HTTP 403"))occupancyBlocked=true;if(token!=gen||isDestroyed())return;if(problem!=null){info.setText(problem instanceof IOException?problem.getMessage():"Rilevazioni non disponibili");return;}snapshot[0]=value;loadedAt[0]=System.currentTimeMillis()/1000;render.run();});
        });
    });body.addView(load);body.addView(info);body.addView(results);
 }

 void more(){setup("more");heading("Strumenti","P2 sperimentale · dati non collaudati live");if(!experimental){line("Abilita strumenti sperimentali nelle impostazioni solo dopo verifica delle condizioni della fonte.");return;}Spinner b=spin(Transit.NAMES);b.setSelection(basin);body.addView(b);addButton(body,"Capienza e mezzi",()->occupancyView(Transit.BASINS[b.getSelectedItemPosition()],""));addButton(body,"Avvisi del bacino",()->job(()->api.ajax("action=sro_infobus_basin&basin="+Transit.BASINS[b.getSelectedItemPosition()]),x->{JSONObject d=(JSONObject)x;Transit.require(d.optBoolean("success"),"Avvisi non disponibili");JSONArray a=d.getJSONArray("data");for(int i=0;i<a.length();i++){JSONObject s=a.getJSONObject(i);line(s.optString("title")+" · "+s.optString("date")+"\n"+s.optString("excerpt"));}}));addButton(body,"Pianifica e zone",()->planner(b.getSelectedItemPosition()));addButton(body,"Località",()->{int n=b.getSelectedItemPosition();job(()->new JSONObject(api.dataset(n,"autocomplete")).getJSONArray("places"),x->{JSONArray places=(JSONArray)x;EditText q=input("Cerca località");body.addView(q);LinearLayout list=col();body.addView(list);q.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int a,int c,int d){}public void onTextChanged(CharSequence s,int start,int before,int count){list.removeAllViews();int found=0;for(int i=0;i<places.length()&&found<30;i++){JSONObject p=places.optJSONObject(i);if(p!=null&&norm(p.optString("name")).contains(norm(s.toString()))){list.addView(text(p.optString("name"),16,ink,false));found++;}}}public void afterTextChanged(Editable e){}});});});}
 void planner(int b){setup("planner");heading("Pianifica viaggio","Orari programmati · un cambio massimo alla stessa palina");EditText from=input("Palina partenza"),to=input("Palina arrivo"),date=input("AAAA-MM-GG"),time=input("HH:mm");date.setText(today());time.setText(java.time.LocalTime.now(ZoneId.of("Europe/Rome")).toString().substring(0,5));for(EditText x:new EditText[]{from,to,date,time})body.addView(x);LinearLayout out=col();addButton(body,"Cerca collegamenti",()->{String f=from.getText().toString(),t=to.getText().toString(),d=date.getText().toString().replace("-","");Integer m=Transit.minutes(time.getText().toString());if(m==null){line("Orario non valido");return;}job(()->Planner.find(new JSONObject(api.dataset(b,"journey")),Transit.id(f),Transit.id(t),d,m),x->{out.removeAllViews();List<?> rr=(List<?>)x;if(rr.isEmpty())out.addView(text("Nessun risultato nei limiti della ricerca",15,muted,false));for(Object r:rr)out.addView(text(((Planner.Result)r).text,16,ink,false));});});addButton(body,"Calcola zone",()->{String f=from.getText().toString(),t=to.getText().toString();job(()->{JSONArray rows=getCatalog(b);JSONObject a=null,z=null;for(int i=0;i<rows.length();i++){JSONObject s=rows.getJSONObject(i);if(f.equals(s.optString("stopId")))a=s;if(t.equals(s.optString("stopId")))z=s;}Transit.require(a!=null&&z!=null&&!f.equals(t),"Paline non valide");return api.ajax("action=sro_fare_zones&basin="+Transit.BASINS[b]+"&from="+Transit.enc(a.getString("name"))+"&to="+Transit.enc(z.getString("name"))+"&fromStop="+Transit.enc(f)+"&toStop="+Transit.enc(t));},x->{JSONObject r=(JSONObject)x;Transit.require(r.optBoolean("success"),"Zone non disponibili");JSONObject d=r.getJSONObject("data");line(d.optInt("zones")>0?d.optInt("zones")+" zone · non è un prezzo":d.optString("status","Non disponibile"));});});body.addView(out);}
 void settings(){setup("settings");heading("Impostazioni","Romagna Live · 0.1.0-alpha.3 · non ufficiale");for(String t:new String[]{"system","light","dark"})addButton(body,t.equals("system")?"Tema sistema":t.equals("light")?"Tema chiaro":"Tema scuro",()->{prefs.edit().putString("theme",t).apply();settings();});CheckBox c=new CheckBox(this);c.setTextColor(ink);c.setText("Cache offline (solo se autorizzata)");c.setChecked(offline);c.setOnCheckedChangeListener((v,on)->{offline=on;prefs.edit().putBoolean("offline",on).apply();});body.addView(c);CheckBox p=new CheckBox(this);p.setTextColor(ink);p.setText("P2 sperimentale (solo uso autorizzato)");p.setChecked(experimental);p.setOnCheckedChangeListener((v,on)->{experimental=on;prefs.edit().putBoolean("experimental",on).apply();});body.addView(p);addButton(body,"Cancella dati offline",()->{offline=false;prefs.edit().putBoolean("offline",false).apply();File[] ff=getFilesDir().listFiles();if(ff!=null)for(File f:ff)if(f.getName().endsWith(".json"))f.delete();settings();});line("Fonti Start Romagna. Nessun tracking o polling in background. Le API empiriche non sono garantite.");}
}
