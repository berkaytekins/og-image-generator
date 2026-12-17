import Papa from "papaparse";
import type { OgInput, ValidationError } from "./validate";
import { validateRow } from "./validate";
import { slugify } from "./slugify";

export interface ParsedCsvResult {
  validRows: OgInput[];
  errors: ValidationError[];
  totalRows: number;
}

function normalizeAuthorImage(value?: string): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function parseCsv(file: File): Promise<ParsedCsvResult> {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const validRows: OgInput[] = [];
        const errors: ValidationError[] = [];

        const rows = results.data as Record<string, string>[];

        rows.forEach((row, index) => {
          const mapped: Partial<OgInput> = {
            title: row.title,
            author: row.author,
            authorTitle: row.authorTitle || row.author_title || "",
            category: row.category,
            date: row.date || "",
            authorImage: normalizeAuthorImage(
              row.authorImage || row.authorImageUrl
            ),
            slug: row.slug,
          };
          const { valid, errors: rowErrors } = validateRow(mapped, index + 1);
          if (valid) {
            validRows.push({
              title: mapped.title!.trim(),
              author: mapped.author?.trim() || "",
              authorTitle: mapped.authorTitle?.trim() || "",
              category: mapped.category!.trim(),
              date: mapped.date?.trim() || "",
              authorImage: mapped.authorImage,
              slug: mapped.slug?.trim() || slugify(mapped.title!),
            });
          } else {
            errors.push(...rowErrors);
          }
        });

        resolve({ validRows, errors, totalRows: rows.length });
      },
    });
  });
}
