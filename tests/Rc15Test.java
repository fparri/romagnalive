package it.romagnalive.app;
import java.nio.file.*;
import java.util.*;
public class Rc15Test {
 static void check(boolean b){if(!b)throw new AssertionError();}
 static String read(Path p)throws Exception{return Files.readString(p);}
 public static void main(String[] args)throws Exception{
 String html="<h3>Zone Attraversate: 2</h3><table class='table_zone'><tr><th>Biglietti</th><th>Validità</th><th>Prezzo</th></tr><tr class='biglietti-di-corsa-semplice'><td><a href='/biglietti/test/'><strong>Categoria test</strong></a><br>Prodotto test</td><td>75 minuti</td><td>€ 12,34</td></tr></table>";
 FarePrices.Result r=FarePrices.parse(html,s->s);check(r.status.equals("ok")&&r.zones==2&&r.products.size()==1&&r.products.get(0).cents==1234);check(r.products.get(0).name.equals("Prodotto test"));check(r.products.get(0).url.equals(FarePrices.SOURCE+"/biglietti/test/"));check(FarePrices.parse("<h3>Nessun risultato per la tua ricerca</h3>",s->s).status.equals("not_found"));check(FarePrices.link("https://example.com/")==null);check(GtfsStops.parse("stop_id,stop_lat,stop_lon,location_type\n001,44,12,0\n002,44,12,1").keySet().equals(Collections.singleton("001")));
 String history="<main id='history-app' data-route-basin='Rimini' data-route-date='2026-12-16'><div class='result-summary'><p>0 corse non garantite</p></div><p class='empty-message'>Nessuna segnalazione trovata per questo bacino e questa data.</p></main>";check(RideHistory.parse(history,"Rimini","2026-12-16",s->s).isEmpty());
 System.out.println("RC15: 7 verifiche pure Java OK");
 if(args.length>0){Path p=Paths.get(args[0]);int n=0;int[] zones={1,1,2,2,3,3,5,0};for(int i=0;i<8;i++){r=FarePrices.parse(read(p.resolve("price-"+i+".html")),s->s);check(r.zones==zones[i]&&r.status.equals(i==7?"not_found":"ok"));n+=r.products.size();}check(n==48);System.out.println("Real prices: 8/8, 48 products");for(String b:new String[]{"fc","rn"}){int k=RideHistory.parse(read(p.resolve("hist-"+b+".html")),b.equals("fc")?"Forli-Cesena":"Rimini","2026-12-16",s->s).size();check(k==(b.equals("fc")?40:0));System.out.println("Real history "+b+": "+k);}for(int i=2;i<=3;i++)System.out.println("Real GTFS "+i+": "+GtfsStops.parse(read(p.resolve("gtfs-"+i+".csv"))).size());}
 }
}
