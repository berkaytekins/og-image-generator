"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { OgForm } from "@/components/forms/og-form";
import { CsvUpload } from "@/components/forms/csv-upload";
import { OgPreview } from "@/components/og/og-preview";
import { slugify } from "@/lib/slugify";
import type { ParsedCsvResult } from "@/lib/csv";
import type { OgInput, ValidationError } from "@/lib/validate";
import { brand } from "@/lib/brand";

type Tab = "single" | "bulk";

interface BulkProgress {
  total: number;
  completed: number;
  failed: number;
  status: "idle" | "generating" | "done";
}

const primaryButtonClass =
  "w-full rounded-lg bg-[#16181d] px-6 py-4 text-base font-semibold text-white transition-colors duration-150 cursor-pointer hover:bg-[#3a3b40] disabled:cursor-not-allowed disabled:bg-[#b7bcc5] disabled:text-white";

export default function Home() {
  const [title, setTitle] = useState<string>(brand.defaults.title);
  const [author, setAuthor] = useState<string>(brand.defaults.author);
  const [authorTitle, setAuthorTitle] = useState<string>(brand.defaults.authorTitle);
  const [category, setCategory] = useState<string>(brand.defaults.category);
  const [date, setDate] = useState("");
  const [authorImage, setAuthorImage] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);

  const [tab, setTab] = useState<Tab>("single");

  const [csvResult, setCsvResult] = useState<ParsedCsvResult | null>(null);
  const [bulkProgress, setBulkProgress] = useState<BulkProgress>({
    total: 0,
    completed: 0,
    failed: 0,
    status: "idle",
  });
  const [bulkErrors, setBulkErrors] = useState<ValidationError[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);

  const handleCsvParsed = useCallback((result: ParsedCsvResult) => {
    setCsvResult(result);
    setBulkErrors(result.errors);
    setBulkProgress({
      total: result.validRows.length,
      completed: 0,
      failed: 0,
      status: "idle",
    });
    setZipBlob(null);
  }, []);

  function handleCsvClear() {
    setCsvResult(null);
    setBulkErrors([]);
    setBulkProgress({ total: 0, completed: 0, failed: 0, status: "idle" });
    setZipBlob(null);
  }

  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewBlob(null);
  }

  function handleFieldChange<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      clearPreview();
    };
  }

  const initialGenerated = useRef(false);
  useEffect(() => {
    if (initialGenerated.current) return;
    initialGenerated.current = true;

    // Generate the first preview from the default values
    generateSingle();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generateSingle() {
    setGenerating(true);
    clearPreview();
    try {
      const res = await fetch("/api/og", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          author,
          authorTitle,
          category,
          date,
          authorImage: authorImage || undefined,
        }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      setPreviewBlob(blob);
    } finally {
      setGenerating(false);
    }
  }

  function downloadBulkZip() {
    if (!zipBlob) return;
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "og-images.zip";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadSingle() {
    if (!previewBlob) return;
    const url = URL.createObjectURL(previewBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(title) || "og-image"}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function generateBulk() {
    if (!csvResult || csvResult.validRows.length === 0) return;

    setBulkProgress({
      total: csvResult.validRows.length,
      completed: 0,
      failed: 0,
      status: "generating",
    });

    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    let completed = 0;
    let failed = 0;

    for (const row of csvResult.validRows) {
      try {
        const params = new URLSearchParams({
          title: row.title,
          author: row.author || "",
          authorTitle: row.authorTitle || "",
          category: row.category,
          date: row.date || "",
        });
        if (row.authorImage) {
          params.set("authorImage", row.authorImage);
        }
        const res = await fetch(`/api/og?${params.toString()}`);
        const blob = await res.blob();
        const filename = `${row.slug || slugify(row.title)}.png`;
        zip.file(filename, blob);
        completed++;
      } catch {
        failed++;
      }
      setBulkProgress((p) => ({
        ...p,
        completed: completed,
        failed: failed,
      }));
    }

    const generatedZip = await zip.generateAsync({ type: "blob" });
    setZipBlob(generatedZip);

    setBulkProgress((p) => ({ ...p, status: "done" }));
  }

  function buildOgUrl(row: OgInput) {
    const params = new URLSearchParams({
      title: row.title,
      author: row.author || "",
      authorTitle: row.authorTitle || "",
      category: row.category,
      date: row.date || "",
    });
    if (row.authorImage) {
      params.set("authorImage", row.authorImage);
    }
    return `/api/og?${params.toString()}`;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-10 py-7">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={brand.logo.onLight}
            alt={brand.name}
            style={{ width: 125 }}
          />
          <a
            href="https://github.com/berkaytekins/og-image-generator"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-base font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            GitHub
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-10">
        {/* Page title */}
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">
          OG Image Generator
        </h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-10 w-fit">
          <button
            onClick={() => setTab("single")}
            className={`px-6 py-2.5 rounded-lg text-[15px] font-medium transition-colors cursor-pointer ${
              tab === "single"
                ? "bg-gray-900 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Single
          </button>
          <button
            onClick={() => setTab("bulk")}
            className={`px-6 py-2.5 rounded-lg text-[15px] font-medium transition-colors cursor-pointer ${
              tab === "bulk"
                ? "bg-gray-900 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Bulk CSV
          </button>
        </div>

        {tab === "single" ? (
          /* ======================== SINGLE MODE ======================== */
          <div className="grid grid-cols-1 lg:grid-cols-[480px_1fr] gap-10">
            {/* Left: form */}
            <div className="space-y-5">
              <div className="bg-white border border-gray-200 rounded-2xl p-7 shadow-sm">
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">
                  Post Details
                </h2>
                <OgForm
                  title={title}
                  author={author}
                  authorTitle={authorTitle}
                  category={category}
                  date={date}
                  authorImage={authorImage}
                  onTitleChange={handleFieldChange(setTitle)}
                  onAuthorChange={handleFieldChange(setAuthor)}
                  onAuthorTitleChange={handleFieldChange(setAuthorTitle)}
                  onCategoryChange={handleFieldChange(setCategory)}
                  onDateChange={handleFieldChange(setDate)}
                  onAuthorImageChange={handleFieldChange(setAuthorImage)}
                />
              </div>

              {/* Generate button */}
              <button
                onClick={generateSingle}
                disabled={!title || !category || generating}
                className={primaryButtonClass}
              >
                {generating ? "Generating..." : "Generate"}
              </button>

              {/* API endpoint */}
              <div className="bg-white border border-gray-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    API Endpoint
                  </p>
                  <button
                    onClick={() => {
                      const params = new URLSearchParams();
                      if (title) params.set("title", title);
                      if (author) params.set("author", author);
                      if (authorTitle) params.set("authorTitle", authorTitle);
                      if (category) params.set("category", category);
                      if (date) params.set("date", date);
                      const url = `${window.location.origin}/api/og?${params.toString()}`;
                      navigator.clipboard.writeText(url);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="text-sm font-medium text-gray-900 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    {copied ? "Copied!" : "Copy URL"}
                  </button>
                </div>
                <code className="text-sm text-gray-500 break-all leading-relaxed block">
                  {`GET /api/og?title=${encodeURIComponent(title || "...")}&author=${encodeURIComponent(author || "...")}&authorTitle=${encodeURIComponent(authorTitle || "...")}&category=${encodeURIComponent(category || "...")}&date=${encodeURIComponent(date || "...")}`}
                </code>
              </div>
            </div>

            {/* Right: preview + download */}
            <div className="space-y-4">
              <OgPreview imageUrl={previewUrl} />
              <button
                onClick={downloadSingle}
                disabled={!previewBlob}
                className={primaryButtonClass}
              >
                Download PNG
              </button>
            </div>
          </div>
        ) : (
          /* ======================== BULK MODE ======================== */
          <div className="grid grid-cols-1 lg:grid-cols-[480px_1fr] gap-10">
            {/* Left: CSV upload */}
            <div className="space-y-5">
              <div className="bg-white border border-gray-200 rounded-2xl p-7 shadow-sm">
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6">
                  CSV Upload
                </h2>
                <CsvUpload onParsed={handleCsvParsed} onClear={handleCsvClear} />

                {csvResult && (
                  <div className="mt-5 space-y-2">
                    <p className="text-[15px] text-gray-600">
                      <span className="text-green-600 font-semibold">
                        {csvResult.validRows.length}
                      </span>{" "}
                      valid rows
                      {csvResult.errors.length > 0 && (
                        <>
                          {" "}
                          &middot;{" "}
                          <span className="text-red-500 font-semibold">
                            {csvResult.errors.length}
                          </span>{" "}
                          errors
                        </>
                      )}
                    </p>
                  </div>
                )}

                {bulkErrors.length > 0 && (
                  <div className="mt-3 max-h-32 overflow-y-auto space-y-1">
                    {bulkErrors.map((err, i) => (
                      <p key={i} className="text-sm text-red-500">
                        Row {err.row}: {err.message}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={generateBulk}
                disabled={
                  !csvResult ||
                  csvResult.validRows.length === 0 ||
                  bulkProgress.status === "generating"
                }
                className={primaryButtonClass}
              >
                {bulkProgress.status === "generating"
                  ? `Generating ${bulkProgress.completed}/${bulkProgress.total}...`
                  : bulkProgress.status === "done"
                  ? `Regenerate (${bulkProgress.completed} images)`
                  : "Generate ZIP"}
              </button>

              <button
                onClick={downloadBulkZip}
                disabled={!zipBlob}
                className={primaryButtonClass}
              >
                Download ZIP
              </button>

              {bulkProgress.status === "generating" && (
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gray-900 h-2.5 transition-all duration-300 rounded-full"
                    style={{
                      width: `${
                        ((bulkProgress.completed + bulkProgress.failed) /
                          bulkProgress.total) *
                        100
                      }%`,
                    }}
                  />
                </div>
              )}

              {bulkProgress.status === "done" && bulkProgress.failed > 0 && (
                <p className="text-[15px] text-red-500">
                  {bulkProgress.failed} image(s) failed to generate.
                </p>
              )}
            </div>

            {/* Right: bulk preview grid */}
            <div>
              {csvResult && csvResult.validRows.length > 0 ? (
                <div className="space-y-5">
                  <p className="text-[15px] text-gray-500">
                    Previewing first {Math.min(csvResult.validRows.length, 4)}{" "}
                    of {csvResult.validRows.length} images
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {csvResult.validRows.slice(0, 4).map((row, i) => (
                      <div key={i} className="space-y-2">
                        <div
                          className="w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm"
                          style={{ aspectRatio: "1200/630" }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={buildOgUrl(row)}
                            alt={row.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-sm text-gray-400 truncate">
                          {row.slug || slugify(row.title)}.png
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-64 border border-dashed border-gray-300 rounded-2xl">
                  <p className="text-gray-400 text-[15px]">
                    Upload a CSV to see previews
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
