package it.romagnalive.app;

import org.json.*;
import java.util.*;

/** Adapter for the observed JSON dataset; computation is in JourneySearch. */
final class Planner {
    static final class Result {
        final int arrival, changes, departure, transfer;
        final String text;
        final int[] minutes; final String[] routes;
        Result(int arrival, int changes, int departure, String text, int transfer, int[] minutes, String[] routes) {
            this.arrival = arrival; this.changes = changes; this.departure = departure;
            this.text = text; this.transfer = transfer;this.minutes=minutes;this.routes=routes;
        }
    }
    static String leg(JSONArray stops, JourneySearch.Leg l) throws Exception {
        return l.trip.route + " · " + Transit.time(l.departure()) + " " + stops.getJSONArray(l.fromStop()).getString(1)
                + " → " + Transit.time(l.arrival()) + " " + stops.getJSONArray(l.toStop()).getString(1);
    }
    static List<Result> find(JSONObject d, String from, String to, String date, int after) throws Exception {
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
        List<JourneySearch.Trip> active = new ArrayList<>();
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
            if (valid) active.add(new JourneySearch.Trip(raw.getString(0), parsed));
        }
        for (List<JourneySearch.Leg> legs : JourneySearch.find(active, f, t, after)) {
            JourneySearch.Leg first = legs.get(0), last = legs.get(legs.size()-1);
            boolean change = legs.size() == 2;
            out.add(new Result(last.arrival(), legs.size()-1, first.departure(),
                    leg(stops, first) + (change ? "\nCambio\n" + leg(stops, last) : ""),
                    change ? last.departure()-first.arrival() : 0,
                    change ? new int[]{first.arrival()-first.departure(),last.departure()-first.arrival(),last.arrival()-last.departure()} : new int[]{first.arrival()-first.departure()},
                    change ? new String[]{first.trip.route,last.trip.route} : new String[]{first.trip.route}));
        }
        return out;
    }
}
