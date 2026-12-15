package it.romagnalive.app;
import java.util.List;
/** Web Mercator, in 256 pixel logical tiles. No network. */
final class MapMath {
 static final double LIMIT=85.05112878;
 static boolean valid(double lat,double lon){return Double.isFinite(lat)&&Double.isFinite(lon)&&Math.abs(lat)<=LIMIT&&Math.abs(lon)<=180;}
 static double[] project(double[] p,int z){double n=256.0*(1<<z),r=Math.toRadians(p[0]);return new double[]{(p[1]+180)/360*n,(1-Math.log(Math.tan(Math.PI/4+r/2))/Math.PI)/2*n};}
 static double[] fit(List<double[]> p,double w,double h){for(int z=18;z>=3;z--){double l=Double.POSITIVE_INFINITY,r=Double.NEGATIVE_INFINITY,t=l,b=r;for(double[] q:p){double[] a=project(q,z);l=Math.min(l,a[0]);r=Math.max(r,a[0]);t=Math.min(t,a[1]);b=Math.max(b,a[1]);}if(z==3||r-l<=w-48&&b-t<=h-48)return new double[]{z,(l+r)/2,(t+b)/2};}throw new IllegalArgumentException();}
}
