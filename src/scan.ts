export interface Finding {
  line: number;
  match: string;
  rule: "hardcoded-color" | "hardcoded-spacing";
  message: string;
}

const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/g;
const PX_VALUE = /\b\d+(?:\.\d+)?px\b/g;
const PROPERTY_LINE = /^\s*((?:--)?[\w-]+)\s*:\s*([^;]+);?/;

/**
 * Scans CSS/SCSS source for literal color and pixel values used as a property's
 * value — e.g. `color: #fff;` — while leaving custom-property *definitions*
 * (`--color-brand: #fff;`) alone, since that's where token literals are
 * supposed to live.
 */
export function scanCss(source: string): Finding[] {
  const findings: Finding[] = [];
  const lines = source.split(/\r?\n/);

  lines.forEach((rawLine, index) => {
    const propMatch = rawLine.match(PROPERTY_LINE);
    if (!propMatch) return;

    const [, property, value] = propMatch;
    if (property.startsWith("--")) return;

    const scrubbed = value.replace(/var\([^)]*\)/g, "");
    const line = index + 1;

    for (const match of scrubbed.matchAll(HEX_COLOR)) {
      findings.push({
        line,
        match: match[0],
        rule: "hardcoded-color",
        message: `Hardcoded color "${match[0]}" — use a design token (var(--color-...)) instead.`,
      });
    }

    for (const match of scrubbed.matchAll(PX_VALUE)) {
      findings.push({
        line,
        match: match[0],
        rule: "hardcoded-spacing",
        message: `Hardcoded spacing "${match[0]}" — use a spacing token (var(--spacing-...)) instead.`,
      });
    }
  });

  return findings;
}
