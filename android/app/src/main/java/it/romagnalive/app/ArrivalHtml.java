package it.romagnalive.app;
import java.io.IOException;
import java.util.*;
import java.util.regex.*;
import java.util.function.UnaryOperator;
import it.romagnalive.app.HtmlTree.Node;
import static it.romagnalive.app.HtmlTree.require;
/** Pure parser and semantic normalization for the generic arrivals source. */
final class ArrivalHtml {
 static Map<String,Object> map(Object... pairs){Map<String,Object> out=new LinkedHashMap<>();for(int i=0;i<pairs.length;i+=2)out.put((String)pairs[i],pairs[i+1]);return out;}
 static String nullable(String value){return value.isEmpty()?null:value;}
 static Integer minutes(String t){Matcher m=Pattern.compile("^(\\d{1,2}):([0-5]\\d)$").matcher(t);if(!m.matches()||Integer.parseInt(m.group(1))>47)return null;return Integer.parseInt(m.group(1))*60+Integer.parseInt(m.group(2));}
 static String time(int n){return String.format(Locale.ROOT,"%02d:%02d",n/60,n%60);}
 static Map<String,Object> normal(String scheduled,String raw,String classes,int now) {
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
    return map("scheduledTime",scheduled,"rawStatus",raw,"status",status,"delayMinutes",delay,
        "predictedTime",predicted==null?null:time(predicted),"waitMinutes",predicted!=null&&predicted>=now?predicted-now:null);
 }
 static Map<String,Object> parse(String html, String sid, UnaryOperator<String> decoder) throws IOException {
    Node root = HtmlTree.tree(html, true, decoder);
    Node pal = root.byId("lbl_palina"), clock = root.first("current-time");
    require(pal != null && sid.equals(pal.attr("value")) && clock != null, "Pagina fermata non riconosciuta");
    Matcher m = Pattern.compile("\\b(\\d{1,2}:\\d{2})\\b").matcher(clock.text());
    require(m.find(), "Orario pagina assente");
    Integer now = minutes(m.group(1));
    require(now != null && now < 1440, "Orario non valido");
    List<Node> cards = new ArrayList<>();
    root.collect("bus-card", cards);
    List<Map<String,Object>> data = new ArrayList<>();
    int bad = 0;
    for (Node card : cards) {
        Node header = card.first("bus-header"), destination = card.first("bus-destination");
        Node times = card.first("bus-times"), status = card.first("bus-status"), link = card.first("dettaglio-btn");
        if (header == null || header.span() == null || times == null || times.span() == null || status == null
                || minutes(times.span().text()) == null
                || (link != null && !link.attr("data-palina").isEmpty() && !sid.equals(link.attr("data-palina")))) {
            bad++;
            continue;
        }
        String line = header.span().text().replaceFirst("(?i)^(?:directions_bus\\s*)?(?:Linea\\s+)?", "").trim();
        if (line.isEmpty()) {
            bad++;
            continue;
        }
        Map<String,Object> arrival = normal(times.span().text(), status.text(), status.attr("class"), now);
        arrival.put("line", line);
        arrival.put("destination", destination == null ? "" : destination.text());
        arrival.put("tripId", nullable(link == null ? "" : link.attr("data-trip")));
        arrival.put("vehicleId", nullable(link == null ? "" : link.attr("data-vehicle")));
        data.add(arrival);
    }
    require(!data.isEmpty() || (bad == 0 && root.first("mb-50") != null), "Lista arrivi non riconosciuta");
    return map("data", data, "sourceTime", clock.text(), "state", bad > 0 ? "partial" : data.isEmpty() ? "empty" : "ok",
            "warnings", bad > 0 ? Collections.singletonList("Schede non leggibili: " + bad) : Collections.emptyList());
 }
}
