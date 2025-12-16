import path from "node:path";
import { fileURLToPath } from "node:url";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function resolveHere(...parts) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, ...parts);
}

function parseTextJson(callToolResult) {
  const text = (callToolResult?.content ?? [])
    .filter((item) => item?.type === "text")
    .map((item) => String(item.text ?? ""))
    .join("\n")
    .trim();
  assert(text.length > 0, "Tool returned empty text content");
  return JSON.parse(text);
}

async function main() {
  const mcpRoot = resolveHere("..");
  const pluginRoot = path.resolve(mcpRoot, "..");
  const docsPath = process.env.OPENWEBF_DOCS_PATH ?? path.resolve(pluginRoot, "mcp/data/openwebf-docs.json");
  const templatesPath = process.env.OPENWEBF_TEMPLATES_PATH ?? path.resolve(pluginRoot, "mcp/data/templates.json");
  const repoRoot = path.resolve(pluginRoot, "..");

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.resolve(pluginRoot, "mcp/dist/server.cjs")],
    cwd: pluginRoot,
    env: {
      OPENWEBF_DOCS_PATH: docsPath,
      OPENWEBF_TEMPLATES_PATH: templatesPath,
    },
    stderr: "pipe",
  });

  let serverStderr = "";
  transport.stderr?.on("data", (chunk) => {
    serverStderr += chunk.toString("utf-8");
  });

  const client = new Client({ name: "openwebf-mcp-smoke-test", version: "0.0.0" }, { capabilities: {} });

  try {
    await client.connect(transport);

    const tools = await client.listTools();
    const toolNames = (tools?.tools ?? []).map((t) => t.name);

    for (const expected of [
      "docs_search",
      "docs_get_section",
      "docs_list_pages",
      "docs_get_page",
      "docs_related",
      "project_detect",
      "project_profile",
      "recommendations",
      "project_checks",
      "templates_list",
      "templates_get",
      "templates_render",
    ]) {
      assert(toolNames.includes(expected), `Missing tool: ${expected}`);
    }

    const pages = parseTextJson(await client.callTool({ name: "docs_list_pages", arguments: {} }));
    assert(Array.isArray(pages.pages) && pages.pages.length > 10, "docs_list_pages: expected many pages");

    const page0 = pages.pages[0]?.page;
    assert(typeof page0 === "string" && page0.startsWith("/"), "docs_list_pages: expected page objects with .page");

    const pageData = parseTextJson(await client.callTool({ name: "docs_get_page", arguments: { page: page0 } }));
    assert(Array.isArray(pageData.sections) && pageData.sections.length > 1, "docs_get_page: expected sections");

    const search = parseTextJson(await client.callTool({ name: "docs_search", arguments: { query: "WebFBundle", limit: 5 } }));
    assert(Array.isArray(search.results) && search.results.length > 0, "docs_search: expected results");

    const first = search.results[0];
    assert(typeof first?.id === "string" && first.id.length > 0, "docs_search: first result missing id");

    const section = parseTextJson(await client.callTool({ name: "docs_get_section", arguments: { id: first.id } }));
    assert(section?.id === first.id, "docs_get_section: returned mismatched section id");

    const related = parseTextJson(await client.callTool({ name: "docs_related", arguments: { id: first.id, limit: 6 } }));
    assert(Array.isArray(related.related), "docs_related: expected related array");

    const templatesList = parseTextJson(await client.callTool({ name: "templates_list", arguments: {} }));
    assert(Array.isArray(templatesList.templates) && templatesList.templates.length > 0, "templates_list: expected templates");

    const templateId = templatesList.templates[0]?.id;
    assert(typeof templateId === "string" && templateId.length > 0, "templates_list: missing template id");

    const template = parseTextJson(await client.callTool({ name: "templates_get", arguments: { id: templateId } }));
    assert(template?.id === templateId, "templates_get: returned mismatched template id");

    const rendered = parseTextJson(
      await client.callTool({ name: "templates_render", arguments: { id: templateId, vars: { TEST: "1" } } }),
    );
    assert(rendered?.template?.id === templateId, "templates_render: returned mismatched template id");

    const detect = parseTextJson(await client.callTool({ name: "project_detect", arguments: { cwd: repoRoot } }));
    assert(typeof detect?.type === "string", "project_detect: missing type");

    const profile = parseTextJson(await client.callTool({ name: "project_profile", arguments: { cwd: repoRoot } }));
    assert(typeof profile?.cwd === "string", "project_profile: missing cwd");
    assert(profile?.detected?.type, "project_profile: missing detected.type");

    const recs = parseTextJson(await client.callTool({ name: "recommendations", arguments: { cwd: repoRoot, goals: ["performance"] } }));
    assert(Array.isArray(recs?.recommendations) && recs.recommendations.length > 0, "recommendations: expected recommendations");

    const checks = parseTextJson(await client.callTool({ name: "project_checks", arguments: { type: detect.type } }));
    assert(typeof checks?.type === "string", "project_checks: missing type");

    const missingTemplate = parseTextJson(
      await client.callTool({ name: "templates_get", arguments: { id: "__missing__" } }),
    );
    assert(typeof missingTemplate?.error === "string", "templates_get missing: expected error field");

    console.log("MCP smoke-test passed:");
    console.log(`- tools: ${toolNames.length}`);
    console.log(`- docs pages: ${pages.pages.length}`);
    console.log(`- docs search results: ${search.results.length}`);
    console.log(`- detected project: ${detect.type}`);
  } catch (err) {
    if (serverStderr.trim()) {
      console.error("----- MCP server stderr -----");
      console.error(serverStderr.trimEnd());
      console.error("-----------------------------");
    }
    throw err;
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
