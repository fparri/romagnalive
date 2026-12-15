package it.romagnalive.app;
import java.nio.file.*;
import java.util.*;
public class OccupancyRulesTest {
 public static void main(String[] args)throws Exception {
  int count=0;
  for(String row:Files.readAllLines(Path.of(args[0]))) {
   if(row.startsWith("#"))continue;
   String[] p=row.split("\t");String actual=switch(p[0]){
    case "time"->String.valueOf(OccupancyRules.observedAt(p[1]));
    case "level"->OccupancyRules.level(p[1]);
    case "age"->OccupancyRules.age(1000,1000+Long.parseLong(p[1]));
    default->throw new AssertionError(row);
   };if(!actual.equals(p[2]))throw new AssertionError(row+" actual="+actual);count++;
  }
  String fixture=Files.readString(Path.of(args[0]).resolveSibling("occupancy.html"));
  String table=OccupancyRules.tableHtml("<input value=\""+"A".repeat(200000)+"\">"+fixture);
  if(table==null||!table.startsWith("<table")||table.contains("<input"))throw new AssertionError("table fragment");count++;
  if(OccupancyRules.tableHtml("<table id='other'></table>")!=null)throw new AssertionError("unknown table");count++;
  if(OccupancyRules.tableHtml(fixture+fixture)!=null)throw new AssertionError("duplicate table");count++;
  for(String[] c:new String[][]{{"9","9","true"},{"19","9","false"},{"90","9","false"},{"9","","true"},{"2 Forlì","2","false"}}){if(OccupancyRules.matchesLine(c[0],c[1])!=Boolean.parseBoolean(c[2]))throw new AssertionError(Arrays.toString(c));count++;}
  System.out.println(count+" verifiche capienza Java riuscite");
 }
}
