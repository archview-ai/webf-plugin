import type { ProjectProfile } from "./projectProfile.js";

export type Recommendation = {
  id: string;
  title: string;
  rationale: string;
  severity: "quick-win" | "suggested" | "advanced";
  nextCommands: string[];
  templates: Array<{ id: string; reason: string }>;
  docsQueries: string[];
};

export type RecommendationsResult = {
  cwd: string;
  type: string;
  goals: string[];
  recommendations: Recommendation[];
};

export function buildRecommendations(profile: ProjectProfile, goals: string[] = []): RecommendationsResult {
  const normalizedGoals = goals.map((g) => g.trim()).filter(Boolean);
  const type = profile.detected.type;

  const recs: Recommendation[] = [];

  if (type === "flutter-host" || type === "monorepo") {
    recs.push({
      id: "flutter-host-baseline",
      title: "Establish a baseline Flutter host integration",
      rationale: "Controller lifecycle, bundle loading, and routing patterns are the foundation for a stable OpenWebF host.",
      severity: "quick-win",
      nextCommands: ["/openwebf:host-add-webf", "/openwebf:host-embedding"],
      templates: profile.suggestedTemplates.filter((t) => t.id.startsWith("host/") || t.id.startsWith("routing/")),
      docsQueries: ["WebFControllerManager", "WebFBundle", "Embedding WebF", "Hybrid Routing"],
    });

    if (!profile.signals.usesHttpCacheMode) {
      recs.push({
        id: "flutter-host-caching",
        title: "Choose an explicit HTTP caching strategy",
        rationale: "Caching and cache-busting are the most common sources of stale-content bugs and rollout issues.",
        severity: "suggested",
        nextCommands: ["/openwebf:host-caching", "/openwebf:release-check"],
        templates: profile.suggestedTemplates.filter((t) => t.id.includes("cache") || t.id.startsWith("host/http-cache")),
        docsQueries: ["HttpCacheMode", "Caching", "Deploying Updates"],
      });
    }

    if (!profile.signals.usesLcpCallbacks) {
      recs.push({
        id: "flutter-host-performance",
        title: "Instrument FP/FCP/LCP and diagnose slow LCP",
        rationale: "Without metrics, performance work is guesswork; LCP is the best top-line metric for perceived speed.",
        severity: "suggested",
        nextCommands: ["/openwebf:host-performance"],
        templates: profile.suggestedTemplates.filter((t) => t.id.startsWith("perf/")),
        docsQueries: ["Performance Monitoring", "dumpLoadingState", "Largest Contentful Paint"],
      });
    }
  }

  if (type === "webf-app" || type === "monorepo") {
    recs.push({
      id: "webf-app-devloop",
      title: "Set up the WebF app dev loop",
      rationale: "A stable dev server + WebF runtime loop reduces iteration time dramatically.",
      severity: "quick-win",
      nextCommands: ["/openwebf:app-quickstart", "/openwebf:app-dev-workflow"],
      templates: profile.suggestedTemplates.filter((t) => t.id.startsWith("app/")),
      docsQueries: ["WebF Go", "Development Workflow", "Debugging and Performance"],
    });

    recs.push({
      id: "webf-app-testing",
      title: "Add a basic testing setup (unit + component)",
      rationale: "Even minimal tests reduce regressions in the WebF app layer.",
      severity: "advanced",
      nextCommands: ["/openwebf:app-testing"],
      templates: profile.suggestedTemplates.filter(
        (t) => t.id === "app/vitest-config" || t.id === "app/react-testing-library-example",
      ),
      docsQueries: ["Testing"],
    });
  }

  recs.push({
    id: "bridge-and-hybrid-ui",
    title: "Plan bridge modules and hybrid UI carefully",
    rationale: "Bridge calls are performance-sensitive; hybrid UI needs constraint-safe widget patterns.",
    severity: "advanced",
    nextCommands: ["/openwebf:bridge-module", "/openwebf:hybrid-ui"],
    templates: profile.suggestedTemplates.filter((t) => t.id.startsWith("bridge-module/") || t.id.startsWith("hybrid-ui/")),
    docsQueries: ["Build Native Plugins", "Build Hybrid UI Components"],
  });

  return {
    cwd: profile.cwd,
    type,
    goals: normalizedGoals,
    recommendations: prioritizeGoals(recs, normalizedGoals),
  };
}

function prioritizeGoals(recs: Recommendation[], goals: string[]): Recommendation[] {
  if (goals.length === 0) return recs;

  const goalSet = new Set(goals.map((g) => g.toLowerCase()));
  const score = (r: Recommendation) => {
    const hay = `${r.id} ${r.title} ${r.rationale} ${r.nextCommands.join(" ")} ${r.docsQueries.join(" ")}`.toLowerCase();
    let s = 0;
    for (const g of goalSet) if (hay.includes(g)) s += 1;
    return s;
  };

  return [...recs].sort((a, b) => score(b) - score(a));
}
