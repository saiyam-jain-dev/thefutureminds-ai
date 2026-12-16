import { decodeHTMLStrict } from "entities";
import { convert } from "html-to-text";

// A few employer feeds double-encode punctuation and non-breaking spaces.
export function plainText(input = "") {
  return decodeHTMLStrict(decodeHTMLStrict(String(input ?? "")))
    .replace(/[\u200b\uFEFF\u00ad]/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/gu, " ")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}
export function employerText(html = "") {
  return plainText(
    convert(html || "", {
      wordwrap: false,
      selectors: [
        { selector: "a", options: { ignoreHref: true } },
        { selector: "img", format: "skip" },
        { selector: "ul", options: { itemPrefix: "• " } },
        ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
          selector,
          options: { uppercase: false },
        })),
      ],
    }),
  );
}

export function cleanOpening(row) {
  const cleaned = { ...row };
  for (const key of [
    "title",
    "company",
    "location",
    "type",
    "details",
    "eligibility",
    "compensation",
  ]) {
    if (row[key]) cleaned[key] = plainText(row[key]);
  }
  return cleaned;
}
