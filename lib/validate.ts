export interface OgInput {
  title: string;
  author: string;
  authorTitle: string;
  category: string;
  date?: string;
  authorImage?: string;
  slug?: string;
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export function validateRow(
  row: Partial<OgInput>,
  index: number
): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!row.title || row.title.trim() === "") {
    errors.push({ row: index, field: "title", message: "Title is required" });
  }

  if (!row.category || row.category.trim() === "") {
    errors.push({
      row: index,
      field: "category",
      message: "Category is required",
    });
  }

  return { valid: errors.length === 0, errors };
}
