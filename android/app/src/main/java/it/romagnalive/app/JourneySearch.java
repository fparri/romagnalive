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
        final int from, to, walkBefore, walkAfter, transferWalk;
        Leg(Trip trip, int from, int to) { this(trip,from,to,0,0,0); }
        Leg(Trip trip,int from,int to,int walkBefore,int walkAfter,int transferWalk){this.trip=trip;this.from=from;this.to=to;this.walkBefore=walkBefore;this.walkAfter=walkAfter;this.transferWalk=transferWalk;}
        int journeyStart(){return departure()-walkBefore;}int journeyEnd(){return arrival()+walkAfter;}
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
    private static int destination(Trip trip,int start,Map<Integer,Integer> targets){int best=-1,time=Integer.MAX_VALUE;for(int i=start+1;i<trip.events.length;i++){Integer walk=targets.get(trip.events[i][0]);if(walk!=null&&trip.events[i][1]+walk<time){best=i;time=trip.events[i][1]+walk;}}return best;}
    static java.util.function.IntFunction<Map<Integer,Integer>> walkIndex(double[][] stops){Map<Integer,Map<Integer,Integer>> cache=new HashMap<>();Map<String,List<Integer>> grid=new HashMap<>();double cell=.005;for(int i=0;i<stops.length;i++){double[] p=stops[i];if(!valid(p))continue;String key=(int)Math.floor(p[0]/cell)+","+(int)Math.floor(p[1]/cell);grid.computeIfAbsent(key,k->new ArrayList<>()).add(i);}return i->cache.computeIfAbsent(i,k->{Map<Integer,Integer> out=new LinkedHashMap<>();out.put(k,0);double[] p=stops[k];if(!valid(p))return out;int lat=(int)Math.floor(p[0]/cell),lon=(int)Math.floor(p[1]/cell);List<double[]> near=new ArrayList<>();for(int x=lat-1;x<=lat+1;x++)for(int y=lon-1;y<=lon+1;y++)for(int n:grid.getOrDefault(x+","+y,Collections.emptyList())){if(n==k)continue;double[] q=stops[n];double d=distance(p,q);if(d<=300)near.add(new double[]{n,d});}near.sort(Comparator.comparingDouble((double[] a)->a[1]).thenComparingDouble(a->a[0]));for(int m=0;m<Math.min(8,near.size());m++){double[] a=near.get(m);out.put((int)a[0],Math.max(1,(int)Math.ceil(a[1]*1.4/60)));}return out;});}
    private static boolean valid(double[] p){return p!=null&&p.length==2&&Double.isFinite(p[0])&&Double.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180&&(p[0]!=0||p[1]!=0);}
    private static double distance(double[] p,double[] q){double r=Math.PI/180,a=Math.pow(Math.sin((q[0]-p[0])*r/2),2)+Math.cos(p[0]*r)*Math.cos(q[0]*r)*Math.pow(Math.sin((q[1]-p[1])*r/2),2);return 6371000*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,a))));}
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
        out.sort(Comparator.comparingInt((List<Leg> r) -> r.get(r.size()-1).journeyEnd())
                .thenComparingInt(List::size).thenComparingInt(r -> -r.get(0).journeyStart()));
        int[] best = {Integer.MIN_VALUE,Integer.MIN_VALUE,Integer.MIN_VALUE};
        List<List<Leg>> kept = new ArrayList<>();
        for (int i=0;i<out.size();) {
            List<Leg> a=out.get(i); int n=a.size(), dep=a.get(0).journeyStart(), arr=a.get(n-1).journeyEnd(), end=i+1;
            while(end<out.size()){List<Leg> b=out.get(end);if(b.size()!=n||b.get(0).journeyStart()!=dep||b.get(n-1).journeyEnd()!=arr)break;end++;}
            if(Math.max(best[1],n==2?best[2]:Integer.MIN_VALUE)<dep)kept.addAll(out.subList(i,end));
            best[n]=Math.max(best[n],dep);i=end;
        }
        return kept;
    }
    static List<List<Leg>> find(List<Trip> trips, int from, int to, int after) { return find(trips,from,to,after,6); }
    static List<List<Leg>> find(List<Trip> trips, int from, int to, int after,int limit) {return find(trips,from,to,after,limit,180,i->Collections.singletonMap(i,0));}
    static List<List<Leg>> find(List<Trip> trips,int from,int to,int after,int limit,int window,java.util.function.IntFunction<Map<Integer,Integer>> near){
        List<List<Leg>> out = new ArrayList<>();
        if (from < 0 || to < 0 || from == to) return out;
        Map<Integer,Integer> origins=near.apply(from),targets=near.apply(to);
        Map<Integer,List<Board>> byStop = new HashMap<>();
        for (Trip trip : trips) for (int i = 0; i < trip.events.length - 1; i++)
            byStop.computeIfAbsent(trip.events[i][0], k -> new ArrayList<>()).add(new Board(trip, i));
        for (List<Board> rows : byStop.values()) rows.sort(Comparator.comparingInt(b -> b.departure));
        List<Board> starts = new ArrayList<>();
        for(Map.Entry<Integer,Integer> entry:origins.entrySet()){List<Board> origin=byStop.getOrDefault(entry.getKey(),Collections.emptyList());int walk=entry.getValue();for(int i=lower(origin,after+walk);i<origin.size();i++){Board x=origin.get(i);if(x.departure-walk>after+window)break;starts.add(x);}}starts.sort(Comparator.comparingInt(x->x.departure-origins.get(x.trip.events[x.index][0])));
        Set<List<List<Object>>> seen = new HashSet<>();
        // Direct connections are independent of the transfer budget.
        for (Board x : starts) {
            int j=destination(x.trip,x.index,targets);
            if(j>=0)add(out,seen,new Leg(x.trip,x.index,j,origins.get(x.trip.events[x.index][0]),targets.get(x.trip.events[j][0]),0));
        }
        // Preserve all direct departures in the window; limit only transfer starts.
        if(starts.size()>100)starts=starts.subList(0,100);
        Map<Integer,List<Board>> onward=new HashMap<>();
        Map<Trip,Integer> lastTarget=new IdentityHashMap<>();
        for(Trip trip:trips){int last=-1;for(int i=0;i<trip.events.length;i++)if(targets.containsKey(trip.events[i][0]))last=i;lastTarget.put(trip,last);}
        for(Map.Entry<Integer,List<Board>> entry:byStop.entrySet())for(Board y:entry.getValue())if(y.index<lastTarget.get(y.trip))onward.computeIfAbsent(entry.getKey(), k->new ArrayList<>()).add(y);
        int budget = 150000, transfers=0;
        outer: for (Board x : starts) for (int j = x.index + 1; j < x.trip.events.length; j++) {
            int[] event = x.trip.events[j]; if (targets.containsKey(event[0])) break;
            for(Map.Entry<Integer,Integer> entry:near.apply(event[0]).entrySet()){int walk=entry.getValue();List<Board> rows = onward.getOrDefault(entry.getKey(), Collections.emptyList());
            for (int n = lower(rows, event[1] + 3 + walk); n < rows.size() && rows.get(n).departure <= event[1] + 90; n++) {
                if (--budget < 0 || transfers >= 3000) break outer;
                Board y = rows.get(n); if (y.trip == x.trip) continue;
                int k=destination(y.trip,y.index,targets);
                if(k>=0&&add(out,seen,new Leg(x.trip,x.index,j,origins.get(x.trip.events[x.index][0]),0,0),new Leg(y.trip,y.index,k,0,targets.get(y.trip.events[k][0]),walk)))transfers++;
            }}
        }
        List<List<Leg>> kept=frontier(out);
        return kept.subList(0,Math.min(Math.max(1,Math.min(3000,limit)),kept.size()));
    }
}
