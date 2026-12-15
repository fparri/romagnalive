package it.romagnalive.app;

import java.time.*;
import java.time.format.*;
import java.util.*;
import java.util.regex.*;

/** Source timestamps and labels, testable using only JDK 17. */
final class OccupancyRules {
    // Restrict the tokenizer to the observed table; ASP.NET VIEWSTATE can be very large.
    static String tableHtml(String html) {
        Matcher start = Pattern.compile("<table\\b[^>]*\\bid\\s*=\\s*(?:\"GridView1\"|'GridView1')[^>]*>", Pattern.CASE_INSENSITIVE).matcher(html);
        if (!start.find()) return null;
        int from=start.start(), after=start.end();
        if (start.find()) return null;
        Matcher end=Pattern.compile("</table\\s*>",Pattern.CASE_INSENSITIVE).matcher(html);
        return end.find(after)?html.substring(from,end.end()):null;
    }
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/uuuu HH:mm:ss", Locale.ROOT).withResolverStyle(ResolverStyle.STRICT);
    static Long observedAt(String raw) {
        try {
            LocalDateTime time = LocalDateTime.parse(raw, DATE);
            List<ZoneOffset> offsets = ZoneId.of("Europe/Rome").getRules().getValidOffsets(time);
            return offsets.size() == 1 ? time.toEpochSecond(offsets.get(0)) : null;
        } catch (DateTimeException e) { return null; }
    }
    static String level(String src) {
        String path;
        try { path = java.net.URI.create(src.trim()).getRawPath(); }
        catch (IllegalArgumentException e) { return "unknown"; }
        if (path == null) return "unknown";
        return switch (path.substring(path.lastIndexOf('/')+1).toLowerCase(Locale.ROOT)) {
            case "stopcompleto.png" -> "full";
            case "checkednormale.png" -> "normal";
            case "cerchionondisp.png" -> "unavailable";
            default -> "unknown";
        };
    }
    static boolean matchesLine(String line, String selected) {
        return selected.isEmpty() || line.equalsIgnoreCase(selected);
    }
    static String age(long observed, long now) {
        long seconds = now-observed;
        return seconds<0?"future":seconds<=90?"recent":seconds<=300?"old":"stale";
    }
    static String label(String level) {
        return switch(level) {case "full"->"Completo"; case "normal"->"Normale"; case "unavailable"->"Non disponibile"; default->"Stato sconosciuto";};
    }
}
