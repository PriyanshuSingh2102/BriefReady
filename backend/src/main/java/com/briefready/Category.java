package com.briefready;

import java.util.Arrays;
import java.util.Optional;

/** Fixed list of decisions every project request should settle. Enum order = question priority order. */
public enum Category {
    DELIVERABLE("deliverable", "Deliverable", "What exactly should be delivered?", "High"),
    PAGES("pages", "Pages / screens", "How many pages or screens are needed, and which ones?", "High"),
    FEATURES("features", "Features", "What must it do? Please list the must-have features.", "High"),
    DEADLINE("deadline", "Deadline", "By what date should it be delivered?", "High"),
    DONE("done", "Definition of done", "How will we both agree the work is finished?", "High"),
    CONTENT("content", "Content", "Who will provide the text, images and other content, and by when?", "Medium"),
    RESPONSIBILITIES("responsibilities", "Responsibilities", "Who is responsible for what (feedback, approvals, hosting, accounts)?", "Medium"),
    BUDGET("budget", "Budget", "What is the budget for this work?", "Medium"),
    DESIGN("design", "Design / style", "Can you share example sites or styles you like?", "Low");

    public final String id, label, question, priority;

    Category(String id, String label, String question, String priority) {
        this.id = id; this.label = label; this.question = question; this.priority = priority;
    }

    public static Optional<Category> fromId(String id) {
        return Arrays.stream(values()).filter(c -> c.id.equalsIgnoreCase(id)).findFirst();
    }
}
