package it.romagnalive.app;
import java.util.*;
public final class StopSearchTest {
 public static void main(String[] args) {
  int[] actual={StopSearch.rank("Via Roma","A009",List.of("19"),"A009"),StopSearch.rank("Forlì FS","B1",List.of(),"forli fs"),StopSearch.rank("Via Roma","A1",List.of("9"),"9"),StopSearch.rank("Via Roma","A1",List.of("19","90"),"9"),StopSearch.rank("Rimembranze 1","A00347",List.of("9"),"rimem"),StopSearch.rank("Centro","ABC1",List.of(),"abc"),StopSearch.rank("Via Roma","A1",List.of(),"roma"),StopSearch.rank("Via Roma","A1",List.of(),"")};
  if(!Arrays.equals(actual,new int[]{0,1,2,-1,3,4,5,0}))throw new AssertionError(Arrays.toString(actual));
  if(Math.abs(StopSearch.distance(44,12,44.001,12)-110.54)>0.01||Double.isFinite(StopSearch.distance(44,12,Double.NaN,12))||Double.isFinite(StopSearch.distance(44,12,0,0)))throw new AssertionError("distance");
  System.out.println((actual.length+3)+" verifiche StopSearch Java riuscite");
 }
}
