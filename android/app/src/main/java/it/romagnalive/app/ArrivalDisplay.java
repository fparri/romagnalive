package it.romagnalive.app;

/** Pure Java presentation policy, mirrored in web/assets/arrivals.js. */
final class ArrivalDisplay {
    final String label, tone, eta, note;

    private ArrivalDisplay(String label, String tone, String eta, String note) {
        this.label = label;
        this.tone = tone;
        this.eta = eta;
        this.note = note;
    }

    static boolean fresh(long age, String state, boolean failed) {
        return !failed && !"stale".equals(state) && age >= 0 && age < 90000;
    }

    static ArrivalDisplay describe(String status, String raw, Integer delay,
                                   Integer wait, String predicted, boolean fresh) {
        if (!fresh) return new ArrivalDisplay("Dato non aggiornato", "neutral", "—", "");
        String label, tone;
        switch (status) {
            case "arriving": label = "In arrivo"; tone = "info"; break;
            case "cancelled": label = "Soppressa"; tone = "danger"; break;
            case "no_info": label = "No info realtime"; tone = "neutral"; break;
            case "estimate": label = "Attesa riportata"; tone = "info"; break;
            case "on_time": label = "In orario"; tone = "good"; break;
            case "early": label = "In anticipo"; tone = "good"; break;
            case "delayed": label = "In ritardo"; tone = "danger"; break;
            default: label = "Stato non riconosciuto"; tone = "neutral";
        }
        if (status.equals("early") || status.equals("delayed")) {
            if (raw.matches("[0-9]{1,2}:[0-9]{2}")) {
                label = "Orario previsto"; tone = "info";
            } else if (delay != null) label += " " + (delay > 0 ? "+" : "") + delay + " min";
        }
        String eta = "—", note = "";
        if (!status.equals("cancelled") && !status.equals("no_info") && !status.equals("unknown")) {
            if (status.equals("arriving")) eta = "In arrivo";
            else if (wait != null && wait >= 0) {
                eta = (status.equals("estimate") ? "~" : "") + wait + " min";
                note = predicted.isEmpty() ? "Attesa al rilevamento" : "Previsto " + predicted + " · al rilevamento";
            } else if (!predicted.isEmpty()) { eta = predicted; note = "Previsto"; }
        }
        return new ArrivalDisplay(label, tone, eta, note);
    }

    static int sortKey(String status, Integer wait, boolean fresh) {
        if (!fresh) return 0;
        if (status.equals("arriving")) return -1;
        if (status.equals("cancelled")) return 20000;
        return wait == null ? 10000 : wait;
    }
}
