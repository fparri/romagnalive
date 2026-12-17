package it.romagnalive.app;
import java.nio.file.*;
import java.util.*;
import java.util.function.UnaryOperator;
public class ArrivalHtmlTest {
 static int n;
 // Same tokenizer/semantic code as Android; desktop fixture decoder covers these synthetic entities only.
 static final UnaryOperator<String> DECODER=s->s.replace("&amp;","&").replace("&nbsp;"," ").replace("&lt;","<").replaceAll("[\\s\\u00a0]+"," ").trim();
 static void ck(boolean ok,String label){if(!ok)throw new AssertionError(label);n++;}
 static void reject(String html,String sid)throws Exception{try{ArrivalHtml.parse(html,sid,DECODER);throw new AssertionError("Expected rejection");}catch(java.io.IOException expected){n++;}}
 @SuppressWarnings("unchecked") static Map<String,Object> row(Map<String,Object> result){return ((List<Map<String,Object>>)result.get("data")).get(0);}
 public static void main(String[] args)throws Exception{
  String html=Files.readString(Path.of(args[0]));Map<String,Object> result=ArrivalHtml.parse(html,"A00149",DECODER),r=row(result);
  if(args.length>1){System.out.println(String.join("\t",Arrays.asList("state","sourceTime").stream().map(k->String.valueOf(result.get(k))).toArray(String[]::new)));for(String k:new String[]{"line","destination","scheduledTime","rawStatus","status","delayMinutes","predictedTime","waitMinutes","tripId","vehicleId"})System.out.println(k+"\t"+String.valueOf(r.get(k)));return;}
  ck(result.get("state").equals("ok"),"ok");ck(r.get("line").equals("124"),"line");ck(r.get("waitMinutes").equals(1),"wait");ck(r.get("tripId").equals("TEST1")&&r.get("vehicleId")==null,"optional ids");reject(html,"X");reject("<html>error</html>","A00149");
  ck(row(ArrivalHtml.parse(html.replace("Destinazione sintetica","Rimini &amp; Riccione"),"A00149",DECODER)).get("destination").equals("Rimini & Riccione"),"entities");
  ck(row(ArrivalHtml.parse(html.replace("Linea 124","Linea 124<script>FAKE</script>"),"A00149",DECODER)).get("line").equals("124"),"script inert");
  reject(html.replace("10:47","99:99"),"A00149");reject(html.replace("data-palina=\"A00149\"","data-palina=\"X\""),"A00149");
  ck(ArrivalHtml.parse("<input id='lbl_palina' value='A00149'><div class='current-time'>10:50</div><div class='mb-50'></div>","A00149",DECODER).get("state").equals("empty"),"empty");
  ck(ArrivalHtml.normal("00:02","23:58","delayed",1438).get("waitMinutes")==null,"midnight ambiguity");
  ck(ArrivalHtml.minutes("25:15")==1515,"GTFS extended hours");
  ck(ArrivalHtml.normal("09:13","In Orario","",548).get("waitMinutes")==null,"no inferred wait");
  // Shared tokenizer also handles occupancy and ordered InfoBus text; full Android adapters require JSON/SDK tests.
  Path dir=Path.of(args[0]).getParent();ck(HtmlTree.tree(Files.readString(dir.resolve("occupancy.html")),false,DECODER).byId("GridView1")!=null,"occupancy tree");
  ck(HtmlTree.tree(Files.readString(dir.resolve("rc8-notice-index.html")),true,DECODER).byId("sr-infobus-indice")!=null,"InfoBus tree");
  System.out.println(n+" Java HTML parser checks passed");
 }
}
