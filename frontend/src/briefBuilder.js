
// Builds the brief, checklist and questions.

export const STATUS_SYMBOL = {
  Confirmed: "✓",
  Unclear: "?",
  Missing: "!"
};

function group(points) {
  const map = new Map();

  for (const p of points) {
    if (!map.has(p.category)) {
      map.set(p.category, {
        label: p.categoryLabel,
        points: []
      });
    }

    map.get(p.category).points.push(p);
  }

  return [...map.values()];
}

export function buildBrief(points) {
  const lines = ["📄 PROJECT BRIEF (draft)", ""];

  for (const g of group(points)) {
    const confirmed = g.points.filter(
      p => p.status === "Confirmed"
    );

    const value = confirmed.length
      ? confirmed.map(p => `"${p.quote}"`).join("; ")
      : "To be confirmed";

    lines.push(`${g.label}: ${value}`);
  }

  lines.push(
    "",
    "Only details quoted from the client's request are listed. Everything else is to be confirmed."
  );

  return lines.join("\n");
}

export function buildChecklist(points) {
  const lines = ["📋 DELIVERABLES CHECKLIST", ""];

  for (const g of group(points)) {
    const confirmed = g.points.filter(
      p => p.status === "Confirmed"
    );

    if (confirmed.length) {
      confirmed.forEach(p =>
        lines.push(`☐ ${g.label}: ${p.quote}`)
      );
    } else {
      lines.push(`☐ ${g.label}: To be confirmed`);
    }
  }

  return lines.join("\n");
}

export function buildQuestions(questions) {
  if (!questions.length) {
    return "No open questions.";
  }

  const lines = [
    "💬 QUESTIONS FOR THE CLIENT",
    "",
    "Hi! Before I start, could you please confirm a few details?",
    ""
  ];

  questions.forEach(q =>
    lines.push(`${q.number}. ${q.text}`)
  );

  lines.push("", "Thank you!");

  return lines.join("\n");
}