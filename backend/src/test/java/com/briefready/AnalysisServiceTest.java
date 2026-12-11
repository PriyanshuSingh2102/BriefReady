package com.briefready;

import static org.junit.jupiter.api.Assertions.*;

import com.briefready.Models.*;
import java.util.List;
import org.junit.jupiter.api.Test;

class AnalysisServiceTest {

    private final AnalysisService service = new AnalysisService(null);

    private Point find(AnalysisResult r, String category, String status) {
        return r.points().stream().filter(p -> p.category().equals(category) && p.status().equals(status)).findFirst().orElse(null);
    }

    @Test
    void vagueExampleIsSeparatedCorrectly() {
        AnalysisResult r = service.analyze("Build a modern website quickly");
        assertEquals("website", find(r, "deliverable", "Confirmed").quote());
        assertEquals("modern", find(r, "design", "Unclear").quote());
        assertEquals("quickly", find(r, "deadline", "Unclear").quote());
        assertNotNull(find(r, "pages", "Missing"));
        assertNotNull(find(r, "content", "Missing"));
        assertNotNull(find(r, "done", "Missing"));
    }

    @Test
    void statedDetailsAreConfirmed() {
        AnalysisResult r = service.analyze("We need a 5-page website with a contact form by 20 January 2027. Budget $800. We will provide the content.");
        assertNotNull(find(r, "pages", "Confirmed"));
        assertNotNull(find(r, "features", "Confirmed"));
        assertNotNull(find(r, "deadline", "Confirmed"));
        assertNotNull(find(r, "budget", "Confirmed"));
        assertNotNull(find(r, "responsibilities", "Confirmed"));
    }

    @Test
    void everyQuotedPointExistsInOriginal() {
        String text = "Build a simple app ASAP, login etc.";
        for (Point p : service.analyze(text).points()) {
            if (p.quote() != null) assertEquals(p.quote(), text.substring(p.start(), p.end()));
        }
    }

    @Test
    void inventedQuoteIsRejectedAndNeverConfirmed() {
        List<RuleAnalyzer.Raw> raw = List.of(
            new RuleAnalyzer.Raw(Category.PAGES, "Confirmed", "10 pages", "ten pages needed", ""),
            new RuleAnalyzer.Raw(Category.DELIVERABLE, "Confirmed", "website", "website", ""));
        AnalysisResult r = service.build("Build a website", raw, "ai", "");
        assertEquals(1, r.rejectedPoints());
        assertNull(find(r, "pages", "Confirmed"));
        assertNotNull(find(r, "pages", "Missing"));
    }

    @Test
    void questionsAreRankedAndMentionQuotes() {
        AnalysisResult r = service.analyze("Build a modern website quickly");
        assertEquals("High", r.questions().get(0).priority());
        assertTrue(r.questions().stream().anyMatch(q -> q.text().contains("\"quickly\"")));
        for (int i = 0; i < r.questions().size(); i++) assertEquals(i + 1, r.questions().get(i).number());
    }

    @Test
    void aiReplyWithExtraTextIsParsed() throws Exception {
        AiAnalyzer ai = new AiAnalyzer("x", "m");
        var raw = ai.parse("Sure! {\"points\":[{\"category\":\"deadline\",\"status\":\"Unclear\",\"text\":\"t\",\"quote\":\"ASAP\",\"note\":\"n\"},{\"category\":\"bogus\",\"status\":\"Confirmed\",\"quote\":\"x\"}]} done");
        assertEquals(1, raw.size());
    }

    @Test
    void budgetWithoutCurrencyIsMarkedUnclear() {
        AnalysisResult r = service.analyze("Build a modern website quickly budget 600");
        Point budget = find(r, "budget", "Unclear");
        assertNotNull(budget);
        assertEquals("budget 600", budget.quote());
        assertNull(find(r, "budget", "Missing"));

        AnalysisResult withCurrency = service.analyze("Build a website budget 800 USD");
        assertNotNull(find(withCurrency, "budget", "Confirmed"));
        assertNull(find(withCurrency, "budget", "Unclear"));
    }

    @Test
    void providerEnumIsConfigurable() {
        AiAnalyzer groq = new AiAnalyzer(AiAnalyzer.Provider.GROQ, "k", "llama-3.3-70b-versatile");
        AiAnalyzer gemini = new AiAnalyzer(AiAnalyzer.Provider.GEMINI, "k", "gemini-2.5-flash");
        assertTrue(groq.isEnabled());
        assertEquals(AiAnalyzer.Provider.GROQ, groq.provider());
        assertTrue(gemini.isEnabled());
        assertEquals(AiAnalyzer.Provider.GEMINI, gemini.provider());
    }
}
