package it.romagnalive.app;
import java.util.*;
public final class StopSearchTest {
 public static void main(String[] args) throws Exception {
  int[] actual={StopSearch.rank("Via Roma","A009",List.of("19"),"A009"),StopSearch.rank("Forlì FS","B1",List.of(),"forli fs"),StopSearch.rank("Via Roma","A1",List.of("9"),"9"),StopSearch.rank("Via Roma","A1",List.of("19","90"),"9"),StopSearch.rank("Rimembranze 1","A00347",List.of("9"),"rimem"),StopSearch.rank("Centro","ABC1",List.of(),"abc"),StopSearch.rank("Via Roma","A1",List.of(),"roma"),StopSearch.rank("Via Roma","A1",List.of(),"")};
  if(!Arrays.equals(actual,new int[]{0,1,2,-1,3,4,5,0}))throw new AssertionError(Arrays.toString(actual));
  if(Math.abs(StopSearch.distance(44,12,44.001,12)-110.54)>0.01||Double.isFinite(StopSearch.distance(44,12,Double.NaN,12))||Double.isFinite(StopSearch.distance(44,12,0,0)))throw new AssertionError("distance");
  if(StopSearch.rank("Cimitero S. Piero In B.","13433",List.of(),"S. Piero in Bagno (Cimitero)")!=6)throw new AssertionError("abbreviations and word order");
  int nearby=0;
  for(String row:java.nio.file.Files.readAllLines(java.nio.file.Path.of("shared/fixtures/nearby-distance.tsv"))){if(row.startsWith("#")||row.isBlank())continue;String[] v=row.split("\t");double actualDistance=StopSearch.distanceMeters(Double.parseDouble(v[0]),Double.parseDouble(v[1]),Double.parseDouble(v[2]),Double.parseDouble(v[3]));String got=Double.isFinite(actualDistance)?Long.toString(Math.round(actualDistance)):"invalid";if(!got.equals(v[4]))throw new AssertionError(row+" got "+got);nearby++;}
  System.out.println(nearby+" fixture distanza Nearby Java riuscite");
  System.out.println((actual.length+3)+" verifiche StopSearch Java riuscite");
 }
}
