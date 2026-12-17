package it.romagnalive.app;

import org.json.*;
import java.util.*;

/** Adapter for the observed JSON dataset; computation is in JourneySearch. */
final class Planner {
    static final class Result {
        final int arrival, changes, departure, transfer;
        final String text;
        final int[] minutes; final String[] routes;final List<String> stopIds;final List<RiskMatch.Leg> riskLegs;
        Result(int arrival, int changes, int departure, String text, int transfer, int[] minutes, String[] routes,List<String> stopIds,List<RiskMatch.Leg> riskLegs) {
            this.arrival = arrival; this.changes = changes; this.departure = departure;
            this.text = text; this.transfer = transfer;this.minutes=minutes;this.routes=routes;this.stopIds=stopIds;this.riskLegs=riskLegs;
        }
    }
    static String leg(JSONArray stops, JourneySearch.Leg l) throws Exception {
        int[][] events = l.trip.events;
        String terminal = stops.getJSONArray(events[events.length - 1][0]).getString(1);
        return l.trip.route + (terminal.isEmpty()?"":" · verso " + terminal) + " · " + Transit.time(l.departure()) + " " + stops.getJSONArray(l.fromStop()).getString(1)
                + " → " + Transit.time(l.arrival()) + " " + stops.getJSONArray(l.toStop()).getString(1);
    }
    static List<Result> find(JSONObject d, String from, String to, String date, int after) throws Exception { return find(d,from,to,date,after,6); }
    static List<Result> find(JSONObject d, String from, String to, String date, int after,int limit) throws Exception {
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
        for (List<JourneySearch.Leg> legs : JourneySearch.find(active, f, t, after,limit)) {
            JourneySearch.Leg first = legs.get(0), last = legs.get(legs.size()-1);
            boolean change = legs.size() == 2;List<String> ids=new ArrayList<>();for(JourneySearch.Leg l:legs)for(int i=l.from;i<=l.to;i++)ids.add(stops.getJSONArray(l.trip.events[i][0]).getString(0));
            List<RiskMatch.Leg> riskLegs=new ArrayList<>();for(JourneySearch.Leg l:legs){List<String> codes=new ArrayList<>();for(int i=l.from;i<=l.to;i++)codes.add(stops.getJSONArray(l.trip.events[i][0]).getString(0));int[][] e=l.trip.events;RiskMatch.Leg risk=new RiskMatch.Leg(l.trip.route,l.departure(),l.arrival(),codes,stops.getJSONArray(e[0][0]).getString(0),stops.getJSONArray(e[e.length-1][0]).getString(0),e[0][2],e[e.length-1][1]);risk.unique=counts.getOrDefault(Arrays.deepToString(e),0)==1;risk.full=new ArrayList<>();risk.departures=new ArrayList<>();for(int[] event:e){risk.full.add(new RiskMatch.Stop(stops.getJSONArray(event[0]).getString(0),event[1],false));risk.departures.add(event[2]);}riskLegs.add(risk);}
            out.add(new Result(last.arrival(), legs.size()-1, first.departure(),
                    leg(stops, first) + (change ? "\nCambio\n" + leg(stops, last) : ""),
                    change ? last.departure()-first.arrival() : 0,
                    change ? new int[]{first.arrival()-first.departure(),last.departure()-first.arrival(),last.arrival()-last.departure()} : new int[]{first.arrival()-first.departure()},
                    change ? new String[]{first.trip.route,last.trip.route} : new String[]{first.trip.route},ids,riskLegs));
        }
        return out;
    }
    /** Search journeys arriving no later than the selected local service-day minute. */
    static List<Result> findArrivingBy(JSONObject d,String from,String to,String date,int arriveBy)throws Exception{
        Transit.require(arriveBy>=0&&arriveBy<2880,"Orario di arrivo non valido");
        List<Result> rows=new ArrayList<>(find(d,from,to,date,Math.max(0,arriveBy-180),3000));
        rows.removeIf(r->r.arrival>arriveBy);
        rows.sort(Comparator.comparingInt((Result r)->r.departure).reversed().thenComparingInt(r->r.arrival-r.departure));
        return rows.size()>6?new ArrayList<>(rows.subList(0,6)):rows;
    }

}
