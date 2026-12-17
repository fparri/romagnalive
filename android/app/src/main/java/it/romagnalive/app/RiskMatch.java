package it.romagnalive.app;
import java.util.*;
import java.text.Normalizer;
import java.util.regex.*;

/** Pure conservative cross-source correlation; no equivalence between opaque IDs. */
final class RiskMatch {
 static String label(String s){return Normalizer.normalize(s==null?"":s,Normalizer.Form.NFD).replaceAll("\\p{M}","").toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+"," ").trim();}
 static boolean line(String a,String b){String x=label(a),y=label(b);if(x.isEmpty()||y.isEmpty())return false;if(x.equals(y))return true;Matcher m=Pattern.compile("^(\\d+[a-z]?) (cesena|forli|ravenna|rimini|cesenatico|fc extraurbano|extraurbano)$").matcher(y);return m.matches()&&x.equals(m.group(1));}
 static int minute(String s){Matcher m=Pattern.compile("^(\\d{1,2}):([0-5]\\d)$").matcher(s==null?"":s);return m.matches()&&Integer.parseInt(m.group(1))<=47?Integer.parseInt(m.group(1))*60+Integer.parseInt(m.group(2)):-1;}
 static final class Leg{final String route,firstId,lastId;final int departure,arrival,start,end;final List<String> stops;List<Stop> full=Collections.emptyList();List<Integer> departures=Collections.emptyList();boolean unique;Leg(String route,int departure,int arrival,List<String> stops,String firstId,String lastId,int start,int end){this.route=route;this.departure=departure;this.arrival=arrival;this.stops=stops;this.firstId=firstId;this.lastId=lastId;this.start=start;this.end=end;}}
 static final class Stop{final String code;final int time;final boolean affected;Stop(String code,int time,boolean affected){this.code=code;this.time=time;this.affected=affected;}}
 static final class Ride{final String id,line,to;final int start,end;List<Stop> stops=Collections.emptyList();boolean verified,partial;Ride(String id,String line,String to,int start,int end){this.id=id;this.line=line;this.to=to;this.start=start;this.end=end;}}
 static boolean detailVerified(boolean verified,Boolean partial,boolean expectedPartial){return verified&&(partial==null||partial==expectedPartial);}
 static boolean candidate(Leg l,Ride r){return (line(l.route,r.line)||technical(l))&&r.start>=0&&r.end>=0&&(r.partial?l.departure<=r.end&&l.arrival>=r.start:l.departure>=r.start&&l.arrival<=r.end);}
 static boolean technical(Leg l){return l.unique&&l.route.matches("(?i)(?:F\\d+|CE\\d+|FO\\d+|S[A-Z]?\\d+)[a-z]?");}
 static boolean fullMatch(Leg l,Ride r){if(!l.unique||l.full.size()!=r.stops.size())return false;for(int i=0;i<l.full.size();i++){Stop a=l.full.get(i),b=r.stops.get(i);if(!a.code.equals(b.code)||(a.time!=b.time&&l.departures.get(i)!=b.time))return false;}return true;}
 static boolean leg(Leg l,Ride r){if(!r.verified||!candidate(l,r)||l.stops.isEmpty()||r.stops.isEmpty()||(!l.full.isEmpty()&&!l.unique))return false;if(!line(l.route,r.line)&&!fullMatch(l,r))return false;Stop first=r.stops.get(0),last=r.stops.get(r.stops.size()-1);if(!first.code.equals(l.firstId)||!last.code.equals(l.lastId)||first.time!=l.start||last.time!=l.end)return false;int matches=0;for(int i=0;i<r.stops.size();i++){Stop p=r.stops.get(i);if(!p.code.equals(l.stops.get(0))||p.time!=l.departure)continue;int k=0;boolean affected=false;for(int j=i;j<r.stops.size();j++){Stop x=r.stops.get(j);affected|=x.affected;if(x.code.equals(l.stops.get(k)))k++;if(k==l.stops.size()){if(x.time==l.arrival&&affected)matches++;break;}}}return matches==1;}
 static boolean arrival(String line,String to,int time,String stop,Ride r){if(!r.verified||label(to).isEmpty()||label(r.to).isEmpty()||time<0||time>=1440||!line(line,r.line)||!label(to).equals(label(r.to)))return false;int n=0;for(Stop p:r.stops)if(p.code.equals(stop)&&p.time==time&&p.affected)n++;return n==1;}
}
