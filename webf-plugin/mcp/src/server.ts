import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { DocsStore } from "./docsStore.js";
import { detectProject } from "./projectDetect.js";
import { buildProjectProfile } from "./projectProfile.js";
import { buildRecommendations } from "./recommendations.js";
import { TemplatesStore } from "./templates.js";

const docsPath = process.env.OPENWEBF_DOCS_PATH;
const templatesPath = process.env.OPENWEBF_TEMPLATES_PATH;

if (!docsPath) {
  console.error("Missing OPENWEBF_DOCS_PATH env var");
  process.exit(1);
}

if (!templatesPath) {
  console.error("Missing OPENWEBF_TEMPLATES_PATH env var");
  process.exit(1);
}

const docsStore = DocsStore.loadFromFile(docsPath);
const templatesStore = TemplatesStore.loadFromFile(templatesPath);

const server = new Server({ name: "openwebf", version: "0.2.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "docs_search",
        description: "Search the offline OpenWebF docs snapshot and return ranked sections.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            query: { type: "string", description: "Search query" },
            limit: { type: "number", description: "Max results", default: 8 },
            filters: {
              type: "object",
              additionalProperties: false,
              properties: {
                pagePrefix: { type: "string", description: "Restrict results to pages starting with this prefix" },
                codeOnly: { type: "boolean", description: "Only return sections that include code blocks" },
                lang: { type: "string", description: "Only return sections with a code block of this language" }
              },
            },
          },
          required: ["query"],
        },
      },
      {
        name: "docs_get_section",
        description: "Get a specific docs section (text + code blocks) by id.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: { id: { type: "string" } },
          required: ["id"],
        },
      },
      {
        name: "docs_list_pages",
        description: "List pages included in the offline OpenWebF docs snapshot.",
        inputSchema: { type: "object", additionalProperties: false, properties: {} },
      },
      {
        name: "docs_get_page",
        description: "Get page metadata and all sections for a specific docs page.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: { page: { type: "string", description: "Page path from docs_list_pages (e.g. /en/docs/add-webf-to-flutter/overview)" } },
          required: ["page"],
        },
      },
      {
        name: "docs_related",
        description: "Suggest nearby/related sections for a given section id (same page neighbors + parent).",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: { type: "string", description: "Section id from docs_search/docs_get_section" },
            limit: { type: "number", description: "Max related sections", default: 6 },
          },
          required: ["id"],
        },
      },
      {
        name: "project_detect",
        description: "Detect whether the current repo is a WebF app project, a Flutter host project, or a monorepo.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            cwd: { type: "string", description: "Directory to inspect (defaults to server process cwd)" },
          },
        },
      },
      {
        name: "project_profile",
        description: "Build a detailed project profile for a given cwd (dependencies, code signals, warnings).",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: { cwd: { type: "string", description: "Directory to inspect" } },
          required: ["cwd"],
        },
      },
      {
        name: "recommendations",
        description: "Return prioritized recommendations (commands, templates, docs queries) for a given project.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            cwd: { type: "string", description: "Directory to inspect" },
            goals: { type: "array", items: { type: "string" }, description: "Optional goals like performance/caching/routing" },
          },
          required: ["cwd"],
        },
      },
      {
        name: "project_checks",
        description: "Return checklists and recommended next steps for a given project type.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: { type: { type: "string", enum: ["webf-app", "flutter-host", "monorepo", "unknown"] } },
          required: ["type"],
        },
      },
      {
        name: "templates_list",
        description: "List available OpenWebF templates bundled with this plugin.",
        inputSchema: { type: "object", additionalProperties: false, properties: {} },
      },
      {
        name: "templates_get",
        description: "Get a specific template (may include multiple files) by id.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: { type: "string", description: "Template id from templates_list" },
            templateId: { type: "string", description: "Deprecated alias for id" }
          }
        },
      },
      {
        name: "templates_render",
        description: "Render a template by replacing {{placeholders}} with provided variables.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: { type: "string", description: "Template id from templates_list" },
            templateId: { type: "string", description: "Deprecated alias for id" },
            vars: { type: "object", description: "Template variables", additionalProperties: { type: "string" } },
          },
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const toolName = request.params.name;
  const args = (request.params.arguments ?? {}) as Record<string, unknown>;

  switch (toolName) {
    case "docs_search": {
      const query = String(args.query ?? "");
      const limit = Number(args.limit ?? 8);
      const filters = (args.filters ?? {}) as { pagePrefix?: string; codeOnly?: boolean; lang?: string };
      const results = docsStore.search(query, limit, filters);
      return textResult({ query, limit, filters, results });
    }
    case "docs_get_section": {
      const id = String(args.id ?? "");
      const section = docsStore.getSection(id);
      if (!section) return textResult({ error: `Unknown section id: ${id}` });
      return textResult(section);
    }
    case "docs_list_pages": {
      return textResult({ pages: docsStore.listPages() });
    }
    case "docs_get_page": {
      const page = String(args.page ?? "");
      const result = docsStore.getPage(page);
      if (!result.page && result.sections.length === 0) {
        return textResult({ error: `Unknown page: ${page}`, available: docsStore.listPages() });
      }
      return textResult(result);
    }
    case "docs_related": {
      const id = String(args.id ?? "");
      const limit = Math.max(1, Math.min(20, Number(args.limit ?? 6)));
      const target = docsStore.getSection(id);
      if (!target) return textResult({ error: `Unknown section id: ${id}` });

      const samePage = docsStore.getAllSections().filter((s) => s.page === target.page);
      const idx = samePage.findIndex((s) => s.id === id);
      const related: Array<{ id: string; page: string; pageUrl: string; titlePath: string[]; snippet: string; codeBlockCount: number }> = [];

      const add = (s: typeof target) => {
        if (!s) return;
        if (s.id === id) return;
        if (related.some((r) => r.id === s.id)) return;
        related.push({
          id: s.id,
          page: s.page,
          pageUrl: s.pageUrl,
          titlePath: s.titlePath,
          snippet: s.text.slice(0, 220).replace(/\s+/g, " ").trim(),
          codeBlockCount: s.codeBlocks.length,
        });
      };

      if (idx >= 0) {
        for (const off of [-2, -1, 1, 2, -3, 3]) {
          if (related.length >= limit) break;
          add(samePage[idx + off] as any);
        }
      }

      // Parent section (same page, shorter titlePath prefix)
      if (related.length < limit && target.titlePath.length >= 2) {
        const parentPrefix = target.titlePath.slice(0, -1).join(" > ");
        const parent = samePage.find((s) => s.titlePath.join(" > ") === parentPrefix);
        if (parent) add(parent);
      }

      return textResult({ id, page: target.page, pageUrl: target.pageUrl, related: related.slice(0, limit) });
    }
    case "project_detect": {
      const cwd = args.cwd ? String(args.cwd) : process.cwd();
      return textResult(detectProject(cwd));
    }
    case "project_profile": {
      const cwd = String(args.cwd ?? "");
      return textResult(buildProjectProfile(cwd));
    }
    case "recommendations": {
      const cwd = String(args.cwd ?? "");
      const goals = Array.isArray(args.goals) ? (args.goals as unknown[]).map((g) => String(g)) : [];
      const profile = buildProjectProfile(cwd);
      return textResult(buildRecommendations(profile, goals));
    }
    case "project_checks": {
      const type = String(args.type ?? "unknown");
      return textResult(buildChecks(type));
    }
    case "templates_list": {
      return textResult({ templates: templatesStore.list() });
    }
    case "templates_get": {
      const id = args.id ? String(args.id) : String(args.templateId ?? "");
      if (!id) return textResult({ error: "Missing template id", available: templatesStore.list() });
      const template = templatesStore.get(id);
      if (!template) return textResult({ error: `Unknown template id: ${id}`, available: templatesStore.list() });
      return textResult(template);
    }
    case "templates_render": {
      const id = args.id ? String(args.id) : String(args.templateId ?? "");
      if (!id) return textResult({ error: "Missing template id", available: templatesStore.list() });
      const varsRaw = (args.vars ?? {}) as Record<string, unknown>;
      const vars: Record<string, string> = {};
      for (const [k, v] of Object.entries(varsRaw)) vars[k] = String(v);
      const template = templatesStore.render(id, vars);
      if (!template) return textResult({ error: `Unknown template id: ${id}`, available: templatesStore.list() });
      return textResult({ template, vars });
    }
    default:
      return textResult({ error: `Unknown tool: ${toolName}` });
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

function textResult(obj: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(obj, null, 2),
      },
    ],
  };
}

