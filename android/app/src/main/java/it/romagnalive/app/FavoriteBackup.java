package it.romagnalive.app;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
/** Portable local backup; existing favorite metadata always wins on merge. */
final class FavoriteBackup {
 static final int MAX=1048576, LIMIT=500;
 static String text(Object value,int max,boolean required)throws IOException {
  if(value==null||value==JSONObject.NULL){if(!required)return "";throw new IOException("Testo mancante");}
  if(!(value instanceof String))throw new IOException("Testo non valido");String s=(String)value;
  if(s.length()>max||(required&&s.trim().isEmpty())||s.chars().anyMatch(c->c<32||c==127))throw new IOException("Testo non valido");return s;
 }
 static String id(Object value)throws IOException{return Transit.id(text(value,100,true));}
 static JSONObject clean(JSONObject s,boolean fromLocal)throws Exception{
  String basin=text(s.opt("basin"),20,true);Transit.require(Arrays.asList(Transit.BASINS).contains(basin),"Bacino non valido");
  JSONObject o=Transit.obj("basin",basin,"name",text(s.opt("name"),250,true));
  if(!s.isNull("station")){
   Transit.require(basin.equals("rimini"),"Bacino Metromare non valido");int index;
   if(fromLocal){Object station=s.get("station");Transit.require(station instanceof Number&&((Number)station).doubleValue()==((Number)station).intValue(),"Stazione non valida");index=((Number)station).intValue();}
   else index=Arrays.asList(Transit.METRO).indexOf(text(s.opt("station"),100,true));
   Transit.require(index>=0&&index<Transit.METRO.length,"Stazione non valida");o.put("station",fromLocal?Transit.METRO[index]:index);
  }else{
   o.put("stopId",id(s.opt("stopId")));o.put("targetId",s.isNull("targetId")?JSONObject.NULL:id(s.opt("targetId")));
   JSONArray routes=s.optJSONArray("routes");Transit.require(routes!=null&&routes.length()<=250,"Linee non valide");JSONArray r=new JSONArray();for(int i=0;i<routes.length();i++)r.put(id(routes.get(i)));o.put("routes",r);
   Object la=s.opt("lat"),lo=s.opt("lon");double lat=la instanceof Number?((Number)la).doubleValue():Double.NaN,lon=lo instanceof Number?((Number)lo).doubleValue():Double.NaN;
   boolean valid=Double.isFinite(lat)&&Double.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat!=0||lon!=0);o.put("lat",valid?lat:JSONObject.NULL);o.put("lon",valid?lon:JSONObject.NULL);
  }
  for(String key:new String[]{"alias","favoriteLine","favoriteDestination"}){String v=text(s.opt(key),key.equals("alias")?80:key.equals("favoriteLine")?100:250,false);if(!v.isEmpty())o.put(key,v);}return o;
 }
 static byte[] encode(JSONArray current)throws Exception{Transit.require(current.length()<=LIMIT,"Troppi preferiti");JSONArray rows=new JSONArray();for(int i=0;i<current.length();i++)rows.put(clean(current.getJSONObject(i),true));byte[] raw=Transit.obj("format","romagna-live-favorites","schemaVersion",1,"favorites",rows).toString(2).getBytes(StandardCharsets.UTF_8);Transit.require(raw.length<=MAX,"File troppo grande");return raw;}
 static JSONArray decode(InputStream input)throws Exception{ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] b=new byte[4096];int n;while((n=input.read(b))!=-1){Transit.require(out.size()+n<=MAX,"File troppo grande");out.write(b,0,n);}JSONObject d=new JSONObject(out.toString("UTF-8"));Transit.require("romagna-live-favorites".equals(d.opt("format"))&&d.opt("schemaVersion") instanceof Number&&((Number)d.opt("schemaVersion")).doubleValue()==1,"Formato non supportato");JSONArray rows=d.getJSONArray("favorites"),result=new JSONArray();Transit.require(rows.length()<=LIMIT,"Troppi preferiti");for(int i=0;i<rows.length();i++)result.put(clean(rows.getJSONObject(i),false));return result;}
 static String key(JSONObject s){return s.optString("basin")+":"+(s.isNull("station")?"stop:"+s.optString("stopId"):"metro:"+s.optInt("station"))+":"+s.optString("favoriteLine").trim().toLowerCase(Locale.ROOT)+":"+s.optString("favoriteDestination").trim().toLowerCase(Locale.ROOT);}
 static JSONArray merge(JSONArray current,JSONArray incoming)throws Exception{JSONArray out=new JSONArray();Set<String> seen=new HashSet<>();for(int i=0;i<current.length();i++){JSONObject s=current.getJSONObject(i);out.put(s);seen.add(key(s));}for(int i=0;i<incoming.length();i++){JSONObject s=incoming.getJSONObject(i);if(seen.add(key(s)))out.put(s);}Transit.require(out.length()<=LIMIT,"Troppi preferiti");return out;}
}
