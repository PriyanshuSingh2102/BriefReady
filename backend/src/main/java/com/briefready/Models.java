package com.briefready;

import java.util.List;

public final class Models {
    private Models() {}

    public record AnalyzeRequest(String text) {}

    /** status is Confirmed, Unclear or Missing. quote/start/end are null for Missing. */
    public record Point(String id, String category, String categoryLabel, String status,
                        String text, String quote, Integer start, Integer end, String note) {}

    public record Question(int number, String priority, String category, String text) {}

    public record AnalysisResult(String mode, String notice, int rejectedPoints,
                                 List<Point> points, List<Question> questions) {}
}
