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
  require(url.startsWith(RT+"/")||url.startsWith(SRO+"/")||OfficialData.allowed(url),"Origine non ammessa"); HttpsURLConnection c=(HttpsURLConnection)new URL(url).openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(5000);c.setReadTimeout(15000);c.setRequestProperty("User-Agent","RomagnaLive/0.1.0-beta.1-rc.4");c.setRequestProperty("Accept-Encoding","identity");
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
 static Integer minutes(String t){Matcher m=Pattern.compile("^(\\d{1,2}):([0-5]\\d)$").matcher(t);if(!m.matches()||Integer.parseInt(m.group(1))>47)return null;return Integer.parseInt(m.group(1))*60+Integer.parseInt(m.group(2));}
 static String time(int n){return String.format(Locale.ROOT,"%02d:%02d",n/60,n%60);}
 static JSONObject normal(String scheduled,String raw,String classes,int now)throws JSONException {
    Integer scheduledMinutes=minutes(scheduled), predicted=null, delay=null;
    raw=raw.trim();
    String status="unknown";
    Matcher signed=Pattern.compile("^([+\\-−])\\s*(\\d{1,3})\\s*minut[io]$",Pattern.CASE_INSENSITIVE).matcher(raw);
    if(Arrays.asList(classes.trim().split("\\s+")).contains("sopp")||raw.equalsIgnoreCase("Soppressa")) status="cancelled";
    else if(raw.equalsIgnoreCase("In Arrivo")) status="arriving";
    else if(raw.equalsIgnoreCase("No Info")) status="no_info";
    else if(raw.equalsIgnoreCase("In Orario")) status="on_time";
    else if(signed.matches()&&scheduledMinutes!=null){
        delay=Integer.parseInt(signed.group(2))*(signed.group(1).equals("+")?1:-1);
        predicted=scheduledMinutes+delay;
        status=delay>0?"delayed":delay<0?"early":"on_time";
    } else if(minutes(raw)!=null&&scheduledMinutes!=null){
        predicted=minutes(raw);delay=predicted-scheduledMinutes;
        if(Math.abs(delay)>720){predicted=null;delay=null;}
        else status=delay>0?"delayed":delay<0?"early":"on_time";
    }
    if(predicted!=null&&(predicted<0||predicted>=1440||Math.abs(predicted-now)>720))predicted=null;
    return obj("scheduledTime",scheduled,"rawStatus",raw,"status",status,"delayMinutes",delay,
        "predictedTime",predicted==null?null:time(predicted),"waitMinutes",predicted!=null&&predicted>=now?predicted-now:null);
 }
 // Small, inert HTML tokenizer. No WebView, external resources or JS evaluation.
 static final class Node{String tag,txt="";Map<String,String> attrs=new HashMap<>();List<Node> children=new ArrayList<>();String attr(String k){return attrs.getOrDefault(k,"");}boolean cls(String c){return Arrays.asList(attr("class").split("\\s+")).contains(c);}String text(){StringBuilder b=new StringBuilder(txt);for(Node n:children)b.append(' ').append(n.text());return clean(b.toString());}Node first(String c){if(cls(c))return this;for(Node n:children){Node r=n.first(c);if(r!=null)return r;}return null;}Node byId(String s){if(attr("id").equals(s))return this;for(Node n:children){Node r=n.byId(s);if(r!=null)return r;}return null;}void collect(String c,List<Node> out){if(cls(c))out.add(this);for(Node n:children)n.collect(c,out);}Node span(){for(Node n:children)if(n.tag.equals("span"))return n;return null;}}
 static String clean(String s){return android.text.Html.fromHtml(s.replace("<","&lt;"),android.text.Html.FROM_HTML_MODE_LEGACY).toString().replaceAll("[\\s\\u00a0]+"," ").trim();}
 static Node tree(String h)throws IOException{Node root=new Node();root.tag="root";Deque<Node> stack=new ArrayDeque<>();stack.push(root);Matcher m=Pattern.compile("<!--[\\s\\S]*?-->|<(script|style)\\b[^>]*>[\\s\\S]*?</\\1\\s*>|</?[A-Za-z][A-Za-z0-9:-]*(?:[^<>\"']|\"[^\"]*\"|'[^']*')*>|[^<]+|<",Pattern.CASE_INSENSITIVE).matcher(h);Pattern tag=Pattern.compile("^<(/?)([A-Za-z][A-Za-z0-9:-]*)"),attr=Pattern.compile("([A-Za-z_:][A-Za-z0-9_:.\\-]*)\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))");int count=0;while(m.find()){require(++count<150000&&stack.size()<128,"HTML troppo complesso");String t=m.group();if(t.startsWith("<!--")||m.group(1)!=null)continue;Matcher a=tag.matcher(t);if(!a.find()){if(!t.startsWith("<"))stack.peek().txt+=" "+t;continue;}String name=a.group(2).toLowerCase(Locale.ROOT);if(!a.group(1).isEmpty()){boolean has=false;for(Node n:stack)if(n.tag.equals(name)){has=true;break;}if(has)while(stack.size()>1&&!stack.pop().tag.equals(name)){}continue;}Node n=new Node();n.tag=name;Matcher at=attr.matcher(t.substring(a.end()));while(at.find())n.attrs.put(at.group(1).toLowerCase(Locale.ROOT),clean(at.group(2)!=null?at.group(2):at.group(3)!=null?at.group(3):at.group(4)));stack.peek().children.add(n);if(!Arrays.asList("input","img","br","meta","link","hr","area","base","source","wbr","col","embed","param").contains(name)&&!t.endsWith("/>"))stack.push(n);}return root;}
 static JSONObject parse(String html,String sid)throws Exception{Node root=tree(html),pal=root.byId("lbl_palina"),clock=root.first("current-time");require(pal!=null&&sid.equals(pal.attr("value"))&&clock!=null,"Pagina fermata non riconosciuta");Matcher m=Pattern.compile("\\b(\\d{1,2}:\\d{2})\\b").matcher(clock.text());require(m.find(),"Orario pagina assente");Integer now=minutes(m.group(1));require(now!=null&&now<1440,"Orario non valido");List<Node> cards=new ArrayList<>();root.collect("bus-card",cards);JSONArray data=new JSONArray();int bad=0;for(Node c:cards){Node header=c.first("bus-header"),dest=c.first("bus-destination"),times=c.first("bus-times"),status=c.first("bus-status"),link=c.first("dettaglio-btn");if(header==null||header.span()==null||dest==null||times==null||times.span()==null||status==null||minutes(times.span().text())==null||link!=null&&!link.attr("data-palina").isEmpty()&&!sid.equals(link.attr("data-palina"))){bad++;continue;}String line=header.span().text().replace("directions_bus","").trim().replaceFirst("(?i)^Linea\\s+","");if(line.isEmpty()||dest.text().isEmpty()){bad++;continue;}JSONObject a=normal(times.span().text(),status.text(),status.attr("class"),now);a.put("line",line);a.put("destination",dest.text());a.put("tripId",link==null?"":link.attr("data-trip"));a.put("vehicleId",link==null?"":link.attr("data-vehicle"));data.put(a);}require(data.length()>0||bad==0&&root.first("mb-50")!=null,"Lista arrivi non riconosciuta");return obj("data",data,"sourceTime",clock.text(),"state",bad>0?"partial":data.length()==0?"empty":"ok");}
 JSONObject arrivals(JSONObject stop)throws Exception{int b=basin(stop);String sid=id(stop.getString("stopId"));require(!stop.isNull("targetId"),"Realtime non disponibile");JSONObject r=parse(get(RT+"/InfoFermata.aspx?param="+enc(id(stop.getString("targetId")))+"&param2="+CODES[b]+"&palina="+enc(sid),null),sid);Matcher m=Pattern.compile("\\b(\\d{1,2}:\\d{2})\\b").matcher(r.optString("sourceTime"));if(m.find()){int observed=minutes(m.group(1)),now=LocalTime.now(ZoneId.of("Europe/Rome")).getHour()*60+LocalTime.now(ZoneId.of("Europe/Rome")).getMinute(),diff=Math.abs(observed-now);if(Math.min(diff,1440-diff)>5){r.put("state","stale");JSONArray a=r.getJSONArray("data");for(int i=0;i<a.length();i++){a.getJSONObject(i).put("waitMinutes",JSONObject.NULL);a.getJSONObject(i).put("predictedTime",JSONObject.NULL);}}}return r;}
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
 JSONArray lineAlerts(int b,String route)throws Exception{JSONObject c=config();JSONObject areas=c.getJSONObject("areas");Iterator<String> it=areas.keys();int post=0;while(it.hasNext()){String k=it.next();if(!BASINS[b].equals(k.equals("rimini")||k.equals("ravenna")?k:"forli-cesena"))continue;JSONArray rows=areas.getJSONArray(k);for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);if(route.equals(r.optString("route")))post=r.optInt("infoBusId");}}require(post>0,"Avvisi linea non disponibili");Node root=tree(http(SRO+"/wp-admin/admin-ajax.php","action=get_infobus_linea&idPost="+post,true));List<Node> cards=new ArrayList<>();root.collect("news_list",cards);JSONArray out=new JSONArray();for(Node n:cards){String txt=n.text();if(!txt.startsWith("[TERMINATA]"))out.put(txt);}return out;}
 JSONObject ajax(String data)throws Exception{return new JSONObject(http(SRO+"/wp-admin/admin-ajax.php",data,true));}
}
