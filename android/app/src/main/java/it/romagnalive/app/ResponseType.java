package it.romagnalive.app;

import java.net.URI;
import java.util.Locale;
import java.util.Arrays;

/** Media-type policy shared semantically with PHP. Schema checks remain mandatory. */
final class ResponseType {
    private ResponseType() {}

    static String family(String url, String body) {
        URI uri = URI.create(url);
        String path = uri.getPath();
        if (path.endsWith("/stops.txt")) return "csv";
        if (path.endsWith("/feed/")) return "xml";
        if (path.contains(".asmx/") || path.endsWith(".json") || path.endsWith("Data.ashx")) return "json";
        if (path.endsWith("/admin-ajax.php")) {
            String params = body == null ? uri.getRawQuery() : body;
            if (params != null) for (String part : params.split("&")) {
                if (part.equals("action=get_infobus_linea") || part.equals("action=get_zone_prezzi")) return "html";
            }
            return "json";
        }
        return "html";
    }

    static boolean accepts(String family, String header) {
        String mime = header == null ? "" : header.split(";", 2)[0].trim().toLowerCase(Locale.ROOT);
        switch (family) {
            case "json": return Arrays.asList("application/json", "text/json", "text/plain").contains(mime);
            case "html": return Arrays.asList("text/html", "application/xhtml+xml").contains(mime);
            case "xml": return Arrays.asList("application/rss+xml", "application/xml", "text/xml").contains(mime);
            case "csv": return Arrays.asList("text/csv", "text/plain", "application/octet-stream").contains(mime);
            default: return false;
        }
    }
}
