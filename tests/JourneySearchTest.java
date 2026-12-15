package it.romagnalive.app;
import java.util.*;

public final class JourneySearchTest {
    static int checks;
    static void check(boolean ok) { if (!ok) throw new AssertionError("check " + (checks+1)); checks++; }
    static JourneySearch.Trip trip(String route, int[]... events) { return new JourneySearch.Trip(route, events); }
    static int[] event(int stop, int minute) { return new int[]{stop,minute,minute}; }
    public static void main(String[] args) {
        List<JourneySearch.Trip> rows = new ArrayList<>();
        rows.add(trip("1",event(0,600),event(1,610)));
        rows.add(trip("2",event(1,615),event(2,625)));
        rows.add(trip("3",event(0,610),event(2,640)));
        rows.add(trip("3",event(0,610),event(2,640)));
        var result=JourneySearch.find(rows,0,2,590);
        check(result.size()==2);check(result.get(0).size()==2);check(result.get(0).get(1).arrival()==625);
        check(result.get(1).size()==1);check(JourneySearch.find(rows,0,2,700).isEmpty());
        check(JourneySearch.find(rows,0,0,590).isEmpty());
        // Force >150k eligible transfer checks before the final direct departure.
        rows.clear();
        for(int i=0;i<99;i++)rows.add(trip("A"+i,event(0,600),event(1,610)));
        for(int i=0;i<1600;i++)rows.add(trip("X"+i,event(1,615),event(3,625)));
        rows.add(trip("D",event(0,620),event(2,630)));
        result=JourneySearch.find(rows,0,2,590);
        check(result.size()==1);check(result.get(0).get(0).trip.route.equals("D"));
        // Same service day after midnight, and transfer minimum/maximum boundaries.
        rows.clear();rows.add(trip("A",event(0,1430),event(1,1440)));
        rows.add(trip("early",event(1,1442),event(2,1450)));
        rows.add(trip("B",event(1,1443),event(2,1460)));
        rows.add(trip("late",event(1,1531),event(2,1540)));
        result=JourneySearch.find(rows,0,2,1420);
        check(result.size()==1);check(result.get(0).get(1).departure()==1443);check(result.get(0).get(1).arrival()==1460);
        // User scenario: two useful arrivals, earlier departure to same arrival is dominated.
        rows.clear();rows.add(trip("9",event(0,994),event(1,1016)));rows.add(trip("9",event(0,1024),event(1,1047)));rows.add(trip("9",event(0,1054),event(1,1077)));rows.add(trip("9",event(1,1060),event(2,1098)));rows.add(trip("9",event(1,1090),event(2,1128)));
        result=JourneySearch.find(rows,0,2,983);check(result.size()==2);check(result.get(0).get(0).departure()==1024);check(result.get(1).get(0).departure()==1054);
        rows.clear();for(int i=0;i<110;i++)rows.add(trip("A"+i,event(0,600),event(1,610)));rows.add(trip("D",event(0,620),event(2,630)));check(JourneySearch.find(rows,0,2,590).get(0).get(0).trip.route.equals("D"));
        Random random=new Random(17);for(int run=0;run<50;run++){List<List<JourneySearch.Leg>> candidates=new ArrayList<>();for(int i=0;i<80;i++){int dep=600+random.nextInt(15),arr=650+random.nextInt(15);if(random.nextBoolean())candidates.add(List.of(new JourneySearch.Leg(trip("D",event(0,dep),event(2,arr)),0,1)));else candidates.add(List.of(new JourneySearch.Leg(trip("A",event(0,dep),event(1,620)),0,1),new JourneySearch.Leg(trip("B",event(1,630),event(2,arr)),0,1)));}Set<List<JourneySearch.Leg>> expected=new HashSet<>();for(var a:candidates){boolean dominated=false;for(var b:candidates){int ad=a.get(0).departure(),aa=a.get(a.size()-1).arrival(),bd=b.get(0).departure(),ba=b.get(b.size()-1).arrival();if(bd>=ad&&ba<=aa&&b.size()<=a.size()&&(bd>ad||ba<aa||b.size()<a.size())){dominated=true;break;}}if(!dominated)expected.add(a);}check(expected.equals(new HashSet<>(JourneySearch.frontier(candidates))));}
        System.out.println(checks+" verifiche JourneySearch Java riuscite");
    }
}
