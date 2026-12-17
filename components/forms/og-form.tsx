"use client";

import { useRef } from "react";
import { DatePicker } from "@/components/forms/date-picker";

interface OgFormProps {
  title: string;
  author: string;
  authorTitle: string;
  category: string;
  date: string;
  authorImage: string | null;
  onTitleChange: (v: string) => void;
  onAuthorChange: (v: string) => void;
  onAuthorTitleChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onDateChange: (v: string) => void;
  onAuthorImageChange: (v: string | null) => void;
}

const inputClass =
  "w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors text-[15px]";
const labelClass = "block text-[15px] font-semibold text-gray-700 mb-2";

export function OgForm({
  title,
  author,
  authorTitle,
  category,
  date,
  authorImage,
  onTitleChange,
  onAuthorChange,
  onAuthorTitleChange,
  onCategoryChange,
  onDateChange,
  onAuthorImageChange,
}: OgFormProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onAuthorImageChange(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <div>
        <label className={labelClass}>Blog Title</label>
        <textarea
          className={`${inputClass} resize-none`}
          rows={3}
          placeholder="Enter blog post title..."
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3">
        <div>
          <label className={labelClass}>Category</label>
          <input
            className={inputClass}
            placeholder="Category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Date</label>
          <DatePicker value={date} onChange={onDateChange} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Name & Surname</label>
          <input
            className={inputClass}
            placeholder="Name Surname"
            value={author}
            onChange={(e) => onAuthorChange(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Title</label>
          <input
            className={inputClass}
            placeholder="Job title"
            value={authorTitle}
            onChange={(e) => onAuthorTitleChange(e.target.value)}
          />
        </div>
      </div>

      {/* Author image upload */}
      <div>
        <label className={labelClass}>Author Photo</label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="relative w-12 h-12 rounded-full border-2 border-dashed border-gray-300 hover:border-gray-500 flex items-center justify-center overflow-hidden transition-colors cursor-pointer shrink-0"
          >
            {authorImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={authorImage}
                alt="Author"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-400 text-lg">+</span>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          {authorImage ? (
            <button
              onClick={() => onAuthorImageChange(null)}
              className="text-xs text-red-500 hover:text-red-400 cursor-pointer"
            >
              Remove
            </button>
          ) : (
            <span className="text-xs text-gray-400">Optional</span>
          )}
        </div>
      </div>
    </div>
  );
}
