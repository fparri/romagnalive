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
            if(ArrivalDisplay.sortKey(f[0],num(f[3]),fresh)!=Integer.parseInt(f[13]))throw new AssertionError(row);
            count++;
        }
        System.out.println(count+" casi di presentazione Java OK (3 verifiche/caso)");
    }
}
