package it.romagnalive.app;

import java.io.IOException;
import java.util.*;
import org.json.*;

/** Inert HTML observation parser; never interprets a stop as a live GPS position. */
final class Occupancy {
    static final String PATH = "/CapienzaAutobusTempoReale/";
    private static List<HtmlTree.Node> children(HtmlTree.Node node, String tag) {
        List<HtmlTree.Node> out = new ArrayList<>();
        for (HtmlTree.Node child : node.children) if (tag.equals(child.tag)) out.add(child);
        return out;
    }
    private static void images(HtmlTree.Node node, List<HtmlTree.Node> out) {
        for (HtmlTree.Node child : node.children) {
            if (child.tag.equals("img") || child.tag.endsWith(":img")) out.add(child);
            images(child, out);
        }
    }
    static JSONObject parse(String html) throws Exception {
        String fragment=OccupancyRules.tableHtml(html);
        Transit.require(fragment!=null,"Tabella capienza non riconosciuta");
        HtmlTree.Node table = Transit.tree(fragment).byId("GridView1");
        Transit.require(table != null && "table".equals(table.tag), "Tabella capienza non riconosciuta");
        List<HtmlTree.Node> heads = children(table, "thead"), bodies = children(table, "tbody");
        Transit.require(heads.size() == 1 && bodies.size() == 1, "Tabella capienza non riconosciuta");
        List<HtmlTree.Node> headerRows = children(heads.get(0), "tr");
        Transit.require(headerRows.size() == 1, "Colonne capienza non riconosciute");
        List<String> headers = new ArrayList<>();
        for (HtmlTree.Node cell : children(headerRows.get(0), "th")) headers.add(cell.text());
        Transit.require(headers.equals(Arrays.asList("Area", "Linea", "Fermata", "Codice Fermata", "Veicolo", "Livello", "Data")), "Colonne capienza non riconosciute");
        List<JSONObject> result = new ArrayList<>(); int bad = 0;
        for (HtmlTree.Node row : children(bodies.get(0), "tr")) {
            List<HtmlTree.Node> cells = children(row, "td");
            if (cells.size() != 7) { bad++; continue; }
            String[] v = new String[7]; for (int i=0;i<7;i++) v[i]=cells.get(i).text();
            int b = Arrays.asList(Transit.NAMES).indexOf(v[0]);
            Long at = OccupancyRules.observedAt(v[6]); List<HtmlTree.Node> images = new ArrayList<>();
            images(cells.get(5), images);
            if (b<0 || v[1].isEmpty() || v[2].isEmpty() || at==null) { bad++; continue; }
            String stop, vehicle;
            try { stop=Transit.id(v[3]); vehicle=Transit.id(v[4]); } catch (IOException e) { bad++; continue; }
            String level = images.size()==1 ? OccupancyRules.level(images.get(0).attr("src")) : "unknown"; if (level.equals("unknown")) bad++;
            result.add(Transit.obj("basin",Transit.BASINS[b],"line",v[1],"stopName",v[2],"stopId",stop,"vehicleId",vehicle,"level",level,"observedAt",at,"sourceTime",v[6]));
        }
        Transit.require(!result.isEmpty() || bad==0,"Rilevazioni capienza non riconosciute");
        result.sort((a,b)->Long.compare(b.optLong("observedAt"),a.optLong("observedAt")));
        return Transit.obj("data",new JSONArray(result),"state",bad>0?"partial":result.isEmpty()?"empty":"ok");
    }
    static JSONObject fetch() throws Exception { return parse(Transit.get(Transit.RT+PATH,null)); }
}
