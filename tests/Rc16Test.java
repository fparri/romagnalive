package it.romagnalive.app;
import java.nio.file.*;
import java.util.*;
public class Rc16Test {
    static int n;
    static void ck(boolean ok,String label){if(!ok)throw new AssertionError(label);n++;}
    public static void main(String[] args)throws Exception{
        for(String row:Files.readAllLines(Path.of("shared/fixtures/response-types.tsv"))){String[] a=row.split("\t",-1);ck(ResponseType.family(a[0],a[1].equals("-")?null:a[1]).equals(a[2]),a[0]);ck(ResponseType.accepts(a[2],a[3].equals("-")?null:a[3])==a[4].equals("1"),a[3]);}
        ck(GtfsStops.parse("stop_id,stop_lat,stop_lon,location_type\nA,44,12,\nB,44,12,0\nC,44,12,1\nD,99,12,0").keySet().equals(new HashSet<>(Arrays.asList("A","B"))),"GTFS optional type");
        ck(GtfsStops.parse("stop_id,stop_lat,stop_lon\nA,44,12").containsKey("A"),"GTFS absent type");
        String html=Files.readString(Path.of("shared/fixtures/arrivals.html"));
        for(String h:new String[]{html.replace("Destinazione sintetica",""),html.replace("<div class=\"bus-destination\">Destinazione sintetica</div>","")}){
            Map<String,Object> r=ArrivalHtml.parse(h,"A00149",ArrivalHtmlTest.DECODER);
            List<?> rows=(List<?>)r.get("data");ck(rows.size()==1&&"".equals(((Map<?,?>)rows.get(0)).get("destination"))&&"ok".equals(r.get("state")),"optional destination");
        }
        ck(!RouteDirection.known("A","Origine","A","Altro nome"),"circular ID");
        ck(!RouteDirection.known("A","Origine","B","origine"),"circular name");
        ck(!ArrivalDisplay.fresh(1000,"ok",true),"failed snapshot stale");
        System.out.println(n+" verifiche RC16 Java OK");
    }
}
