package it.romagnalive.app;
import java.nio.file.*;
import java.util.*;
/** Fixture-level structural guards for occupancy and InfoBus source HTML. */
public final class HtmlSourceStructureTest {
 static void ok(boolean v,String m){if(!v)throw new AssertionError(m);}
 static HtmlTree.Node parse(String p)throws Exception{return HtmlTree.tree(Files.readString(Path.of(p)),true,s->s.replace("&#39;","'").replace("&#236;","ì").replace("&#242;","ò").replace("&#233;","é").replace("&#224;","à").replace("&#249;","ù").replace("&#8217;","’").replace("&amp;","&").replace("&nbsp;"," "));}
 static HtmlTree.Node tag(HtmlTree.Node n,String name){if(n==null)return null;if(name.equals(n.tag))return n;for(HtmlTree.Node c:n.children){HtmlTree.Node x=tag(c,name);if(x!=null)return x;}return null;}
 static List<HtmlTree.Node> children(HtmlTree.Node n,String tag){List<HtmlTree.Node> out=new ArrayList<>();for(HtmlTree.Node c:n.children)if(tag.equals(c.tag))out.add(c);return out;}
 public static void main(String[] args)throws Exception{
  HtmlTree.Node occupancy=parse("shared/fixtures/occupancy.html").byId("GridView1");ok(occupancy!=null,"occupancy table id");
  HtmlTree.Node head=tag(occupancy,"thead"),body=tag(occupancy,"tbody");ok(head!=null&&body!=null,"occupancy table sections");
  List<HtmlTree.Node> rows=children(body,"tr");ok(rows.size()==6,"occupancy row count");
  String[] expected={"Area","Linea","Fermata","Codice Fermata","Veicolo","Livello","Data"};List<HtmlTree.Node> hr=children(children(head,"tr").get(0),"th");ok(hr.size()==expected.length,"occupancy header width");for(int i=0;i<expected.length;i++)ok(expected[i].equals(hr.get(i).text().trim()),"occupancy header "+i);
  HtmlTree.Node index=parse("shared/fixtures/rc8-notice-index.html").byId("sr-infobus-indice");ok(index!=null,"InfoBus index root");List<HtmlTree.Node> groups=new ArrayList<>();for(HtmlTree.Node n:index.children)if(n.attr("data-sr-ib-group").equals("active")||n.attr("data-sr-ib-group").equals("upcoming"))groups.add(n);ok(groups.size()==2,"InfoBus active/upcoming groups");List<HtmlTree.Node> cards=new ArrayList<>();index.collect("sr-ib-card",cards);ok(cards.size()==3,"InfoBus card count");List<HtmlTree.Node> lineTags=new ArrayList<>();index.collect("span_linee",lineTags);ok(lineTags.size()==5,"InfoBus line labels");
  HtmlTree.Node detail=parse("shared/fixtures/rc8-notice-detail.html");ok(detail.byId("main")!=null,"InfoBus detail main");ok(detail.byId("main").first("archive_list")!=null,"InfoBus article container");ok(detail.byId("main").first("news_list")!=null,"InfoBus metadata");ok(detail.byId("main").first("mt-4")!=null,"InfoBus article body");
  System.out.println("occupancy + InfoBus HTML structure: 19 checks OK");
 }
}
