import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const input = fs.readFileSync(0, "utf-8");
let payload;
try {
  payload = JSON.parse(input);
} catch {
  process.exit(0);
}

const toolName = payload?.tool_name;
const filePath = payload?.tool_input?.file_path;

if (!filePath || (toolName !== "Write" && toolName !== "Edit")) process.exit(0);

const ext = path.extname(String(filePath)).toLowerCase();

if (ext === ".dart") {
  const res = spawnSync("dart", ["format", String(filePath)], { stdio: "inherit" });
  process.exit(res.status ?? 0);
}

if ([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".css", ".json", ".md", ".mdx"].includes(ext)) {
  const prettier = path.join(process.cwd(), "node_modules", ".bin", "prettier");
  if (!fs.existsSync(prettier)) process.exit(0);
  const res = spawnSync(prettier, ["--write", String(filePath)], { stdio: "inherit" });
  process.exit(res.status ?? 0);
}

process.exit(0);

