package it.romagnalive.app;
import java.util.List;
public class MapMathTest{
 static int n=0;static void check(boolean b){if(!b)throw new AssertionError();n++;}
 public static void main(String[] args){double[] a=MapMath.project(new double[]{0,0},0);check(Math.abs(a[0]-128)<1e-8);check(Math.abs(a[1]-128)<1e-8);check(MapMath.valid(44,12));check(!MapMath.valid(90,12));check(!MapMath.valid(44,181));check(!MapMath.valid(Double.NaN,12));List<double[]> pts=List.of(new double[]{44.06,12.56},new double[]{44.02,12.62});double[] f=MapMath.fit(pts,400,300);for(double[] p:pts){double[] q=MapMath.project(p,(int)f[0]);check(Math.abs(q[0]-f[1])<=176);check(Math.abs(q[1]-f[2])<=126);}System.out.println("MapMath Java: "+n+" checks OK (synthetic)");}
}
