package it.romagnalive.app;

import org.json.*;
import java.io.*;
import java.time.*;
import java.util.*;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.*;

/** Verified public web-service contracts; no trip-ID inference or persistence of live status. */
final class ServiceData {
 static final String BASE="https://servizi.startromagna.it/corsesoppresse/CorseData.ashx", SOURCE=Transit.SRO+"/corse-non-garantite/";
 static final String[] BASINS={"Rimini","Ravenna","Forli-Cesena"};
 private final LinkedHashMap<String,Entry> cache=new LinkedHashMap<>();
 private long next=0;private boolean blocked=false;
 private static final class Entry{final long at;final Object data;Entry(Object data){this.data=data;at=android.os.SystemClock.elapsedRealtime();}}
 interface Fetch{Object run()throws Exception;}
 private Object cached(String key,long ttl,Fetch fetch)throws Exception{
  long now=android.os.SystemClock.elapsedRealtime();Entry old=cache.get(key);if(old!=null&&now-old.at<ttl)return old.data;
  Transit.require(!blocked&&next-now<=1000,"Fonte non disponibile o limite richieste: attendere");if(now<next)Thread.sleep(next-now);next=android.os.SystemClock.elapsedRealtime()+1000;
  try{Object data=fetch.run();cache.put(key,new Entry(data));if(cache.size()>64)cache.remove(cache.keySet().iterator().next());return data;}
  catch(Transit.RateLimited e){next=android.os.SystemClock.elapsedRealtime()+e.delayMs;throw e;}
  catch(IOException e){if(String.valueOf(e.getMessage()).contains("HTTP 403"))blocked=true;throw e;}
 }
 static String hash(String x)throws IOException{Transit.require(x.matches("[a-f0-9]{64}"),"Identificativo non valido");return x;}
 static String date(String day)throws IOException{Transit.require(day.equals("today")||day.equals("tomorrow"),"Giorno non valido");return LocalDate.now(ZoneId.of("Europe/Rome")).plusDays(day.equals("tomorrow")?1:0).toString();}
 static JSONObject request(int b,String day,String extra)throws Exception{return new JSONObject(Transit.get(BASE+"?day="+day+"&basin="+BASINS[b]+extra,null));}
 static String exactStop(JSONObject raw,String code)throws Exception{JSONArray stops=raw.getJSONArray("Fermate");String id=null;for(int i=0;i<stops.length();i++){JSONObject s=stops.getJSONObject(i);if(code.equals(s.getString("Codice"))){Transit.require(id==null,"Fermata ambigua");id=hash(s.getString("Id"));}}Transit.require(id!=null,"Fermata non associabile con certezza");return id;}
 static JSONObject validateList(JSONObject raw,int b,String date,String stop)throws Exception{
  Transit.require(date.equals(raw.getString("Data"))&&raw.getInt("CorseNonVerificabili")>=0,"Data o stato non confermati");JSONArray basins=raw.getJSONArray("Bacini"),rows=raw.getJSONArray("Corse");Transit.require(basins.length()==1,"Bacino non confermato");JSONObject status=basins.getJSONObject(0);Transit.require(BASINS[b].equals(status.getString("Bacino"))&&Boolean.TRUE.equals(status.get("Disponibile")),"Fonte corse non garantite non disponibile");OffsetDateTime.parse(status.getString("AggiornatoAlle"));
  Transit.require(stop==null?raw.has("FermataSelezionata")&&raw.isNull("FermataSelezionata"):stop.equals(raw.getJSONObject("FermataSelezionata").getString("Id")),"Fermata non confermata");Set<String> seen=new HashSet<>();
  for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);Transit.require(seen.add(hash(r.getString("Id")))&&date.equals(r.getString("Data"))&&BASINS[b].equals(r.getString("Bacino"))&&r.get("Parziale") instanceof Boolean,"Corsa non confermata");for(String k:new String[]{"Linea","Partenza","Destinazione","Dalle","Alle"})Transit.require(r.get(k) instanceof String,"Schema corsa non riconosciuto");Transit.require(Transit.minutes(r.getString("Dalle"))!=null&&Transit.minutes(r.getString("Alle"))!=null,"Orario non valido");}return raw;
 }
 JSONObject rides(int b,String day,String code)throws Exception{String date=date(day);return (JSONObject)cached("rides|"+b+"|"+date+"|"+code,60000,()->{String stop=code==null?null:exactStop(request(b,day,"&action=stops&q="+Transit.enc(Transit.id(code))),code);JSONObject raw=request(b,day,stop==null?"":"&stop="+stop);if(code!=null)Transit.require(code.equals(raw.getJSONObject("FermataSelezionata").getString("Codice")),"Codice fermata non confermato");return validateList(raw,b,date,stop);});}
 List<RideHistory.Row> history(int b,String date)throws Exception{RideHistory.date(date);return (List<RideHistory.Row>)cached("history|"+b+"|"+date,60000,()->RideHistory.parse(Transit.get(RideHistory.BASE+"corsesopp?param1="+BASINS[b]+"&param2="+date,null),BASINS[b],date,Transit::clean));}
 JSONObject historyRoute(int b,String date,String id)throws Exception{RideHistory.date(date);return (JSONObject)cached("history-route|"+b+"|"+date+"|"+hash(id),60000,()->validateRoute(new JSONObject(Transit.get(RideHistory.BASE+"CorseHistoryData.ashx?action=route&basin="+BASINS[b]+"&ride="+id+"&date="+date,null))));}
 static JSONObject validateRoute(JSONObject d)throws Exception{Transit.require(Boolean.TRUE.equals(d.get("Disponibile"))&&d.get("TrattoVerificato") instanceof Boolean,"Percorso non disponibile");JSONArray rows=d.getJSONArray("Fermate");Set<Integer> seen=new HashSet<>();for(int i=0;i<rows.length();i++){JSONObject s=rows.getJSONObject(i);Transit.require(seen.add(s.getInt("Ordine"))&&s.get("Nome") instanceof String&&s.get("Orario") instanceof String&&s.get("NonGarantita") instanceof Boolean,"Fermate non riconosciute");}return d;}
 JSONObject route(int b,String day,String id)throws Exception{String date=date(day);return (JSONObject)cached("route|"+b+"|"+date+"|"+hash(id),60000,()->{Transit.require(date.equals(date(day)),"Giorno cambiato: aggiorna la ricerca");JSONObject d=request(b,day,"&action=route&ride="+id);Transit.require(date.equals(date(day)),"Giorno cambiato: aggiorna la ricerca");return validateRoute(d);});}
 static String child(Element e,String name){NodeList n=e.getElementsByTagName(name);return n.getLength()==0?"":n.item(0).getTextContent().trim();}
 static JSONArray rss(String xml)throws Exception{Transit.require(!java.util.regex.Pattern.compile("<!\\s*(DOCTYPE|ENTITY)",java.util.regex.Pattern.CASE_INSENSITIVE).matcher(xml).find(),"XML non ammesso");DocumentBuilderFactory f=DocumentBuilderFactory.newInstance();f.setExpandEntityReferences(false);Document doc=f.newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes(java.nio.charset.StandardCharsets.UTF_8)));Transit.require(doc.getDocumentElement().getTagName().equals("rss")&&doc.getElementsByTagName("channel").getLength()==1,"Feed non riconosciuto");JSONArray out=new JSONArray();NodeList items=doc.getElementsByTagName("item");Set<String> seen=new HashSet<>();for(int i=0;i<items.getLength()&&out.length()<100;i++){Element e=(Element)items.item(i);String url=child(e,"link"),title=android.text.Html.fromHtml(child(e,"title"),android.text.Html.FROM_HTML_MODE_LEGACY).toString(),date=child(e,"pubDate");if(!url.matches("https://www\\.startromagna\\.it/infobus/[a-zA-Z0-9%_-]+/?")||title.isEmpty()||!seen.add(url))continue;try{ZonedDateTime.parse(date,java.time.format.DateTimeFormatter.RFC_1123_DATE_TIME);}catch(Exception bad){continue;}out.put(Transit.obj("title",title,"url",url,"date",date));}Transit.require(out.length()>0||items.getLength()==0,"Feed non riconosciuto");return out;}
 JSONArray notices()throws Exception{return (JSONArray)cached("notices-rc8",300000,()->{try{return NoticeData.index(Transit.get(Transit.SRO+"/infobus/",null));}catch(Exception e){if(e instanceof Transit.RateLimited||String.valueOf(e.getMessage()).contains("HTTP 403"))throw e;JSONArray a=rss(Transit.get(Transit.SRO+"/infobus/feed/",null));for(int i=0;i<a.length();i++)a.getJSONObject(i).put("source","rss").put("status","recent");return a;}});}
 JSONObject notice(String raw)throws Exception{String u=NoticeData.url(raw);return (JSONObject)cached("notice|"+u,300000,()->NoticeData.detail(Transit.get(u,null),u));}

 static final class RiskResult {
  final String date;final List<RiskMatch.Ride> candidates=new ArrayList<>();boolean incomplete;final long at;
  RiskResult(String date){this.date=date;at=android.os.SystemClock.elapsedRealtime();}
  boolean fresh(){return date.equals(LocalDate.now(ZoneId.of("Europe/Rome")).toString())&&android.os.SystemClock.elapsedRealtime()-at<60000;}
  String status(){return incomplete?"Verifica corse non garantite parziale.":"";}
 }
 interface Candidate{boolean test(RiskMatch.Ride r);}
 RiskResult risk(int b,String day,String code,Candidate accept,java.util.function.BooleanSupplier alive)throws Exception{
  String expectedDate=date(day);JSONObject raw=rides(b,day,code);Transit.require(expectedDate.equals(raw.getString("Data"))&&expectedDate.equals(date(day)),"Giorno cambiato: aggiorna la ricerca");RiskResult result=new RiskResult(expectedDate);result.incomplete=raw.getInt("CorseNonVerificabili")>0;JSONArray rows=raw.getJSONArray("Corse");
  for(int i=0;i<rows.length();i++){JSONObject r=rows.getJSONObject(i);RiskMatch.Ride ride=new RiskMatch.Ride(r.getString("Id"),r.getString("Linea"),r.getString("Destinazione"),RiskMatch.minute(r.getString("Dalle")),RiskMatch.minute(r.getString("Alle")));ride.partial=r.getBoolean("Parziale");if(accept.test(ride))result.candidates.add(ride);}
  if(result.candidates.size()>4)result.incomplete=true;for(int i=0;i<Math.min(4,result.candidates.size());i++){if(!alive.getAsBoolean()||!expectedDate.equals(date(day)))throw new IOException("Ricerca superata o giorno cambiato");RiskMatch.Ride ride=result.candidates.get(i);try{JSONObject d=route(b,day,ride.id);ride.verified=RiskMatch.detailVerified(d.getBoolean("TrattoVerificato"),d.opt("TrattoParziale") instanceof Boolean?(Boolean)d.opt("TrattoParziale"):null,ride.partial);if(!ride.verified)result.incomplete=true;JSONArray nodes=d.getJSONArray("Fermate");List<JSONObject> ordered=new ArrayList<>();for(int j=0;j<nodes.length();j++)ordered.add(nodes.getJSONObject(j));ordered.sort(Comparator.comparingInt(x->x.optInt("Ordine")));List<RiskMatch.Stop> stops=new ArrayList<>();for(JSONObject n:ordered)stops.add(new RiskMatch.Stop(n.optString("Codice"),RiskMatch.minute(n.optString("Orario")),n.getBoolean("NonGarantita")));ride.stops=stops;}catch(Exception e){result.incomplete=true;if(e instanceof Transit.RateLimited||String.valueOf(e.getMessage()).contains("HTTP 403"))break;}}
  Transit.require(alive.getAsBoolean()&&expectedDate.equals(date(day)),"Ricerca superata o giorno cambiato");return result;
 }
 RiskResult stopRisk(int b,String stop,JSONArray rows,java.util.function.BooleanSupplier alive)throws Exception{return risk(b,"today",stop,r->{for(int i=0;i<rows.length();i++){JSONObject a=rows.optJSONObject(i);if(a==null)continue;int t=RiskMatch.minute(a.optString("scheduledTime"));if(RiskMatch.line(a.optString("line"),r.line)&&(t<0||t>=r.start&&t<=r.end))return true;}return false;},alive);}
 static String arrivalRisk(RiskResult r,JSONObject item,String code,JSONArray rows){if(r==null||!r.fresh()||r.incomplete||item.optString("status").equals("cancelled"))return "";int t=RiskMatch.minute(item.optString("scheduledTime"));int same=0,matches=0;for(int i=0;i<rows.length();i++){JSONObject a=rows.optJSONObject(i);if(a!=null&&RiskMatch.line(a.optString("line"),item.optString("line"))&&RiskMatch.label(a.optString("destination")).equals(RiskMatch.label(item.optString("destination")))&&RiskMatch.minute(a.optString("scheduledTime"))==t)same++;}for(RiskMatch.Ride x:r.candidates)if(RiskMatch.arrival(item.optString("line"),item.optString("destination"),t,code,x))matches++;return same==1&&matches==1?"Possibile corsa non garantita · orario e fermata corrispondenti":"";}
}
