package com.briefready;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Rule-based extraction. Every quote is the exact matched text of the request. */
public class RuleAnalyzer {

    /** A finding before verification. Positions are computed later by AnalysisService. */
    public record Raw(Category category, String status, String text, String quote, String note) {}

    private static final int F = Pattern.CASE_INSENSITIVE;

    private static final Pattern DELIVERABLE = Pattern.compile(
        "\\b(e-?commerce (?:website|site|store)|landing page|web ?site|web app(?:lication)?|mobile app|android app|ios app|app|online store|portfolio|blog|dashboard|logo|chatbot|api)\\b", F);
    private static final Pattern PAGES = Pattern.compile(
        "\\b(?:\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten)[- ]pages?\\b|\\b(?:single|one)[- ]page\\b", F);
    private static final Pattern FEATURE = Pattern.compile(
        "\\b(log-?in|sign-?up|payments?|checkout|contact form|booking|appointments?|search|admin panel|admin|chat|gallery|newsletter|shopping cart|cart|user accounts?|dark mode|multi-?language|notifications?)\\b", F);
    private static final String MON = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
    private static final String NUM = "(?:\\d+|one|two|three|four|five|six|seven|ten)";
    private static final Pattern DATE = Pattern.compile(
        "\\b(?:by|before|until|on|due)\\s+(?:\\d{1,2}(?:st|nd|rd|th)?\\s+" + MON + "(?:\\s+\\d{4})?"
        + "|" + MON + "\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?"
        + "|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}/\\d{2,4}"
        + "|(?:next|this)\\s+(?:monday|tuesday|wednesday|thursday|friday|week|month)"
        + "|(?:monday|tuesday|wednesday|thursday|friday)|the end of (?:the )?(?:week|month))\\b"
        + "|\\b(?:within|in)\\s+" + NUM + "\\s+(?:days?|weeks?|months?)\\b", F);
    private static final Pattern BUDGET = Pattern.compile(
        "(?:₹|\\$|€|£|\\brs\\.?|\\binr|\\busd|\\beur)\\s?\\d[\\d,.]*\\s?[kK]?(?!\\w)|\\b\\d[\\d,.]*\\s?(?:rupees|dollars|euros|usd|inr)\\b", F);
    private static final Pattern BUDGET_NO_CURRENCY = Pattern.compile(
        "\\bbudget\\s*(?:is|:|of|around|about)?\\s*\\d[\\d,.]*\\s?[kK]?(?!\\w)", F);
    private static final Pattern RESPONSIBILITY = Pattern.compile(
        "\\b(?:i|we|you|the client|client)\\s+(?:will|shall|'ll)\\s+(?:provide|supply|send|write|handle|host|review|approve|give)[^.;\\n]*", F);
    private static final Pattern DONE = Pattern.compile(
        "\\b(?:done when|complete when|accepted when|acceptance criteria|sign-?off|approved by)[^.;\\n]*", F);

    // {regex, category id, note}
    private static final String[][] VAGUE = {
        {"modern|simple|clean|nice|beautiful|professional|sleek|minimal(?:ist)?|user-?friendly|attractive|good-?looking|creative|fancy|intuitive|premium|elegant|catchy|easy to use",
            "design", "Subjective style word. Needs examples or a clear description."},
        {"quickly|quick|asap|as soon as possible|soon|urgent(?:ly)?|fast|immediately|right away|at the earliest",
            "deadline", "No date given. Needs a specific deadline."},
        {"cheap|affordable|low[- ]cost|reasonable (?:price|budget|cost)|low budget",
            "budget", "No amount given. Needs a figure or range."},
        {"etc|and so on|and more|something like|stuff like|things like|similar to|and other things",
            "features", "Open-ended wording. The full list is not stated."},
        {"scalable|robust|secure|high[- ]quality|best|responsive|seo[- ]friendly|good",
            "done", "Quality word with no measurable target."},
    };

    public List<Raw> analyze(String text) {
        List<Raw> out = new ArrayList<>();
        Matcher d = DELIVERABLE.matcher(text);
        if (d.find()) out.add(new Raw(Category.DELIVERABLE, "Confirmed", "Requested deliverable: " + d.group().trim(), d.group().trim(), ""));
        addAll(out, PAGES, text, Category.PAGES, "Page count stated: ");
        addAll(out, FEATURE, text, Category.FEATURES, "Feature mentioned: ");
        addAll(out, DATE, text, Category.DEADLINE, "Deadline stated: ");
        List<int[]> confirmedBudgetSpans = addAll(out, BUDGET, text, Category.BUDGET, "Budget stated: ");
        Matcher bm = BUDGET_NO_CURRENCY.matcher(text);
        while (bm.find()) {
            if (overlapsAny(confirmedBudgetSpans, bm.start(), bm.end())) continue;
            String q = bm.group().trim();
            out.add(new Raw(Category.BUDGET, "Unclear", "Budget amount without currency: \"" + q + "\"", q,
                    "No currency specified. Needs currency (e.g. $, ₹, or USD)."));
        }
        addAll(out, RESPONSIBILITY, text, Category.RESPONSIBILITIES, "Responsibility stated: ");
        addAll(out, DONE, text, Category.DONE, "Completion condition stated: ");
        for (String[] v : VAGUE) {
            Category cat = Category.fromId(v[1]).orElseThrow();
            Matcher m = Pattern.compile("\\b(?:" + v[0] + ")(?!\\w)", F).matcher(text);
            while (m.find()) {
                String q = m.group().trim();
                out.add(new Raw(cat, "Unclear", "Vague term: \"" + q + "\"", q, v[2]));
            }
        }
        return out;
    }

    private List<int[]> addAll(List<Raw> out, Pattern p, String text, Category c, String prefix) {
        List<int[]> spans = new ArrayList<>();
        Matcher m = p.matcher(text);
        while (m.find()) {
            String q = m.group().trim();
            if (!q.isEmpty()) {
                out.add(new Raw(c, "Confirmed", prefix + q, q, ""));
                spans.add(new int[] { m.start(), m.end() });
            }
        }
        return spans;
    }

    private static boolean overlapsAny(List<int[]> spans, int start, int end) {
        for (int[] s : spans) {
            if (start < s[1] && end > s[0]) return true;
        }
        return false;
    }
}
