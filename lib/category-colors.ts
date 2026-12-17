import { brand } from "@/lib/brand";

const CATEGORY_PALETTE = [
  brand.colors.accent, // brand accent
  "#FF6B6B", // coral
  "#4ECDC4", // teal
  "#FFB347", // orange
  "#7EC8E3", // sky blue
  "#C3A6FF", // lavender
  "#82D9A5", // mint
  "#FF85A2", // pink
  "#6BCB77", // green
  "#FFD93D", // yellow
] as const;

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getCategoryColor(category: string): string {
  const index = hashString(category.toLowerCase().trim()) % CATEGORY_PALETTE.length;
  return CATEGORY_PALETTE[index];
}
