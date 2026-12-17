package it.romagnalive.app;

import org.json.*;
import java.io.IOException;
import java.util.*;

/** Read-only official catalogs; no assumptions about aliases, routing or ticket prices. */
final class OfficialData {
    static final String BASE="https://servizi.startromagna.it/opendata/Opendata.asmx/";
    static final String[] FAMILIES={"stops","lines","localities","retailers","zones","matrix"};
    static final String[] LABELS={"Fermate e zone","Linee ufficiali","Località e zone","Rivendite","Zone tariffarie","Matrice zonale"};
    static final String[] OPERATIONS={"FERMATE","LINEE","LOCALITA","RIVENDITE","ZONE_TARIFFARIE","MATRICE_ZONALE"};
    static boolean allowed(String url){return url.startsWith(BASE)&&url.substring(BASE.length()).matches("(?:FERMATE|LINEE|LOCALITA|RIVENDITE|ZONE_TARIFFARIE)_(?:RN|RA|FC)_JSON|MATRICE_ZONALE_JSON");}
    static String url(int b,int family)throws IOException{
        Transit.require(b>=0&&b<3&&family>=0&&family<OPERATIONS.length,"Dataset non ammesso");
        return BASE+OPERATIONS[family]+(family==5?"":"_"+Transit.CODES[b].toUpperCase(Locale.ROOT))+"_JSON";
    }
    static String field(JSONObject row,String key,boolean required)throws Exception{
        if(!required&&row.isNull(key))return "";
        Object value=row.get(key);Transit.require(value instanceof String||value instanceof Integer||value instanceof Long,"Campo non valido");
        String s=value.toString().trim().replaceAll("\\s+"," ");Transit.require(s.length()<=500&&(!required||!s.isEmpty()),"Campo non valido");return s;
    }
    static String f(JSONObject row,String key)throws Exception{return field(row,key,true);}
    static String opt(JSONObject row,String key)throws Exception{return field(row,key,false);}
    static String join(String... values){StringJoiner out=new StringJoiner(" · ");for(String value:values)if(!value.isEmpty())out.add(value);return out.toString();}
    static JSONObject normalize(int b,int family,JSONArray input)throws Exception{
        Transit.require(b>=0&&b<3&&family>=0&&family<6&&input.length()<=30000,"Schema Open Data non riconosciuto");
        JSONArray rows=new JSONArray();int rejected=0;
        for(int i=0;i<input.length();i++)try{
            JSONObject r=input.getJSONObject(i),item;
            if(family<=2)Transit.require(f(r,"BACINO").equalsIgnoreCase(Transit.CODES[b]),"Bacino non valido");
            switch(family){
                case 0:item=Transit.obj("id",Transit.id(f(r,"PALINA_ID")),"title",f(r,"NOME"),"zone",f(r,"ZONA_TARIFFARIA"),"detail",f(r,"ZONA_TARIFFARIA"));break;
                case 1:String code=Transit.id(f(r,"LINEA_ID")),name=opt(r,"NOMEESTESO");item=Transit.obj("id",code,"title",name.isEmpty()?code:name,"detail",join(opt(r,"NOMEASCENDENTE"),opt(r,"NOMEDISCENDENTE"),opt(r,"COPERTURA"),opt(r,"AZIENDA")));break;
                case 2:item=Transit.obj("title",f(r,"LOCALITA"),"zone",f(r,"ZONA_TARIFFARIA"),"detail",f(r,"ZONA_TARIFFARIA"));break;
                case 3:String company=opt(r,"RagioneSociale");item=Transit.obj("title",company.isEmpty()?f(r,"Descrizione"):company,"detail",join(f(r,"Indirizzo"),opt(r,"Cap"),f(r,"Citta"),opt(r,"Provincia"),opt(r,"Descrizione")));break;
                case 4:item=Transit.obj("id",Transit.id(f(r,"Codice")),"title",f(r,"Nome"),"detail","Zona "+f(r,"Codice"));break;
                default:String origin=Transit.id(f(r,"CodiceOrigine")),dest=Transit.id(f(r,"CodiceDest")),zones=f(r,"NumZone");Transit.require(zones.matches("[0-9]{1,3}")&&Integer.parseInt(zones)>0,"Numero zone non valido");item=Transit.obj("origin",origin,"destination",dest,"title",f(r,"NomeOrigine")+" → "+f(r,"NomeDest"),"detail",origin+" → "+dest,"zones",Integer.parseInt(zones));
            }
            rows.put(item);
        }catch(Exception e){rejected++;}
        Transit.require(rows.length()>0||rejected==0,"Schema Open Data non riconosciuto");return Transit.obj("rows",rows,"rejected",rejected);
    }
    static JSONObject stopZone(JSONObject data,String id)throws Exception{JSONObject stops=data.getJSONObject("stops");if(stops.isNull(id))return Transit.obj("zone",null,"name",null);JSONArray row=stops.getJSONArray(id);Transit.require(row.length()==2,"Zona fermata non riconosciuta");return Transit.obj("zone",Transit.id(row.getString(0)),"name",row.getString(1));}
    static String noticeUrl(String href){if(href.startsWith("/infobus/"))href=Transit.SRO+href;return href.matches("https://www\\.startromagna\\.it/infobus/[a-zA-Z0-9%_-]+/?")?href:null;}
    static boolean heading(HtmlTree.Node n){if(n.tag.equals("h2")||n.tag.equals("h3"))return true;for(HtmlTree.Node c:n.children)if(heading(c))return true;return false;}
    static void collect(HtmlTree.Node n,boolean inside,Set<String> seen,JSONArray out)throws Exception{
        if(out.length()>=100)return;boolean h=inside||n.tag.equals("h2")||n.tag.equals("h3");
        if(n.tag.equals("a")&&(h||heading(n))){String url=noticeUrl(n.attr("href")),title=n.text();if(url!=null&&!title.isEmpty()&&seen.add(url.replaceFirst("/$","")))out.put(Transit.obj("title",title,"url",url));}
        for(HtmlTree.Node c:n.children)collect(c,h,seen,out);
    }
    static JSONArray archive(String html)throws Exception{JSONArray out=new JSONArray();collect(Transit.tree(html),false,new HashSet<>(),out);Transit.require(out.length()>0,"Archivio ufficiale non riconosciuto");return out;}
    private JSONArray archiveCache;private long archiveAt;
    JSONArray getArchive()throws Exception{long now=android.os.SystemClock.elapsedRealtime();if(archiveCache!=null&&now-archiveAt<300000)return archiveCache;Transit.require(!blocked&&now>=next,"Attendi prima di consultare un altro dataset");next=now+1000;try{archiveCache=archive(Transit.get(Transit.SRO+"/infobus/",null));archiveAt=now;return archiveCache;}catch(Transit.RateLimited e){next=now+e.delayMs;throw e;}catch(IOException e){if(e.getMessage()!=null&&e.getMessage().contains("HTTP 403"))blocked=true;throw e;}}
    private final Map<String,JSONObject> cache=new HashMap<>();private final Map<String,Long> fetched=new HashMap<>();private long next;private boolean blocked;
    JSONObject get(int b,int family)throws Exception{String url=url(b,family);long now=android.os.SystemClock.elapsedRealtime();if(cache.containsKey(url)&&now-fetched.get(url)<86400000)return cache.get(url);Transit.require(!blocked&&now>=next,"Attendi prima di consultare un altro dataset");next=now+1000;try{JSONObject data=normalize(b,family,new JSONArray(Transit.get(url,null)));cache.put(url,data);fetched.put(url,now);return data;}catch(Transit.RateLimited e){next=now+e.delayMs;throw e;}catch(IOException e){if(e.getMessage()!=null&&e.getMessage().contains("HTTP 403"))blocked=true;throw e;}}
}
