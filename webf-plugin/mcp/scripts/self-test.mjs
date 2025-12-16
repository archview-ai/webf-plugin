import fs from "node:fs";
import path from "node:path";

const docsPath = process.env.OPENWEBF_DOCS_PATH ?? path.resolve("data/openwebf-docs.json");
const templatesPath = process.env.OPENWEBF_TEMPLATES_PATH ?? path.resolve("data/templates.json");

if (!fs.existsSync(docsPath)) {
  console.error(`Missing docs snapshot at ${docsPath}`);
  process.exit(1);
}
if (!fs.existsSync(templatesPath)) {
  console.error(`Missing templates snapshot at ${templatesPath}`);
  process.exit(1);
}

const docs = JSON.parse(fs.readFileSync(docsPath, "utf-8"));
const templates = JSON.parse(fs.readFileSync(templatesPath, "utf-8"));

if (!Array.isArray(docs.sections) || docs.sections.length < 20) {
  console.error("Docs snapshot looks too small; expected many sections.");
  process.exit(1);
}

if (!Array.isArray(templates.templates) || templates.templates.length < 3) {
  console.error("Templates snapshot looks too small.");
  process.exit(1);
}

console.log("Self-test passed:");
console.log(`- docs sections: ${docs.sections.length}`);
console.log(`- templates: ${templates.templates.length}`);

