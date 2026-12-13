// Fails if any placeholder content is left, so samples are never deployed.
import { sampleContentFiles } from "../src/content/sample";

const offenders = sampleContentFiles();

if (offenders.length > 0) {
  console.error("Sample content is still in place:\n  " + offenders.join("\n  "));
  console.error("Replace it and set `sample` to false before deploying.");
  process.exit(1);
}
console.log("No sample content found.");
