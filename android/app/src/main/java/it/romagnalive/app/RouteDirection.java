package it.romagnalive.app;

import java.text.Normalizer;
import java.util.Locale;

/** Conservative capolinea labels derived from an ordered scheduled variant. */
final class RouteDirection {
    private RouteDirection() {}

    static String normalize(String value) {
        if (value == null) return "";
        return Normalizer.normalize(value.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT);
    }

    static boolean known(String origin, String terminal) {
        return known(null, origin, null, terminal);
    }

    static boolean known(String originId, String origin, String terminalId, String terminal) {
        String from = normalize(origin), to = normalize(terminal);
        boolean sameStop = originId != null && !originId.trim().isEmpty()
                && terminalId != null && originId.trim().equals(terminalId.trim());
        return !sameStop && !from.isEmpty() && !to.isEmpty() && !from.equals(to);
    }

    static String label(String origin, String terminal, int sameTerminalVariants, String fallback) {
        return label(null, origin, null, terminal, sameTerminalVariants, fallback);
    }

    static String label(String originId, String origin, String terminalId, String terminal,
                        int sameTerminalVariants, String fallback) {
        if (!known(originId, origin, terminalId, terminal)) return fallback == null || fallback.trim().isEmpty()
                ? "Direzione non disponibile" : fallback;
        return "Verso " + terminal.trim() + (sameTerminalVariants > 1 ? " · da " + origin.trim() : "");
    }

    static String arrivalLabel(String terminal) {
        return terminal == null || terminal.trim().isEmpty() ? "" : "Verso " + terminal.trim();
    }
}
