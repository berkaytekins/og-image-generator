import { ImageResponse } from "next/og";
import { getCategoryColor } from "@/lib/category-colors";
import { brand, withAlpha } from "@/lib/brand";

export const runtime = "nodejs";

interface OgParams {
  title: string;
  author: string;
  authorTitle: string;
  category: string;
  date: string;
  authorImage?: string;
}

function normalizeHttpsUrl(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

async function resolveAuthorImage(
  authorImage?: string | null
): Promise<string | undefined> {
  const trimmed = authorImage?.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }

  const httpsUrl = normalizeHttpsUrl(trimmed);
  if (!httpsUrl) return undefined;

  try {
    const response = await fetch(httpsUrl, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return undefined;
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) {
      return undefined;
    }

    const data = await response.arrayBuffer();
    const base64 = Buffer.from(data).toString("base64");
    return `data:${contentType};base64,${base64}`;
  } catch {
    return undefined;
  }
}

function formatDate(d: string): string {
  if (!d) return "";
  try {
    const date = new Date(d);
    if (isNaN(date.getTime())) return d;
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yy = String(date.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  } catch {
    return d;
  }
}

async function loadFonts(origin: string) {
  const [interBoldData, interRegularData] = await Promise.all([
    fetch(`${origin}/brand/Inter-Bold.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origin}/brand/Inter-Regular.ttf`).then((r) => r.arrayBuffer()),
  ]);
  return { interBoldData, interRegularData };
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function titleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

function renderOg(params: OgParams, origin: string) {
  const { title, category, date, authorImage } = params;
  const author = titleCase(params.author);
  const authorTitle = titleCase(params.authorTitle);

  const truncatedCategory =
    category.length > 30 ? category.slice(0, 27) + "..." : category;
  const capitalizedTitle = titleCase(title);
  const displayTitle =
    capitalizedTitle.length > 80 ? capitalizedTitle.slice(0, 77) + "..." : capitalizedTitle;
  const titleSize = title.length > 60 ? 50 : title.length > 40 ? 60 : 72;
  const badgeColor = getCategoryColor(category);
  const formattedDate = formatDate(date);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: brand.colors.background,
        padding: 60,
        position: "relative",
        overflow: "hidden",
        fontFamily: "Inter",
      }}
    >
      {/* Accent glow, top right */}
      <div
        style={{
          position: "absolute",
          top: -100,
          right: -100,
          width: 480,
          height: 480,
          borderRadius: 9999,
          backgroundColor: withAlpha(brand.colors.accent, 0.12),
          display: "flex",
        }}
      />

      {/* Smaller inner glow */}
      <div
        style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 300,
          height: 300,
          borderRadius: 9999,
          backgroundColor: withAlpha(brand.colors.accent, 0.08),
          display: "flex",
        }}
      />

      {/* Top accent line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 4,
          background: `linear-gradient(to right, ${brand.colors.accent}, ${brand.colors.accentSecondary})`,
          display: "flex",
        }}
      />

      {/* Top row: category badge (left) + date (right) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            backgroundColor: badgeColor,
            color: brand.colors.text,
            fontSize: 18,
            fontWeight: 700,
            fontFamily: "Inter",
            paddingLeft: 22,
            paddingRight: 22,
            paddingTop: 9,
            paddingBottom: 9,
            borderRadius: 20,
            letterSpacing: 1,
          }}
        >
          {truncatedCategory.toUpperCase()}
        </div>
        {formattedDate ? (
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: "rgba(255,255,255,0.45)",
              fontFamily: "Inter",
              display: "flex",
            }}
          >
            {formattedDate}
          </div>
        ) : null}
      </div>

      {/* Title */}
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          paddingTop: 16,
          paddingBottom: 16,
          paddingRight: 40,
        }}
      >
        <div
          style={{
            fontSize: titleSize,
            fontWeight: 700,
            fontFamily: "Inter",
            color: brand.colors.text,
            lineHeight: 1.15,
            letterSpacing: -1,
            display: "flex",
          }}
        >
          {displayTitle}
        </div>
      </div>

      {/* Bottom: author + logo */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Author section: photo + name + title */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {authorImage ? (
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 9999,
                overflow: "hidden",
                border: `3px solid ${withAlpha(brand.colors.accent, 0.5)}`,
                display: "flex",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={authorImage}
                width={96}
                height={96}
                style={{ objectFit: "cover" }}
              />
            </div>
          ) : author ? (
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 9999,
                backgroundColor: withAlpha(brand.colors.accent, 0.25),
                border: `3px solid ${withAlpha(brand.colors.accent, 0.5)}`,
                color: brand.colors.text,
                fontSize: 36,
                fontWeight: 700,
                fontFamily: "Inter",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {initials(author)}
            </div>
          ) : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {author ? (
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 700,
                  fontFamily: "Inter",
                  color: brand.colors.text,
                  display: "flex",
                }}
              >
                {author}
              </div>
            ) : null}
            {authorTitle ? (
              <div
                style={{
                  fontSize: 24,
                  color: "rgba(255,255,255,0.55)",
                  fontFamily: "Inter",
                  display: "flex",
                }}
              >
                {authorTitle}
              </div>
            ) : null}
          </div>
        </div>

        {/* Brand logo */}
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${origin}${brand.logo.onDark}`}
            height={brand.logo.cardHeight}
          />
        </div>
      </div>
    </div>
  );
}

// GET: supports optional HTTPS author image
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = new URL(request.url).origin;
  const [{ interBoldData, interRegularData }, authorImage] = await Promise.all([
    loadFonts(origin),
    resolveAuthorImage(searchParams.get("authorImage")),
  ]);

  const params: OgParams = {
    title: searchParams.get("title") || "Untitled Post",
    author: searchParams.get("author") || "",
    authorTitle: searchParams.get("authorTitle") || "",
    category: searchParams.get("category") || "Blog",
    date: searchParams.get("date") || "",
    authorImage,
  };

  return new ImageResponse(renderOg(params, origin), {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Inter", data: interBoldData, weight: 700 as const, style: "normal" as const },
      { name: "Inter", data: interRegularData, weight: 400 as const, style: "normal" as const },
    ],
  });
}

// POST: with author image (base64)
export async function POST(request: Request) {
  const body = await request.json();
  const origin = new URL(request.url).origin;
  const [{ interBoldData, interRegularData }, authorImage] = await Promise.all([
    loadFonts(origin),
    resolveAuthorImage(body.authorImage || undefined),
  ]);

  const params: OgParams = {
    title: body.title || "Untitled Post",
    author: body.author || "",
    authorTitle: body.authorTitle || "",
    category: body.category || "Blog",
    date: body.date || "",
    authorImage,
  };

  return new ImageResponse(renderOg(params, origin), {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Inter", data: interBoldData, weight: 700 as const, style: "normal" as const },
      { name: "Inter", data: interRegularData, weight: 400 as const, style: "normal" as const },
    ],
  });
}
