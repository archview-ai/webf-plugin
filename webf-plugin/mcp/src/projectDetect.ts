import fs from "node:fs";
import path from "node:path";

export type ProjectType = "webf-app" | "flutter-host" | "monorepo" | "unknown";

export type ProjectDetection = {
  type: ProjectType;
  cwd: string;
  signals: {
    hasPackageJson: boolean;
    hasPubspecYaml: boolean;
    hasViteConfig: boolean;
    hasFlutterLibDir: boolean;
    hasWebfDependencyInPubspec: boolean;
    hasOpenWebfDependencyInPackageJson: boolean;
    exampleEvidence: string[];
  };
  recommendedCommands: string[];
};

export function detectProject(cwd: string): ProjectDetection {
  const packageJsonPath = path.join(cwd, "package.json");
  const pubspecYamlPath = path.join(cwd, "pubspec.yaml");

  const viteConfigCandidates = ["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"].map(
    (p) => path.join(cwd, p)
  );

  const flutterLibDir = path.join(cwd, "lib");

  const hasPackageJson = fs.existsSync(packageJsonPath);
  const hasPubspecYaml = fs.existsSync(pubspecYamlPath);
  const hasViteConfig = viteConfigCandidates.some((p) => fs.existsSync(p));
  const hasFlutterLibDir = fs.existsSync(flutterLibDir) && fs.statSync(flutterLibDir).isDirectory();

  let hasWebfDependencyInPubspec = false;
  let pubspecExcerpt: string | undefined;
  if (hasPubspecYaml) {
    const content = safeReadText(pubspecYamlPath);
    pubspecExcerpt = content?.split("\n").slice(0, 200).join("\n");
    if (content) {
      hasWebfDependencyInPubspec = /\bwebf\s*:/m.test(content) || /package:webf\/webf\.dart/.test(content);
    }
  }

  let hasOpenWebfDependencyInPackageJson = false;
  let packageJsonExcerpt: string | undefined;
  if (hasPackageJson) {
    const content = safeReadText(packageJsonPath);
    packageJsonExcerpt = content?.slice(0, 5000);
    if (content) {
      hasOpenWebfDependencyInPackageJson = /\"@openwebf\//.test(content) || /\"webf\"\s*:/i.test(content);
    }
  }

  const looksLikeWebfApp = hasPackageJson && (hasViteConfig || hasOpenWebfDependencyInPackageJson);
  const looksLikeFlutterHost = hasPubspecYaml && (hasWebfDependencyInPubspec || hasFlutterLibDir);

  let type: ProjectType = "unknown";
  if (looksLikeWebfApp && looksLikeFlutterHost) type = "monorepo";
  else if (looksLikeWebfApp) type = "webf-app";
  else if (looksLikeFlutterHost) type = "flutter-host";

  const exampleEvidence: string[] = [];
  if (hasViteConfig) exampleEvidence.push("Found Vite config");
  if (hasOpenWebfDependencyInPackageJson) exampleEvidence.push("package.json references @openwebf/*");
  if (hasWebfDependencyInPubspec) exampleEvidence.push("pubspec.yaml references webf");
  if (hasFlutterLibDir) exampleEvidence.push("Found Flutter lib/ directory");

  if (pubspecExcerpt && pubspecExcerpt.includes("webf:")) exampleEvidence.push("pubspec.yaml contains webf:");
  if (packageJsonExcerpt && packageJsonExcerpt.includes("@openwebf/"))
    exampleEvidence.push("package.json contains @openwebf/");

  return {
    type,
    cwd,
    signals: {
      hasPackageJson,
      hasPubspecYaml,
      hasViteConfig,
      hasFlutterLibDir,
      hasWebfDependencyInPubspec,
      hasOpenWebfDependencyInPackageJson,
      exampleEvidence,
    },
    recommendedCommands: recommendedCommandsFor(type),
  };
}

function recommendedCommandsFor(type: ProjectType): string[] {
  switch (type) {
    case "webf-app":
      return [
        "/openwebf:app-dev-workflow",
        "/openwebf:app-testing",
        "/openwebf:app-deploy-assets",
        "/openwebf:bridge-module",
      ];
    case "flutter-host":
      return [
        "/openwebf:host-add-webf",
        "/openwebf:host-embedding",
        "/openwebf:host-hybrid-routing",
        "/openwebf:host-caching",
        "/openwebf:host-performance",
      ];
    case "monorepo":
      return [
        "/openwebf:doctor",
        "/openwebf:app-dev-workflow",
        "/openwebf:host-add-webf",
        "/openwebf:bridge-module",
        "/openwebf:release-check",
      ];
    default:
      return ["/openwebf:doctor", "/openwebf:docs"];
  }
}

function safeReadText(filePath: string): string | undefined {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return undefined;
  }
}

