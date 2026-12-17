package it.romagnalive.app;

import java.text.Normalizer;
import java.util.*;

/** Stable relevance ranking; a line is matched as a whole identifier. */
final class StopSearch {
    static String normalize(String s) {
        return Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT).trim();
    }
    static boolean validPoint(double lat,double lon){return Double.isFinite(lat)&&Double.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat!=0||lon!=0);}
    static double distance(double lat,double lon,double otherLat,double otherLon){if(!validPoint(lat,lon)||!validPoint(otherLat,otherLon))return Double.POSITIVE_INFINITY;return Math.hypot((otherLat-lat)*110540,(otherLon-lon)*111320*Math.cos(Math.toRadians(lat)));}
    static boolean validCoordinates(double lat,double lon){return Double.isFinite(lat)&&Double.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;}
    static double distanceMeters(double lat,double lon,double otherLat,double otherLon){
        if(!validCoordinates(lat,lon)||!validPoint(otherLat,otherLon))return Double.POSITIVE_INFINITY;
        double a=Math.pow(Math.sin(Math.toRadians(otherLat-lat)/2),2)+Math.cos(Math.toRadians(lat))*Math.cos(Math.toRadians(otherLat))*Math.pow(Math.sin(Math.toRadians(otherLon-lon)/2),2);
        return 6371000*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,a))));
    }
    static int rank(String name, String id, Iterable<String> routes, String query) {
        String q=normalize(query), n=normalize(name), k=normalize(id);
        if(q.isEmpty())return 0;
        if(k.equals(q))return 0;
        if(n.equals(q))return 1;
        for(String route:routes)if(normalize(route).equals(q))return 2;
        if(n.startsWith(q))return 3;
        if(k.startsWith(q))return 4;
        if((n+" "+k).contains(q))return 5;
        String[] a=q.replaceAll("[^a-z0-9]+"," ").trim().split(" +"), b=n.replaceAll("[^a-z0-9]+"," ").trim().split(" +");
        if(a.length<2)return -1;for(String x:a){boolean found=false;for(String y:b)if(x.equals(y)||(x.matches("[a-z]+")&&y.matches("[a-z]+")&&(x.startsWith(y)||y.startsWith(x)))){found=true;break;}if(!found)return -1;}return 6;
    }
}
