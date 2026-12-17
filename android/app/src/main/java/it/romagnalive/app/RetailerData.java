package it.romagnalive.app;
import java.util.*;
import java.util.regex.*;
import org.json.*;

/** On-demand source, no disk cache; only plain text enters native views. */
final class RetailerData {
 private long next=0;private boolean blocked=false;
 static final String ENDPOINT=Transit.SRO+"/wp-admin/admin-ajax.php?action=get_punti_vendita_map";
 static String plain(String s){return android.text.Html.fromHtml(s,android.text.Html.FROM_HTML_MODE_LEGACY).toString().replaceAll("\\s+"," ").trim();}
 static List<JSONObject> parse(JSONObject raw,double lat,double lon,int radius)throws Exception{
  JSONArray markers=raw.getJSONObject("puntivendita").getJSONArray("markers");Transit.require(markers.length()<=5000,"Risposta troppo grande");List<JSONObject> out=new ArrayList<>();Set<String> seen=new HashSet<>();
  for(int i=0;i<markers.length();i++){JSONObject m=markers.getJSONObject(i);for(String k:new String[]{"titolo","infowindow","giorni_chiusura","abbonamenti"})Transit.require(m.get(k) instanceof String&&m.getString(k).length()<=65536,"Rivendita non riconosciuta");for(String k:new String[]{"stagionalita","traghetto"})Transit.require(m.get(k) instanceof Boolean,"Rivendita non riconosciuta");double a=m.getDouble("lat"),b=m.getDouble("lng");Transit.require(StopSearch.validPoint(a,b),"Coordinate rivendita non valide");String name=plain(m.getString("titolo"));Transit.require(!name.isEmpty(),"Nome rivendita assente");double distance=StopSearch.distanceMeters(lat,lon,a,b);if(distance>radius||!seen.add(name.toLowerCase(Locale.ROOT)+"|"+a+"|"+b))continue;
   String html=m.getString("infowindow").replaceAll("(?is)<(script|style|iframe)\\b[^>]*>.*?</\\1\\s*>",""),address="",hours="";Matcher p=Pattern.compile("<p\\b[^>]*>(.*?)</p\\s*>",Pattern.CASE_INSENSITIVE|Pattern.DOTALL).matcher(html);if(p.find())address=plain(p.group(1).replaceAll("(?i)<br\\s*/?>"," · "));Matcher h=Pattern.compile("Orari\\s+Apertura\\s*:\\s*(?:</strong>\\s*)?([^<]+)",Pattern.CASE_INSENSITIVE).matcher(html);if(h.find())hours=plain(h.group(1));out.add(Transit.obj("name",name,"lat",a,"lon",b,"address",address,"hours",hours,"closed",plain(m.getString("giorni_chiusura")),"subscription",plain(m.getString("abbonamenti")),"seasonal",m.getBoolean("stagionalita"),"ferry",m.getBoolean("traghetto"),"distance",Math.round(distance)));
  }out.sort(Comparator.comparingLong((JSONObject x)->x.optLong("distance")).thenComparing(x->x.optString("name")));return out;
 }
 List<JSONObject> search(double lat,double lon,int radius)throws Exception{
  Transit.require(StopSearch.validPoint(lat,lon)&&Arrays.asList(300,500,1000,2000,5000).contains(radius),"Centro o raggio non valido");long now=android.os.SystemClock.elapsedRealtime();Transit.require(!blocked&&now>=next,"Fonte non disponibile o limite richieste: attendere");next=now+1000;
  try{String center=String.format(Locale.ROOT,"(%.6f, %.6f)",lat,lon);return parse(new JSONObject(Transit.get(ENDPOINT+"&latlng="+Transit.enc(center)+"&radius="+radius,null)),lat,lon,radius);}catch(Transit.RateLimited e){next=android.os.SystemClock.elapsedRealtime()+e.delayMs;throw e;}catch(java.io.IOException e){if(String.valueOf(e.getMessage()).contains("HTTP 403"))blocked=true;throw e;}
 }
}
