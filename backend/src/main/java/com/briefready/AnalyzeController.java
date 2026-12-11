package com.briefready;

import com.briefready.Models.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AnalyzeController {

    private final AnalysisService service;
    private final int maxChars;
    private final int perMinute;
    private final Map<String, AtomicInteger> hits = new ConcurrentHashMap<>();
    private long windowStart = System.currentTimeMillis();

    public AnalyzeController(@Value("${briefready.anthropic.model}") String model,
                             @Value("${briefready.max-chars}") int maxChars,
                             @Value("${briefready.rate-limit-per-minute}") int perMinute) {
        this.service = new AnalysisService(new AiAnalyzer(System.getenv("OPENAI_API_KEY"), model));
        this.maxChars = maxChars;
        this.perMinute = perMinute;
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "ok"); }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyze(@RequestBody AnalyzeRequest body, HttpServletRequest http) {
        String text = body == null || body.text() == null ? "" : body.text().strip();
        if (text.isEmpty()) return error(HttpStatus.BAD_REQUEST, "Please paste a project request.");
        if (text.length() > maxChars) return error(HttpStatus.BAD_REQUEST, "Request is too long. Limit: " + maxChars + " characters.");
        if (tooMany(http.getRemoteAddr())) return error(HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please wait a minute.");
        return ResponseEntity.ok(service.analyze(text)); // the request text is never stored or logged
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus s, String msg) {
        return ResponseEntity.status(s).body(Map.of("error", msg));
    }

    private synchronized boolean tooMany(String ip) {
        long now = System.currentTimeMillis();
        if (now - windowStart > 60_000) { hits.clear(); windowStart = now; }
        return hits.computeIfAbsent(ip, k -> new AtomicInteger()).incrementAndGet() > perMinute;
    }
}