function buildChecks(type: string) {
  const common = {
    type,
    docsHint: "Use docs_search for authoritative details from the bundled OpenWebF docs snapshot.",
  };

  if (type === "webf-app") {
    return {
      ...common,
      checklists: {
        devWorkflow: ["Run via WebF Go + local dev server", "Use Chrome DevTools for DOM/console", "Prefer async rendering patterns"],
        testing: ["Add Vitest unit tests for business logic", "Add React Testing Library component tests", "Mock network calls"],
        deployment: ["Build static assets (e.g., Vite build)", "Deploy to CDN with proper cache headers", "Implement versioning + rollback strategy"],
      },
      nextCommands: ["/openwebf:app-dev-workflow", "/openwebf:app-testing", "/openwebf:app-deploy-assets", "/openwebf:bridge-module"],
    };
  }

  if (type === "flutter-host") {
    return {
      ...common,
      checklists: {
        integration: [
          "Pick WebFBundle loading mode (remote/assets/localhost/inline)",
          "Use WebFControllerManager for lifecycle management",
          "Validate layout constraints (especially inside scrollables)",
        ],
        theming: ["Confirm default theme sync meets product needs", "Avoid manual overrides unless required"],
        caching: ["Choose HttpCacheMode strategy", "Define cache-busting/version headers", "Provide a safe cache clear path"],
        performance: ["Wire FP/FCP/LCP listeners", "Use dumpLoadingState for detailed analysis", "Minimize native binding calls"],
        compliance: ["Review iOS and Play policies for interpreter/updates", "Avoid loading untrusted remote content"],
      },
      nextCommands: ["/openwebf:host-add-webf", "/openwebf:host-embedding", "/openwebf:host-caching", "/openwebf:host-performance"],
    };
  }

  if (type === "monorepo") {
    return {
      ...common,
      checklists: {
        repo: ["Decide ownership boundaries between webf-app and flutter-host", "Pin compatible versions"],
        release: ["Coordinate asset CDN versioning with host release", "Plan rollback across both layers"],
      },
      nextCommands: ["/openwebf:doctor", "/openwebf:bridge-module", "/openwebf:release-check"],
    };
  }

  return {
    ...common,
    checklists: { unknown: ["Run /openwebf:doctor", "Use /openwebf:docs to explore OpenWebF docs"] },
    nextCommands: ["/openwebf:doctor", "/openwebf:docs"],
  };
}
