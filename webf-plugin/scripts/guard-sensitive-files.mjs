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

const normalized = String(filePath);
const base = path.basename(normalized);

const blockedPatterns = [
  /(^|\/)\.env(\.|$)/,
  /(^|\/)\.git\//,
  /(^|\/)android\/key\.properties$/,
  /\.(jks|keystore|p12)$/i,
];

const allowedExceptions = [
  /(^|\/)\.env\.example$/i,
  /(^|\/)\.env\.sample$/i,
];

const isException = allowedExceptions.some((r) => r.test(normalized) || r.test(base));
const isBlocked = !isException && blockedPatterns.some((r) => r.test(normalized));

if (!isBlocked) process.exit(0);

console.error("Blocked by openwebf guardrail hook:");
console.error(`- Refusing to ${toolName} sensitive path: ${normalized}`);
console.error("- If you really need this change, do it manually or adjust the hook configuration.");
process.exit(2);

