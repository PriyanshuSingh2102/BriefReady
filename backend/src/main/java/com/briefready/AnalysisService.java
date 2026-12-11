package com.briefready;

import com.briefready.Models.*;
import java.util.*;

/** Combines AI/rule findings, verifies every quote, adds Missing points and ranks questions. */
public class AnalysisService {

    private final RuleAnalyzer rules = new RuleAnalyzer();
    private final AiAnalyzer ai;

    public AnalysisService(AiAnalyzer ai) { this.ai = ai; }

    public AnalysisResult analyze(String text) {
        String mode = "rules";
        String notice = "Rules-only mode: no AI key is configured, so only clear patterns are detected.";
        List<RuleAnalyzer.Raw> raw = null;
        if (ai != null && ai.isEnabled()) {
            try {
                raw = ai.analyze(text);
                mode = "ai";
                notice = "AI draft (" + ai.provider().name().toLowerCase(Locale.ROOT)
                        + "), verified: every quote was checked against your original text.";
            } catch (Exception e) {
                String reason = e.getMessage() != null && !e.getMessage().isBlank() ? " (" + e.getMessage() + ")" : "";
                notice = "AI was unavailable" + reason + ", so rules-only mode was used.";
            }
        }
        if (raw == null) raw = rules.analyze(text);
        return build(text, raw, mode, notice);
    }

    /** Public so tests can call it directly. */
    public AnalysisResult build(String text, List<RuleAnalyzer.Raw> raw, String mode, String notice) {
        String lower = text.toLowerCase(Locale.ROOT);
        List<Point> points = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        int rejected = 0, n = 1;

        for (RuleAnalyzer.Raw r : raw) {
            String q = r.quote() == null ? "" : r.quote().trim();
            boolean statusOk = "Confirmed".equals(r.status()) || "Unclear".equals(r.status());
            int idx = q.isEmpty() ? -1 : lower.indexOf(q.toLowerCase(Locale.ROOT));
            // QUOTE CHECK: a point whose quote is not in the original is never shown.
            if (!statusOk || idx < 0) { rejected++; continue; }
            String key = r.category().id + "|" + r.status() + "|" + q.toLowerCase(Locale.ROOT);
            if (!seen.add(key)) continue;
            points.add(new Point("p" + n++, r.category().id, r.category().label, r.status(),
                    r.text(), text.substring(idx, idx + q.length()), idx, idx + q.length(), r.note()));
        }

        for (Category c : Category.values()) {
            boolean has = points.stream().anyMatch(p -> p.category().equals(c.id));
            if (!has) {
                points.add(new Point("p" + n++, c.id, c.label, "Missing",
                        "Not stated in the request", null, null, null, "To be confirmed"));
            }
        }
        points.sort(Comparator.comparingInt((Point p) -> Category.fromId(p.category()).orElseThrow().ordinal())
                .thenComparing(p -> p.start() == null ? Integer.MAX_VALUE : p.start()));

        return new AnalysisResult(mode, notice, rejected, points, buildQuestions(points));
    }

    /** One question for every category that is not fully Confirmed, in priority order. */
    List<Question> buildQuestions(List<Point> points) {
        List<Question> qs = new ArrayList<>();
        int num = 1;
        for (Category c : Category.values()) {
            List<Point> ps = points.stream().filter(p -> p.category().equals(c.id)).toList();
            boolean confirmed = ps.stream().anyMatch(p -> "Confirmed".equals(p.status()));
            List<Point> unclear = ps.stream().filter(p -> "Unclear".equals(p.status())).toList();
            if (confirmed && unclear.isEmpty()) continue;
            String text = c.question;
            if (!unclear.isEmpty()) {
                String quoted = String.join(", ", unclear.stream().map(p -> "\"" + p.quote() + "\"").distinct().toList());
                text = "You wrote " + quoted + ". " + c.question;
            }
            qs.add(new Question(num++, c.priority, c.id, text));
        }
        return qs;
    }
}
