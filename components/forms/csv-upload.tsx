"use client";

import { useCallback, useRef, useState } from "react";
import { parseCsv, type ParsedCsvResult } from "@/lib/csv";

interface CsvUploadProps {
  onParsed: (result: ParsedCsvResult) => void;
  onClear?: () => void;
}

const SAMPLE_CSV = `title,author,authorTitle,category,date,authorImage,slug
How We Ship a Feature From Idea to Launch,Alex Morgan,Product Marketing,Product,2026-03-15,https://picsum.photos/seed/alex/96/96,ship-a-feature
A Practical Guide to Writing Release Notes,Product Team,Engineering,Guides,2026-03-10,,writing-release-notes
What We Learned Running Weekly Experiments,Sam Lee,Growth,Experiments,2026-02-28,https://picsum.photos/seed/sam/96/96,weekly-experiments
Five Onboarding Emails That Actually Get Read,,Lifecycle Marketing,Email,2026-02-20,,onboarding-emails`;

export function CsvUpload({ onParsed, onClear }: CsvUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setFileName(file.name);
      const result = await parseCsv(file);
      onParsed(result);
    },
    [onParsed]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".csv")) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    setFileName(null);
    if (inputRef.current) inputRef.current.value = "";
    onClear?.();
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-og-posts.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragOver
            ? "border-gray-900 bg-gray-100"
            : "border-gray-200 hover:border-gray-300 bg-gray-50"
        }`}
      >
        {fileName && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs leading-none hover:bg-red-500 transition-colors cursor-pointer z-10"
            aria-label="Remove file"
          >
            ×
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={onFileChange}
          className="hidden"
        />
        <div className="text-gray-400 text-[15px]">
          {fileName ? (
            <span className="text-gray-700 font-medium">{fileName}</span>
          ) : (
            <>
              <span className="text-gray-500">Drop a CSV file here</span> or
              click to upload
            </>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-400 leading-5">
        Optional CSV column:{" "}
        <span className="font-mono text-gray-500">authorImage</span> or{" "}
        <span className="font-mono text-gray-500">authorImageUrl</span> with a
        public HTTPS image URL.
      </p>
      <button
        onClick={downloadSample}
        className="text-sm text-gray-500 hover:text-gray-900 underline underline-offset-2 transition-colors cursor-pointer"
      >
        Download sample CSV
      </button>
    </div>
  );
}
