package it.romagnalive.app;
import android.app.PendingIntent;import android.appwidget.*;import android.content.*;import android.widget.RemoteViews;import org.json.*;
public class FavoriteWidget extends AppWidgetProvider {
 @Override public void onUpdate(Context context,AppWidgetManager manager,int[] ids){update(context,manager,ids);}
 static void refresh(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);update(c,m,m.getAppWidgetIds(new ComponentName(c,FavoriteWidget.class)));}
 static void update(Context c,AppWidgetManager m,int[] ids){String label="Apri preferiti";int index=-1;try{JSONArray a=new JSONArray(c.getSharedPreferences("settings",Context.MODE_PRIVATE).getString("favorites","[]"));if(a.length()>0){label=a.getJSONObject(0).optString("alias",a.getJSONObject(0).optString("name"));index=0;}}catch(Exception ignored){}for(int id:ids){RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.favorite_widget);v.setTextViewText(R.id.widget_label,label);Intent i=new Intent(c,MainActivity.class).putExtra("favorite_index",index);v.setOnClickPendingIntent(R.id.widget_label,PendingIntent.getActivity(c,id,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));m.updateAppWidget(id,v);}}
}
