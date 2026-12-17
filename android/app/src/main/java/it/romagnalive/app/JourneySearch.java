package it.romagnalive.app;

import java.util.*;

/** Bounded, dependency-free search over validated service-day events. */
final class JourneySearch {
    static final class Trip {
        final String route;
        final int[][] events;
        Trip(String route, int[][] events) { this.route = route; this.events = events; }
    }
    static final class Leg {
        final Trip trip;
        final int from, to;
        Leg(Trip trip, int from, int to) { this.trip = trip; this.from = from; this.to = to; }
        int departure() { return trip.events[from][2]; }
        int arrival() { return trip.events[to][1]; }
        int fromStop() { return trip.events[from][0]; }
        int toStop() { return trip.events[to][0]; }
        List<Object> key() { return Arrays.asList(trip.route, fromStop(), toStop(), departure(), arrival()); }
    }
    private static final class Board {
        final Trip trip;
        final int index, departure;
        Board(Trip trip, int index) { this.trip = trip; this.index = index; departure = trip.events[index][2]; }
    }
    private static int destination(Trip trip, int start, int to) {
        for (int i = start + 1; i < trip.events.length; i++) if (trip.events[i][0] == to) return i;
        return -1;
    }
    private static int lower(List<Board> rows, int time) {
        int lo = 0, hi = rows.size();
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (rows.get(mid).departure < time) lo = mid + 1; else hi = mid; }
        return lo;
    }
    private static boolean add(List<List<Leg>> out, Set<List<List<Object>>> seen, Leg... legs) {
        List<List<Object>> key = new ArrayList<>();
        for (Leg leg : legs) key.add(leg.key());
        if (seen.add(key)) {out.add(Arrays.asList(legs));return true;}return false;
    }
    static List<List<Leg>> frontier(List<List<Leg>> out) {
        out.sort(Comparator.comparingInt((List<Leg> r) -> r.get(r.size()-1).arrival())
                .thenComparingInt(List::size).thenComparingInt(r -> -r.get(0).departure()));
        int[] best = {Integer.MIN_VALUE,Integer.MIN_VALUE,Integer.MIN_VALUE};
        List<List<Leg>> kept = new ArrayList<>();
        for (int i=0;i<out.size();) {
            List<Leg> a=out.get(i); int n=a.size(), dep=a.get(0).departure(), arr=a.get(n-1).arrival(), end=i+1;
            while(end<out.size()){List<Leg> b=out.get(end);if(b.size()!=n||b.get(0).departure()!=dep||b.get(n-1).arrival()!=arr)break;end++;}
            if(Math.max(best[1],n==2?best[2]:Integer.MIN_VALUE)<dep)kept.addAll(out.subList(i,end));
            best[n]=Math.max(best[n],dep);i=end;
        }
        return kept;
    }
    static List<List<Leg>> find(List<Trip> trips, int from, int to, int after) { return find(trips,from,to,after,6); }
    static List<List<Leg>> find(List<Trip> trips, int from, int to, int after,int limit) {
        List<List<Leg>> out = new ArrayList<>();
        if (from < 0 || to < 0 || from == to) return out;
        Map<Integer,List<Board>> byStop = new HashMap<>();
        for (Trip trip : trips) for (int i = 0; i < trip.events.length - 1; i++)
            byStop.computeIfAbsent(trip.events[i][0], k -> new ArrayList<>()).add(new Board(trip, i));
        for (List<Board> rows : byStop.values()) rows.sort(Comparator.comparingInt(b -> b.departure));
        List<Board> starts = new ArrayList<>();
        List<Board> origin = byStop.getOrDefault(from, Collections.emptyList());
        for (int i = lower(origin, after); i < origin.size(); i++) {
            Board x = origin.get(i); if (x.departure > after + 180) break; starts.add(x);
        }
        Set<List<List<Object>>> seen = new HashSet<>();
        // Direct connections are independent of the transfer budget.
        for (Board x : starts) {
            int j = destination(x.trip, x.index, to);
            if (j >= 0) add(out, seen, new Leg(x.trip, x.index, j));
        }
        // Preserve all direct departures in the window; limit only transfer starts.
        if(starts.size()>100)starts=starts.subList(0,100);
        Map<Integer,List<Board>> onward=new HashMap<>();
        Map<Trip,Integer> lastTarget=new IdentityHashMap<>();
        for(Trip trip:trips){int last=-1;for(int i=0;i<trip.events.length;i++)if(trip.events[i][0]==to)last=i;lastTarget.put(trip,last);}
        for(Map.Entry<Integer,List<Board>> entry:byStop.entrySet())for(Board y:entry.getValue())if(y.index<lastTarget.get(y.trip))onward.computeIfAbsent(entry.getKey(), k->new ArrayList<>()).add(y);
        int budget = 150000, transfers=0;
        outer: for (Board x : starts) for (int j = x.index + 1; j < x.trip.events.length; j++) {
            int[] event = x.trip.events[j]; if (event[0] == to) break;
            List<Board> rows = onward.getOrDefault(event[0], Collections.emptyList());
            for (int n = lower(rows, event[1] + 3); n < rows.size() && rows.get(n).departure <= event[1] + 90; n++) {
                if (--budget < 0 || transfers >= 3000) break outer;
                Board y = rows.get(n); if (y.trip == x.trip) continue;
                int k = destination(y.trip, y.index, to);
                if (k >= 0 && add(out, seen, new Leg(x.trip, x.index, j), new Leg(y.trip, y.index, k))) transfers++;
            }
        }
        List<List<Leg>> kept=frontier(out);
        return kept.subList(0,Math.min(Math.max(1,Math.min(3000,limit)),kept.size()));
    }
}
