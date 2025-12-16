import fs from "node:fs";
import path from "node:path";

export type TemplateFile = {
  path: string;
  content: string;
};

export type TemplateEntry = {
  id: string;
  name: string;
  description: string;
  files: TemplateFile[];
  variables?: Array<{ name: string; description?: string; default?: string }>;
};

export type TemplatesSnapshot = {
  version: number;
  generatedAt: string;
  templates: TemplateEntry[];
};

export class TemplatesStore {
  private snapshot: TemplatesSnapshot;
  private byId: Map<string, TemplateEntry>;

  constructor(snapshot: TemplatesSnapshot) {
    this.snapshot = snapshot;
    this.byId = new Map(snapshot.templates.map((t) => [t.id, t]));
  }

  static loadFromFile(snapshotPath: string): TemplatesStore {
    const resolvedPath = path.resolve(snapshotPath);
    const raw = fs.readFileSync(resolvedPath, "utf-8");
    const parsed = JSON.parse(raw) as TemplatesSnapshot;
    return new TemplatesStore(parsed);
  }

  list(): Array<Pick<TemplateEntry, "id" | "name" | "description">> {
    return this.snapshot.templates.map((t) => ({ id: t.id, name: t.name, description: t.description }));
  }

  get(id: string): TemplateEntry | undefined {
    return this.byId.get(id);
  }

  render(id: string, vars: Record<string, string> = {}): TemplateEntry | undefined {
    const tpl = this.byId.get(id);
    if (!tpl) return undefined;
    const renderedFiles = tpl.files.map((f) => ({
      ...f,
      content: renderStringTemplate(f.content, vars),
    }));
    return { ...tpl, files: renderedFiles };
  }
}

function renderStringTemplate(input: string, vars: Record<string, string>): string {
  return input.replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g, (match, key) => {
    const v = vars[key];
    return typeof v === "string" ? v : match;
  });
}
