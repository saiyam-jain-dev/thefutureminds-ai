import assert from "node:assert/strict";
import test from "node:test";
import { plainText, employerText } from "../server/job-text.mjs";
test("Imported qualifications retain list boundaries and punctuation", () => {
  assert.equal(
    employerText(
      "<p>&#xa0;</p><ul><li>BSc&nbsp;or higher</li><li>R&amp;D&#x2019;s team<br>London</li></ul>",
    ),
    "• BSc or higher\n• R&D’s team\nLondon",
  );
});
test("Old plain text listings and double-escaped spacing", () => {
  assert.equal(
    plainText(
      "&#xa0;\n Work&#160;on R&amp;D.&#xa0; \r\n&#xA0;\n C++&amp;#xa0;&lt;3 years",
    ),
    "Work on R&D.\nC++ <3 years",
  );
});
