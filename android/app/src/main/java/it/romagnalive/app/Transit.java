package it.romagnalive.app;
import org.json.*;import java.net.*;import javax.net.ssl.HttpsURLConnection;import java.io.*;import java.nio.charset.StandardCharsets;import java.util.*;import java.util.regex.*;import java.time.*;
final class Transit {
 static final String RT="https://infobus.startromagna.it", SRO="https://www.startromagna.it", DATA=SRO+"/wp-content/uploads/start-romagna-orari-data/";
 static final String[] BASINS={"rimini","ravenna","forli-cesena"}, CODES={"rn","ra","fc"}, NAMES={"Rimini","Ravenna","Forlì-Cesena"};
 static final String[] METRO={"Rimini Station","Kennedy","Pascoli","Lagomaggio","Toscanini","Bellariva","Marebello","Rivazzurra","Fiabilandia","Miramare Station","Miramare Airport","Marano","D'Annunzio Nord","Alba","Dante","Porto","Ceccarini Riccione Station"};
 static final String[] ALIAS={"Rimini","Kennedy","Pascoli","Lagomaggio","Toscanini","Bellariva","Marebello","Rivazzurra","Fiabilandia","Miramare%Station","Miramare%Airport","Marano","%ANNUNZIO","Alba","Dante","Porto","Riccione"};
 static void require(boolean b,String m)throws IOException{if(!b)throw new IOException(m);}
 static String id(String s)throws IOException{require(s.matches("[A-Za-z0-9_.-]{1,100}")&&!s.equals(".")&&!s.equals(".."),"Identificativo non valido");return s;}
 static String enc(String s){try{return URLEncoder.encode(s,"UTF-8");}catch(Exception e){throw new IllegalArgumentException(e);}}
 static JSONObject obj(Object... pairs)throws JSONException{JSONObject o=new JSONObject();for(int i=0;i<pairs.length;i+=2)o.put((String)pairs[i],pairs[i+1]==null?JSONObject.NULL:pairs[i+1]);return o;}
 static String get(String url,JSONObject p)throws Exception{return http(url,p==null?null:p.toString(),false);}
 static final class RateLimited extends IOException {
    final long delayMs;
    RateLimited(String header){super("Limite richieste: attendere");delayMs=retryDelay(header);}
 }
 static long retryDelay(String value){
    if(value==null)return 120000;
    try {
        long delay=value.matches("[0-9]{1,9}")?Long.parseLong(value)*1000L:
            java.time.ZonedDateTime.parse(value,java.time.format.DateTimeFormatter.RFC_1123_DATE_TIME).toInstant().toEpochMilli()-System.currentTimeMillis();
        return Math.max(120000,delay);
    } catch(RuntimeException e){return 120000;}
 }
 static String http(String url,String body,boolean form)throws Exception{
  require(url.startsWith(RT+"/")||url.startsWith(SRO+"/")||OfficialData.allowed(url)||url.startsWith(ServiceData.BASE+"?"),"Origine non ammessa"); HttpsURLConnection c=(HttpsURLConnection)new URL(url).openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(5000);c.setReadTimeout(15000);c.setRequestProperty("User-Agent","RomagnaLive/"+BuildConfig.VERSION_NAME);c.setRequestProperty("Accept-Encoding","identity");
  try{if(body!=null){c.setRequestMethod("POST");c.setDoOutput(true);c.setRequestProperty("Content-Type",(form?"application/x-www-form-urlencoded":"application/json")+"; charset=utf-8");try(OutputStream s=c.getOutputStream()){s.write(body.getBytes(StandardCharsets.UTF_8));}}
   int status=c.getResponseCode();if(status>=300&&status<400&&body==null&&url.startsWith(RT+"/InfoFermata.aspx?")){String expected=url.replace("/InfoFermata.aspx?","/InfoFermata?"),loc=c.getHeaderField("Location");require(expected.equals(loc)||expected.substring(RT.length()).equals(loc),"Redirect inatteso");return http(expected,null,false);}if(status==429)throw new RateLimited(c.getHeaderField("Retry-After"));require(status==200,"Fonte non disponibile (HTTP "+status+")");int max=url.contains("/InfoFermata")?1048576:8388608;try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buf=new byte[8192];int n;while((n=in.read(buf))!=-1){require(out.size()+n<=max,"Risposta troppo grande");out.write(buf,0,n);}return out.toString("UTF-8");}
  }finally{c.disconnect();}
 }
 static JSONArray asmx(String m,JSONObject p)throws Exception{Object d=new JSONObject(get(RT+"/"+m,p)).get("d");return d instanceof JSONArray?(JSONArray)d:new JSONArray((String)d);}
 JSONObject conf;long confAt;
 JSONObject config()throws Exception{if(conf!=null&&System.currentTimeMillis()-confAt<86400000)return conf;String html=get(SRO+"/orari-e-percorsi-vers-2-0/",null);Matcher m=Pattern.compile("<script\\b[^>]*\\bid=[\"']sro-app-js-extra[\"'][^>]*>(.*?)</script>",Pattern.CASE_INSENSITIVE|Pattern.DOTALL).matcher(html);require(m.find(),"Configurazione assente");Matcher j=Pattern.compile("^\\s*(?:var|let|const)\\s+SRO_CONFIG\\s*=\\s*(\\{[\\s\\S]*\\})\\s*;\\s*(?://[^\\n]*(?:\\n|$)\\s*)*$").matcher(m.group(1));require(j.matches(),"Configurazione non riconosciuta");JSONObject q=new JSONObject(j.group(1));require(DATA.equals(q.getString("dataBase"))&&q.has("areas"),"Configurazione non valida");q.put("dataVersion",id(q.getString("version"))+"-"+id(q.getString("assetVersion")));conf=q;confAt=System.currentTimeMillis();return q;}
 String dataset(int b,String file)throws Exception{return get(DATA+BASINS[b]+"/"+enc(id(file))+".json?v="+enc(config().getString("dataVersion")),null);}
 JSONArray catalog(int b)throws Exception{JSONObject c=config();JSONArray rt=asmx("FermateService.asmx/GetFermateByBacino",obj("bacino",CODES[b])),gt=new JSONArray(dataset(b,"search"));require(rt.length()>0&&gt.length()>0&&rt.length()<30000&&gt.length()<30000,"Catalogo non valido");Map<String,JSONObject> map=new LinkedHashMap<>();Set<String> seen=new HashSet<>();for(int i=0;i<rt.length();i++){JSONObject s=rt.getJSONObject(i);String k=id(s.getString("palina"));require(!map.containsKey(k),"Palina duplicata");map.put(k,obj("basin",BASINS[b],"stopId",k,"targetId",id(s.getString("targetID")),"name",s.getString("nome"),"routes",new JSONArray(),"lat",null,"lon",null));}for(int i=0;i<gt.length();i++){JSONObject s=gt.getJSONObject(i);String k=id(s.getString("id"));require(seen.add(k),"Palina GTFS duplicata");JSONObject r=map.get(k);if(r==null)r=obj("basin",BASINS[b],"stopId",k,"targetId",null);r.put("name",s.getString("name"));double lat=s.optDouble("lat"),lon=s.optDouble("lon");boolean valid=Double.isFinite(lat)&&Double.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat!=0||lon!=0);r.put("lat",valid?lat:JSONObject.NULL);r.put("lon",valid?lon:JSONObject.NULL);r.put("routes",s.getJSONArray("routes"));map.put(k,r);}return new JSONArray(map.values());}
 static int basin(JSONObject s){int i=Arrays.asList(BASINS).indexOf(s.optString("basin"));return i<0?0:i;}
 static Integer minutes(String t){return ArrivalHtml.minutes(t);}
 static String time(int n){return ArrivalHtml.time(n);}
 static String clean(String s){return android.text.Html.fromHtml(s.replace("<","&lt;"),android.text.Html.FROM_HTML_MODE_LEGACY).toString().replaceAll("[\\s\\u00a0]+"," ").trim();}
 static HtmlTree.Node tree(String h)throws IOException{return tree(h,false);}
 static HtmlTree.Node tree(String h,boolean ordered)throws IOException{return HtmlTree.tree(h,ordered,Transit::clean);}
 static JSONObject parse(String html,String sid)throws Exception{return jsonObject(ArrivalHtml.parse(html,sid,Transit::clean));}
 static JSONObject jsonObject(Map<String,Object> map)throws JSONException{JSONObject out=new JSONObject();for(Map.Entry<String,Object> entry:map.entrySet())out.put(entry.getKey(),jsonValue(entry.getValue()));return out;}
 @SuppressWarnings("unchecked") static Object jsonValue(Object value)throws JSONException{if(value==null)return JSONObject.NULL;if(value instanceof Map)return jsonObject((Map<String,Object>)value);if(value instanceof List){JSONArray a=new JSONArray();for(Object v:(List<?>)value)a.put(jsonValue(v));return a;}return value;}
 JSONObject arrivals(JSONObject stop)throws Exception{int b=basin(stop);String sid=id(stop.getString("stopId"));require(!stop.isNull("targetId"),"Realtime non disponibile");JSONObject r=parse(get(RT+"/InfoFermata.aspx?param="+enc(id(stop.getString("targetId")))+"&param2="+CODES[b]+"&palina="+enc(sid),null),sid);Matcher m=Pattern.compile("\\b(\\d{1,2}:\\d{2})\\b").matcher(r.optString("sourceTime"));if(m.find()){int observed=minutes(m.group(1)),now=LocalTime.now(ZoneId.of("Europe/Rome")).toSecondOfDay()/60,diff=Math.abs(observed-now);if(Math.min(diff,1440-diff)>5){r.put("state","stale");JSONArray warnings=r.optJSONArray("warnings");if(warnings==null)warnings=new JSONArray();warnings.put("Orologio pagina incoerente con Europe/Rome; attese non utilizzabili");r.put("warnings",warnings);JSONArray a=r.getJSONArray("data");for(int i=0;i<a.length();i++){a.getJSONObject(i).put("waitMinutes",JSONObject.NULL);a.getJSONObject(i).put("predictedTime",JSONObject.NULL);}}}return r;}
 JSONObject metro(int n)throws Exception{JSONArray r=asmx("ArriviService.asmx/GetArrivi",obj("station",ALIAS[n])),a=new JSONArray();for(int i=0;i<r.length();i++){JSONObject s=r.getJSONObject(i);String raw=s.getString("arrivo");Matcher m=Pattern.compile("^\\s*(\\d{1,3})\\s*min\\s*$",Pattern.CASE_INSENSITIVE).matcher(raw);Integer w=m.matches()?Integer.parseInt(m.group(1)):null;a.put(obj("line","Metromare","destination",s.getString("destinazione"),"rawStatus",raw,"status",w==null?"unknown":"estimate","waitMinutes",w));}return obj("data",a,"sourceTime","Fonte Metromare","state",a.length()==0?"empty":"ok");}
 JSONArray trip(String sid,String tid)throws Exception{JSONArray a=asmx("PercorsoService.asmx/GetPercorso",obj("trip_id",id(tid),"palina",id(sid)));List<JSONObject> out=new ArrayList<>();Set<Integer> seen=new HashSet<>();for(int i=0;i<a.length();i++){JSONObject x=a.getJSONObject(i);int seq=x.getInt("stop_sequence");require(seq>0&&seen.add(seq),"Sequenza non valida");out.add(x);}out.sort(Comparator.comparingInt(x->x.optInt("stop_sequence")));return new JSONArray(out);}
 static boolean runs(JSONArray ids,JSONObject cal,String day)throws Exception {
    if(!day.matches("[0-9]{8}"))return false;
    int weekday;
    try{weekday=LocalDate.parse(day,java.time.format.DateTimeFormatter.BASIC_ISO_DATE).getDayOfWeek().getValue()-1;}
    catch(java.time.DateTimeException e){return false;}
    if(ids.length()==0)return true;
    for(int i=0;i<ids.length();i++){
        JSONObject service=cal.optJSONObject(ids.getString(i));
        if(service==null||contains(service.optJSONArray("remove"),day))continue;
        if(contains(service.optJSONArray("add"),day))return true;
        if(day.compareTo(service.optString("start"))>=0&&day.compareTo(service.optString("end"))<=0&&service.optJSONArray("days")!=null&&service.getJSONArray("days").optInt(weekday)==1)return true;
    }
    return false;
 }
 static boolean contains(JSONArray a,String k){if(a==null)return false;for(int i=0;i<a.length();i++)if(k.equals(a.optString(i)))return true;return false;}
 JSONObject schedule(int b,String route)throws Exception{JSONObject c=config();boolean allowed=false;JSONObject areas=c.getJSONObject("areas");Iterator<String> keys=areas.keys();while(keys.hasNext()){String k=keys.next();if(!BASINS[b].equals(k.equals("rimini")||k.equals("ravenna")?k:"forli-cesena"))continue;JSONArray a=areas.getJSONArray(k);for(int i=0;i<a.length();i++)if(route.equals(a.getJSONObject(i).optString("route")))allowed=true;}require(allowed,"Linea non presente");return new JSONObject(dataset(b,route));}
 static List<String> scheduleRows(JSONObject d,String stop,String date)throws Exception{List<String> out=new ArrayList<>();Map<String,JSONObject> vars=new HashMap<>();JSONArray v=d.getJSONArray("variants"),s=d.getJSONArray("services");for(int i=0;i<v.length();i++)vars.put(v.getJSONObject(i).getString("id"),v.getJSONObject(i));for(int i=0;i<s.length();i++){JSONObject x=s.getJSONObject(i),var=vars.get(x.getString("variant"));if(var==null||!runs(x.getJSONArray("service_ids"),d.getJSONObject("calendar"),date))continue;JSONArray st=var.getJSONArray("stops"),times=x.getJSONArray("times");if(st.length()!=times.length())continue;for(int j=0;j<st.length()-1;j++)if(stop.equals(st.getJSONObject(j).getString("id"))){String t=times.getJSONArray(j).getString(1);if(minutes(t)!=null)out.add(t+" → "+st.getJSONObject(st.length()-1).getString("name"));}}Collections.sort(out,Comparator.comparingInt(x->minutes(x.split(" ")[0])));return out;}
 JSONArray lineAlerts(int b,String route)throws Exception{JSONObject c=config();JSONObject areas=c.getJSONObject("areas");Iterator<String> it=areas.keys();int post=0;while(it.hasNext()){String k=it.next();if(!BASINS[b].equals(k.equals("rimini")||k.equals("ravenna")?k:"forli-cesena"))continue;JSONArray rows=areas.getJSONArray(k);for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);if(route.equals(r.optString("route")))post=r.optInt("infoBusId");}}require(post>0,"Avvisi linea non disponibili");HtmlTree.Node root=tree(http(SRO+"/wp-admin/admin-ajax.php","action=get_infobus_linea&idPost="+post,true));List<HtmlTree.Node> cards=new ArrayList<>();root.collect("news_list",cards);JSONArray out=new JSONArray();for(HtmlTree.Node n:cards){String txt=n.text();if(!txt.startsWith("[TERMINATA]"))out.put(txt);}return out;}
 JSONObject ajax(String data)throws Exception{return new JSONObject(http(SRO+"/wp-admin/admin-ajax.php",data,true));}
}
