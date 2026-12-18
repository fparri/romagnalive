package it.romagnalive.app;

import org.json.*;
import java.util.*;

/** Adapter for the observed JSON dataset; computation is in JourneySearch. */
final class Planner {
    static final class Result {
        final int arrival, changes, departure, transfer;
        final String text; String serviceDate=""; int offset; boolean walking;
        int civilDeparture(){return departure+offset;}int civilArrival(){return arrival+offset;}
        final int[] minutes; final String[] routes;final List<String> stopIds;final List<RiskMatch.Leg> riskLegs;
        Result(int arrival, int changes, int departure, String text, int transfer, int[] minutes, String[] routes,List<String> stopIds,List<RiskMatch.Leg> riskLegs) {
            this.arrival = arrival; this.changes = changes; this.departure = departure;
            this.text = text; this.transfer = transfer;this.minutes=minutes;this.routes=routes;this.stopIds=stopIds;this.riskLegs=riskLegs;
        }
    }
    static String leg(JSONArray stops, JourneySearch.Leg l) throws Exception {
        int[][] events = l.trip.events;
        JSONArray first = stops.getJSONArray(events[0][0]);
        JSONArray last = stops.getJSONArray(events[events.length - 1][0]);
        String terminal = last.getString(1).trim();
        boolean known = RouteDirection.known(first.getString(0), first.getString(1), last.getString(0), terminal);
        return l.trip.route + (known ? " · verso " + terminal : "") + " · " + Transit.time(l.departure()) + " " + stops.getJSONArray(l.fromStop()).getString(1)
                + " → " + Transit.time(l.arrival()) + " " + stops.getJSONArray(l.toStop()).getString(1);
    }
    static List<Result> find(JSONObject d, String from, String to, String date, int after) throws Exception { return find(d,from,to,date,after,6); }
    static List<Result> find(JSONObject d, String from, String to, String date, int after,int limit) throws Exception {return find(d,from,to,date,after,limit,180,i->Collections.singletonMap(i,0));}
    static List<Result> find(JSONObject d,String from,String to,String date,int after,int limit,int window,java.util.function.IntFunction<Map<Integer,Integer>> near)throws Exception{
        JSONArray stops = d.getJSONArray("stops"), trips = d.getJSONArray("trips");
        JSONObject calendar = d.getJSONObject("calendar");
        Transit.require(trips.length() <= 150000, "Dataset planner troppo grande");
        int f = -1, t = -1;
        for (int i = 0; i < stops.length(); i++) {
            String key = stops.getJSONArray(i).getString(0);
            if (f < 0 && key.equals(from)) f = i;
            if (t < 0 && key.equals(to)) t = i;
        }
        List<Result> out = new ArrayList<>();
        if (f < 0 || t < 0 || f == t) return out;
        List<JourneySearch.Trip> active = new ArrayList<>();Map<String,Integer> counts=new HashMap<>();
        for (int i = 0; i < trips.length(); i++) {
            JSONArray raw = trips.getJSONArray(i);
            if (!Transit.runs(raw.getJSONArray(1), calendar, date)) continue;
            JSONArray events = raw.optJSONArray(2); if (events == null) continue;
            int[][] parsed = new int[events.length()][3];
            boolean valid = true; int prev = 0;
            for (int j = 0; j < events.length(); j++) {
                JSONArray e = events.optJSONArray(j);
                if (e == null || e.length() < 3) { valid = false; break; }
                int n = e.getInt(0), a = e.getInt(1), b = e.getInt(2);
                if (n < 0 || n >= stops.length() || a < prev || b < a || b >= 2880) { valid = false; break; }
                parsed[j] = new int[]{n,a,b}; prev = b;
            }
            if (valid&&parsed.length>0){active.add(new JourneySearch.Trip(raw.getString(0), parsed));String key=Arrays.deepToString(parsed);counts.put(key,counts.getOrDefault(key,0)+1);}
        }
        for (List<JourneySearch.Leg> legs : JourneySearch.find(active,f,t,after,limit,window,near)) {
            JourneySearch.Leg first = legs.get(0), last = legs.get(legs.size()-1);
            boolean change = legs.size() == 2;List<String> ids=new ArrayList<>();for(JourneySearch.Leg l:legs)for(int i=l.from;i<=l.to;i++)ids.add(stops.getJSONArray(l.trip.events[i][0]).getString(0));
            List<RiskMatch.Leg> riskLegs=new ArrayList<>();for(JourneySearch.Leg l:legs){List<String> codes=new ArrayList<>();for(int i=l.from;i<=l.to;i++)codes.add(stops.getJSONArray(l.trip.events[i][0]).getString(0));int[][] e=l.trip.events;RiskMatch.Leg risk=new RiskMatch.Leg(l.trip.route,l.departure(),l.arrival(),codes,stops.getJSONArray(e[0][0]).getString(0),stops.getJSONArray(e[e.length-1][0]).getString(0),e[0][2],e[e.length-1][1]);risk.unique=counts.getOrDefault(Arrays.deepToString(e),0)==1;risk.full=new ArrayList<>();risk.departures=new ArrayList<>();for(int[] event:e){risk.full.add(new RiskMatch.Stop(stops.getJSONArray(event[0]).getString(0),event[1],false));risk.departures.add(event[2]);}riskLegs.add(risk);}
            String detail=(first.walkBefore>0?"A piedi (stima) "+first.walkBefore+" min fino alla palina\n":"")+leg(stops,first)+(change?"\nCambio"+(last.transferWalk>0?" · cammino stimato "+last.transferWalk+" min":"")+"\n"+leg(stops,last):"")+(last.walkAfter>0?"\nA piedi (stima) "+last.walkAfter+" min fino alla destinazione":"");
            Result result=new Result(last.journeyEnd(), legs.size()-1, first.journeyStart(),detail,
                    change ? last.departure()-first.arrival() : 0,
                    change ? new int[]{first.arrival()-first.departure(),last.departure()-first.arrival(),last.arrival()-last.departure()} : new int[]{first.arrival()-first.departure()},
                    change ? new String[]{first.trip.route,last.trip.route} : new String[]{first.trip.route},ids,riskLegs);result.serviceDate=date;result.walking=first.walkBefore>0||last.walkAfter>0||last.transferWalk>0;out.add(result);
        }
        return out;
    }
    static String civilClock(int min){int day=Math.floorDiv(min,1440),m=Math.floorMod(min,1440);return Transit.time(m)+(day==0?"":day>0?" (+"+day+" g)":" ("+day+" g)");}
    static List<Result> civil(JSONObject d,String from,String to,String date,int minute,boolean arrive,boolean walking)throws Exception{Transit.require(minute>=0&&minute<1440,"Orario non valido");java.time.LocalDate day=java.time.LocalDate.parse(date,java.time.format.DateTimeFormatter.BASIC_ISO_DATE);java.time.ZoneId zone=java.time.ZoneId.of("Europe/Rome");java.time.Instant noon=day.atTime(12,0).toInstant(java.time.ZoneOffset.UTC);java.time.ZoneOffset firstOffset=zone.getRules().getOffset(noon.minusSeconds(36*3600));for(long h:new long[]{-12,12,36})Transit.require(firstOffset.equals(zone.getRules().getOffset(noon.plusSeconds(h*3600))),"Cambio ora legale/solare: conversione orari non verificata. Consulta gli orari ufficiali.");String previous=day.minusDays(1).format(java.time.format.DateTimeFormatter.BASIC_ISO_DATE);JSONArray stops=d.getJSONArray("stops"),trips=d.getJSONArray("trips");double[][] points=new double[stops.length()][2];for(int i=0;i<stops.length();i++){JSONArray a=stops.getJSONArray(i);points[i][0]=a.opt(2) instanceof Number?a.optDouble(2):Double.NaN;points[i][1]=a.opt(3) instanceof Number?a.optDouble(3):Double.NaN;}java.util.function.IntFunction<Map<Integer,Integer>> near=walking?JourneySearch.walkIndex(points):i->Collections.singletonMap(i,0);int latest=0;for(int i=0;i<trips.length();i++){JSONArray events=trips.getJSONArray(i).optJSONArray(2),last=events==null?null:events.optJSONArray(events.length()-1);if(last!=null)latest=Math.max(latest,last.optInt(2,0));}for(int k=0;k<(arrive?1:8);k++){int after=arrive?minute-180:minute+k*180;if(after>=1440)break;int window=arrive?180:Math.min(180,1439-after);List<Result> all=new ArrayList<>();for(int offset:new int[]{-1440,0}){if(offset!=0&&latest<after-offset)continue;int lo=Math.max(0,after-offset),hi=Math.min(2879,after+window-offset);if(lo>hi)continue;for(Result result:find(d,from,to,offset==0?date:previous,lo,3000,hi-lo,near)){result.offset=offset;if(result.civilDeparture()>=after&&result.civilDeparture()<=after+window&&(!arrive||result.civilArrival()<=minute))all.add(result);}}
        List<Result> kept=new ArrayList<>();for(Result a:all){boolean dominated=false;for(Result b:all)if(b.civilDeparture()>=a.civilDeparture()&&b.civilArrival()<=a.civilArrival()&&b.changes<=a.changes&&(b.civilDeparture()>a.civilDeparture()||b.civilArrival()<a.civilArrival()||b.changes<a.changes)){dominated=true;break;}if(!dominated)kept.add(a);}if(arrive)kept.sort(Comparator.comparingInt(Result::civilDeparture).reversed().thenComparingInt(a->a.arrival-a.departure));else kept.sort(Comparator.comparingInt(Result::civilArrival).thenComparingInt(a->a.changes).thenComparingInt(a->-a.civilDeparture()));if(!kept.isEmpty()||arrive)return kept.size()>6?new ArrayList<>(kept.subList(0,6)):kept;}return Collections.emptyList();}
    /** Search journeys arriving no later than the selected local service-day minute. */
    static List<Result> findArrivingBy(JSONObject d,String from,String to,String date,int arriveBy)throws Exception{
        Transit.require(arriveBy>=0&&arriveBy<2880,"Orario di arrivo non valido");
        List<Result> rows=new ArrayList<>(find(d,from,to,date,Math.max(0,arriveBy-180),3000));
        rows.removeIf(r->r.arrival>arriveBy);
        rows.sort(Comparator.comparingInt((Result r)->r.departure).reversed().thenComparingInt(r->r.arrival-r.departure));
        return rows.size()>6?new ArrayList<>(rows.subList(0,6)):rows;
    }

}
