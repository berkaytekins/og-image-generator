/**
 * Brand configuration.
 *
 * This is the only file you need to edit to make the generator yours:
 * set your name, point the logo paths at your own SVGs in /public/brand,
 * and pick your colors. The OG card, the UI and the category badges all
 * read from here.
 */
export const brand = {
  name: "Acme",

  logo: {
    /** Shown on the OG card, which has a dark background. */
    onDark: "/brand/logo-white.svg",
    /** Shown in the app header, which has a light background. */
    onLight: "/brand/logo-dark.svg",
    /** Logo height on the OG card, in pixels. */
    cardHeight: 48,
  },

  colors: {
    /** OG card background. */
    background: "#0F172A",
    /** Main accent: glow, avatar ring, first category color. */
    accent: "#6366F1",
    /** Second accent: right end of the top gradient line. */
    accentSecondary: "#22D3EE",
    /** Title and author text on the card. */
    text: "#FFFFFF",
  },

  /** Values the form starts with. */
  defaults: {
    title: "How We Ship a Feature From Idea to Launch",
    author: "Alex Morgan",
    authorTitle: "Product Marketing",
    category: "Product",
  },
} as const;

export const ogSize = {
  width: 1200,
  height: 630,
} as const;

/** Turns "#RRGGBB" into "rgba(r, g, b, alpha)". */
export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
