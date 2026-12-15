package it.romagnalive.app;
import java.nio.file.*;
import java.util.*;

public final class ArrivalDisplayTest {
    static Integer num(String value){return value.isEmpty()?null:Integer.valueOf(value);}
    public static void main(String[] args)throws Exception {
        List<String> rows=Files.readAllLines(Path.of(args[0]));
        int count=0;
        for(String row:rows.subList(1,rows.size())) {
            String[] f=row.split("\\t",-1);
            boolean fresh=ArrivalDisplay.fresh(Long.parseLong(f[5]),f[6],Boolean.parseBoolean(f[7]));
            if(fresh!=Boolean.parseBoolean(f[8]))throw new AssertionError(row);
            ArrivalDisplay d=ArrivalDisplay.describe(f[0],f[1],num(f[2]),num(f[3]),f[4],fresh);
            if(!d.label.equals(f[9])||!d.tone.equals(f[10])||!d.eta.equals(f[11])||!d.note.equals(f[12]))throw new AssertionError(row);
            if(ArrivalDisplay.sortKey(f[0],num(f[3]),fresh,f[14],f[4],f[15])!=Integer.parseInt(f[13]))throw new AssertionError(row);
            count++;
        }
        if(ArrivalDisplay.sortKey("no_info",null,true,"15:32","","15:30")>=ArrivalDisplay.sortKey("early",21,true,"15:52","15:51","15:30"))throw new AssertionError("order screenshot");
        if(ArrivalDisplay.sortKey("no_info",null,true,"00:03","","23:58")!=5||ArrivalDisplay.sortKey("no_info",null,true,"24:03","","23:58")!=5||ArrivalDisplay.sortKey("no_info",null,true,"23:58","","00:03")!=-5)throw new AssertionError("midnight");
        if(ArrivalDisplay.sortKey("delayed",20,false,"09:26","09:28","09:08")!=18)throw new AssertionError("stale");
        if(!ArrivalDisplay.lineLabel("MetroMare").equals("M")||!ArrivalDisplay.lineLabel("9").equals("9"))throw new AssertionError("badge");
        System.out.println("7 ulteriori regressioni ordine / badge Java OK");
        List<String> filters=Files.readAllLines(Path.of(args[0]).resolveSibling("favorite-filter.tsv"));for(String row:filters.subList(1,filters.size())){String[] f=row.split("\\t",-1);if(ArrivalDisplay.matchesFavorite(f[0],f[1],f[2],f[3])!=Boolean.parseBoolean(f[4]))throw new AssertionError(row);}System.out.println((filters.size()-1)+" filtri preferiti Java OK");
        System.out.println(count+" casi di presentazione Java OK (3 verifiche/caso)");
    }
}
