package it.romagnalive.app;

public final class RouteDirectionTest {
    static void ok(boolean value, String message) { if (!value) throw new AssertionError(message); }
    public static void main(String[] args) {
        ok(RouteDirection.known("Rimini FS", "Riccione FS"), "opposite termini");
        ok(!RouteDirection.known("Riccione FS", "Riccione FS"), "circular/same endpoint not a direction");
        ok(!RouteDirection.known("", "Rimini FS"), "missing origin");
        ok(!RouteDirection.known("Rimini FS", null), "missing terminal");
        ok(!RouteDirection.known("Città", "Citta"), "accent/case normalized same endpoint");
        ok(!RouteDirection.known("STOP-1", "Piazza A", "STOP-1", "Piazza B"), "same stop ID with different labels is circular");
        ok(RouteDirection.known("STOP-1", "Piazza A", "STOP-2", "Piazza B"), "distinct stop IDs identify direction");
        ok(RouteDirection.label("Rimini FS", "Riccione FS", 1, "Variante 1").equals("Verso Riccione FS"), "single terminal label");
        ok(RouteDirection.label("Rimini FS", "Riccione FS", 2, "Variante 1").equals("Verso Riccione FS · da Rimini FS"), "disambiguate same terminal");
        ok(RouteDirection.label("Anello", "Anello", 1, "Circolare").equals("Circolare"), "fallback label");
        ok(RouteDirection.label("", "", 1, "").equals("Direzione non disponibile"), "no invented direction");
        ok(RouteDirection.arrivalLabel("Riccione FS").equals("Verso Riccione FS"), "live destination label");
        ok(RouteDirection.arrivalLabel(" ").isEmpty(), "missing live destination is not shown");
        System.out.println("RouteDirection: 13 verifiche OK");
    }
}
