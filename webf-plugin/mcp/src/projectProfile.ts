import fs from "node:fs";
import path from "node:path";

import { detectProject, type ProjectDetection, type ProjectType } from "./projectDetect.js";

export type FindingSeverity = "info" | "warning" | "error";

export type ProjectFinding = {
  id: string;
  severity: FindingSeverity;
  title: string;
  details: string;
  file?: string;
};

export type ProjectProfile = {
  cwd: string;
  detected: ProjectDetection;
  confidence: number;
  packageJson?: {
    path: string;
    name?: string;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
    scripts: Record<string, string>;
  };
  pubspec?: {
    path: string;
    name?: string;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  signals: {
    usesGoRouter: boolean;
    usesWebFControllerManager: boolean;
    usesWebFControllerManagerInitialize: boolean;
    usesWebFBundle: boolean;
    usesWebFBundleFromUrl: boolean;
    usesWebFBundleFromAsset: boolean;
    usesWebFSubView: boolean;
    usesHttpCacheMode: boolean;
    usesDumpLoadingState: boolean;
    usesLcpCallbacks: boolean;
    evidence: Array<{ signal: string; file: string }>;
  };
  findings: ProjectFinding[];
  suggestedTemplates: Array<{ id: string; reason: string }>;
};

export function buildProjectProfile(cwd: string): ProjectProfile {
  const absCwd = path.resolve(cwd);
  const detected = detectProject(absCwd);

  const findings: ProjectFinding[] = [];
  const evidence: Array<{ signal: string; file: string }> = [];

  const packageJson = readPackageJsonIfPresent(absCwd, findings);
  const pubspec = readPubspecIfPresent(absCwd, findings);

  const scan = scanCodeSignals(absCwd);
  for (const hit of scan.evidence) evidence.push(hit);

  const signals = {
    usesGoRouter: scan.signals.usesGoRouter,
    usesWebFControllerManager: scan.signals.usesWebFControllerManager,
    usesWebFControllerManagerInitialize: scan.signals.usesWebFControllerManagerInitialize,
    usesWebFBundle: scan.signals.usesWebFBundle,
    usesWebFBundleFromUrl: scan.signals.usesWebFBundleFromUrl,
    usesWebFBundleFromAsset: scan.signals.usesWebFBundleFromAsset,
    usesWebFSubView: scan.signals.usesWebFSubView,
    usesHttpCacheMode: scan.signals.usesHttpCacheMode,
    usesDumpLoadingState: scan.signals.usesDumpLoadingState,
    usesLcpCallbacks: scan.signals.usesLcpCallbacks,
    evidence,
  };

  const confidence = estimateConfidence(detected.type, detected, { packageJson, pubspec }, signals);
  const suggestedTemplates = suggestTemplates(detected.type, signals);

  findings.push(...buildFindings(detected.type, detected, { packageJson, pubspec }, signals));

  return {
    cwd: absCwd,
    detected,
    confidence,
    packageJson,
    pubspec,
    signals,
    findings,
    suggestedTemplates,
  };
}

function estimateConfidence(
  type: ProjectType,
  detected: ProjectDetection,
  parsed: { packageJson?: unknown; pubspec?: unknown },
  signals: ProjectProfile["signals"],
): number {
  let score = 0.15;

  if (detected.signals.hasPackageJson) score += 0.15;
  if (detected.signals.hasPubspecYaml) score += 0.15;
  if (detected.signals.hasViteConfig) score += 0.15;
  if (detected.signals.hasWebfDependencyInPubspec) score += 0.15;
  if (detected.signals.hasOpenWebfDependencyInPackageJson) score += 0.1;

  if (parsed.packageJson) score += 0.05;
  if (parsed.pubspec) score += 0.05;

  if (signals.usesWebFControllerManagerInitialize || signals.usesWebFBundle) score += 0.15;
  if (signals.usesWebFSubView || signals.usesGoRouter) score += 0.05;

  if (type === "unknown") score -= 0.15;

  return Math.max(0.05, Math.min(0.99, Number(score.toFixed(2))));
}

function buildFindings(
  type: ProjectType,
  detected: ProjectDetection,
  parsed: { packageJson?: ProjectProfile["packageJson"]; pubspec?: ProjectProfile["pubspec"] },
  signals: ProjectProfile["signals"],
): ProjectFinding[] {
  const out: ProjectFinding[] = [];

  if (!fs.existsSync(detected.cwd)) {
    out.push({
      id: "cwd-missing",
      severity: "error",
      title: "Directory not found",
      details: `The provided cwd does not exist: ${detected.cwd}`,
    });
    return out;
  }

  if (type === "flutter-host" || type === "monorepo") {
    if (!detected.signals.hasPubspecYaml) {
      out.push({
        id: "flutter-missing-pubspec",
        severity: "error",
        title: "Missing pubspec.yaml",
        details: "This looks like a Flutter host project, but pubspec.yaml was not found.",
      });
    }

    if (!detected.signals.hasWebfDependencyInPubspec) {
      out.push({
        id: "flutter-missing-webf-dep",
        severity: "warning",
        title: "WebF dependency not detected",
        details: "pubspec.yaml does not appear to include a webf dependency; you may need to add it before embedding WebF.",
        file: parsed.pubspec?.path,
      });
    }

    if (!signals.usesWebFControllerManagerInitialize) {
      out.push({
        id: "flutter-controller-manager-not-initialized",
        severity: "warning",
        title: "WebFControllerManager initialization not detected",
        details:
          "OpenWebF recommends initializing WebFControllerManager (and optionally pre-rendering controllers) for correct lifecycle management and performance.",
      });
    }

    if (!signals.usesHttpCacheMode) {
      out.push({
        id: "flutter-caching-not-configured",
        severity: "info",
        title: "Caching strategy not detected",
        details:
          "Consider setting HttpCacheMode intentionally (cacheFirst/networkOnly/cacheOnly) and adding a cache-busting/versioning plan for remote updates.",
      });
    }

    if (!signals.usesLcpCallbacks) {
      out.push({
        id: "flutter-perf-not-instrumented",
        severity: "info",
        title: "Performance monitoring not detected",
        details: "Consider wiring FP/FCP/LCP callbacks and using dumpLoadingState for diagnosing slow LCP.",
      });
    }

    if (signals.usesWebFSubView && !signals.usesGoRouter) {
      out.push({
        id: "flutter-hybrid-routing-no-go-router-signal",
        severity: "info",
        title: "Hybrid routing signals found, but go_router usage not detected",
        details: "If you use WebFSubView for hybrid routing, go_router is a common recommended setup; verify routing configuration.",
      });
    }
  }

  if (type === "webf-app" || type === "monorepo") {
    if (!detected.signals.hasPackageJson) {
      out.push({
        id: "webf-app-missing-package-json",
        severity: "warning",
        title: "package.json not found",
        details: "This looks like a WebF app project, but package.json was not found at the provided path.",
      });
    }

    const deps = parsed.packageJson?.dependencies ?? {};
    const devDeps = parsed.packageJson?.devDependencies ?? {};

    const hasReact = "react" in deps || "react" in devDeps;
    const hasVite = "vite" in deps || "vite" in devDeps;

    if (!hasVite) {
      out.push({
        id: "webf-app-no-vite",
        severity: "info",
        title: "Vite not detected",
        details: "If you are using the recommended WebF app workflow, Vite is a common dev/build tool. Verify your setup.",
        file: parsed.packageJson?.path,
      });
    }

    if (!hasReact) {
      out.push({
        id: "webf-app-no-react",
        severity: "info",
        title: "React not detected",
        details: "React is optional, but many WebF app examples use it; confirm your chosen framework and testing stack.",
        file: parsed.packageJson?.path,
      });
    }
  }

  return out;
}

function suggestTemplates(type: ProjectType, signals: ProjectProfile["signals"]): Array<{ id: string; reason: string }> {
  const out: Array<{ id: string; reason: string }> = [];

  if (type === "flutter-host" || type === "monorepo") {
    if (!signals.usesWebFControllerManagerInitialize) {
      out.push({ id: "host/controller-manager-init", reason: "Initialize WebFControllerManager with recommended config options." });
      out.push({ id: "host/prerender-controller", reason: "Pre-render a controller with WebFBundle for faster first render." });
    }

    if (!signals.usesHttpCacheMode) {
      out.push({ id: "host/http-cache-mode", reason: "Set an explicit HttpCacheMode and provide cache clear hooks." });
    }

    if (!signals.usesLcpCallbacks) {
      out.push({ id: "perf/loading-state-events", reason: "Add FP/FCP/LCP/DOMContentLoaded/load listeners for performance monitoring." });
      out.push({ id: "perf/loadingstate-dump", reason: "Dump detailed loading state data at final LCP for diagnosing slow startup." });
      out.push({ id: "perf/lcp-content-verification", reason: "Add LCP content verification to validate meaningful LCP." });
    }

    if (!signals.usesWebFSubView) {
      out.push({ id: "routing/go-router-webfsubview", reason: "Scaffold a go_router catch-all route mapping to WebFSubView." });
    }
  }

  if (type === "webf-app" || type === "monorepo") {
    out.push({ id: "app/vitest-config", reason: "Add a basic Vitest configuration for the WebF app layer." });
    out.push({ id: "app/react-testing-library-example", reason: "Example component test scaffolding with React Testing Library." });
    out.push({ id: "app/theming-prefers-color-scheme-css", reason: "CSS baseline for prefers-color-scheme driven theming." });
    out.push({ id: "app/theming-matchmedia-listener", reason: "JS matchMedia listener for theme changes." });
  }

  out.push({ id: "bridge-module/typescript-module-dts", reason: "TypeScript *.module.d.ts skeleton for module-codegen." });
  out.push({ id: "bridge-module/dart-webfbasemodule", reason: "Dart WebFBaseModule skeleton for bridge modules." });

  return dedupeById(out);
}

function dedupeById(entries: Array<{ id: string; reason: string }>): Array<{ id: string; reason: string }> {
  const seen = new Set<string>();
  const out: Array<{ id: string; reason: string }> = [];
  for (const e of entries) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return out;
}

function readPackageJsonIfPresent(cwd: string, findings: ProjectFinding[]): ProjectProfile["packageJson"] | undefined {
  const packageJsonPath = path.join(cwd, "package.json");
  if (!fs.existsSync(packageJsonPath)) return undefined;

  try {
    const raw = fs.readFileSync(packageJsonPath, "utf-8");
    const parsed = JSON.parse(raw) as any;
    return {
      path: packageJsonPath,
      name: typeof parsed?.name === "string" ? parsed.name : undefined,
      dependencies: isObject(parsed?.dependencies) ? parsed.dependencies : {},
      devDependencies: isObject(parsed?.devDependencies) ? parsed.devDependencies : {},
      scripts: isObject(parsed?.scripts) ? parsed.scripts : {},
    };
  } catch (err) {
    findings.push({
      id: "package-json-parse-failed",
      severity: "warning",
      title: "Failed to parse package.json",
      details: String(err),
      file: packageJsonPath,
    });
    return undefined;
  }
}

function readPubspecIfPresent(cwd: string, findings: ProjectFinding[]): ProjectProfile["pubspec"] | undefined {
  const pubspecPath = path.join(cwd, "pubspec.yaml");
  if (!fs.existsSync(pubspecPath)) return undefined;

  const raw = safeReadText(pubspecPath);
  if (!raw) return undefined;

  const nameMatch = raw.match(/^\s*name\s*:\s*([^\n#]+)\s*$/m);
  const dependencies = parseYamlTopLevelMap(raw, "dependencies");
  const devDependencies = parseYamlTopLevelMap(raw, "dev_dependencies");

  if (!dependencies && !devDependencies) {
    findings.push({
      id: "pubspec-parse-limited",
      severity: "info",
      title: "Limited pubspec.yaml parsing",
      details: "Could not reliably parse dependencies; falling back to heuristic detection only.",
      file: pubspecPath,
    });
  }

  return {
    path: pubspecPath,
    name: nameMatch ? nameMatch[1]?.trim() : undefined,
    dependencies: dependencies ?? {},
    devDependencies: devDependencies ?? {},
  };
}

function parseYamlTopLevelMap(content: string, key: string): Record<string, string> | null {
  const lines = content.split("\n");
  const idx = lines.findIndex((l) => new RegExp(`^\\s*${escapeRegex(key)}\\s*:\\s*$`).test(l));
  if (idx < 0) return null;

  const out: Record<string, string> = {};
  for (let i = idx + 1; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (/^\S/.test(line)) break; // next top-level key
    const m = line.match(/^\s{2}([A-Za-z0-9_\\-]+)\s*:\s*([^\n#]+)?/);
    if (!m) continue;
    const dep = m[1]!.trim();
    const ver = (m[2] ?? "").trim();
    out[dep] = ver;
  }

  return out;
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isObject(value: unknown): value is Record<string, string> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function safeReadText(filePath: string): string | undefined {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return undefined;
  }
}

type ScanResult = {
  signals: Omit<ProjectProfile["signals"], "evidence">;
  evidence: Array<{ signal: string; file: string }>;
};

function scanCodeSignals(cwd: string): ScanResult {
  const patterns: Array<{ key: keyof ScanResult["signals"]; re: RegExp }> = [
    { key: "usesGoRouter", re: /\bGoRouter\b|package:go_router\// },
    { key: "usesWebFControllerManager", re: /\bWebFControllerManager\b/ },
    { key: "usesWebFControllerManagerInitialize", re: /WebFControllerManager\.instance\.initialize\s*\(/ },
    { key: "usesWebFBundle", re: /\bWebFBundle\b/ },
    { key: "usesWebFBundleFromUrl", re: /WebFBundle\.fromUrl\s*\(/ },
    { key: "usesWebFBundleFromAsset", re: /WebFBundle\.fromAsset\s*\(/ },
    { key: "usesWebFSubView", re: /\bWebFSubView\b/ },
    { key: "usesHttpCacheMode", re: /\bHttpCacheMode\b|setHttpCacheMode\s*\(/ },
    { key: "usesDumpLoadingState", re: /\bdumpLoadingState\s*\(/ },
    { key: "usesLcpCallbacks", re: /\bonLCP\b|onLargestContentfulPaint|onFinalLargestContentfulPaint/ },
  ];

  const signals: any = Object.fromEntries(patterns.map((p) => [p.key, false]));
  const evidence: Array<{ signal: string; file: string }> = [];

  const dartFiles = collectFiles(path.join(cwd, "lib"), { exts: [".dart"], maxFiles: 250 });
  const jsFiles = collectFiles(path.join(cwd, "src"), { exts: [".ts", ".tsx", ".js", ".jsx"], maxFiles: 250 });

  for (const filePath of [...dartFiles, ...jsFiles]) {
    const content = safeReadSmallText(filePath, 1024 * 300);
    if (!content) continue;

    for (const p of patterns) {
      if (signals[p.key]) continue;
      if (!p.re.test(content)) continue;
      signals[p.key] = true;
      evidence.push({ signal: String(p.key), file: filePath });
    }
  }

  return { signals, evidence };
}

function safeReadSmallText(filePath: string, maxBytes: number): string | undefined {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return undefined;
    if (stat.size > maxBytes) return undefined;
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return undefined;
  }
}

type CollectFilesOptions = {
  exts: string[];
  maxFiles: number;
};

function collectFiles(rootDir: string, options: CollectFilesOptions): string[] {
  const out: string[] = [];
  if (!fs.existsSync(rootDir)) return out;

  const ignoreDirNames = new Set([
    ".git",
    "node_modules",
    "build",
    "dist",
    ".dart_tool",
    ".idea",
    ".vscode",
    ".turbo",
    ".next",
    ".gradle",
    "Pods",
  ]);

  function walk(dir: string) {
    if (out.length >= options.maxFiles) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (out.length >= options.maxFiles) return;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ignoreDirNames.has(ent.name)) continue;
        walk(full);
        continue;
      }
      if (!ent.isFile()) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (!options.exts.includes(ext)) continue;
      out.push(full);
    }
  }

  walk(rootDir);
  return out;
}
