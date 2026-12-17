"use client";

import { useEffect, useRef, useState } from "react";

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type PickerView = "days" | "months" | "years";

function getToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDate(value: string) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function formatDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayValue(value: string) {
  const date = parseDate(value);
  if (!date) return "dd/mm/yyyy";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function getCalendarDays(month: Date) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const startOffset = firstDay.getDay();
  const startDate = new Date(firstDay);
  startDate.setDate(firstDay.getDate() - startOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(startDate);
    day.setDate(startDate.getDate() + index);
    return day;
  });
}

function getYearRange(centerYear: number) {
  const startYear = Math.floor(centerYear / 12) * 12;
  return Array.from({ length: 12 }, (_, index) => startYear + index);
}

export function DatePicker({ value, onChange }: DatePickerProps) {
  const selectedDate = parseDate(value);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<PickerView>("days");
  const [displayMonth, setDisplayMonth] = useState<Date>(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(getToday().getFullYear(), getToday().getMonth(), 1)
  );
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedDate) return;

    setDisplayMonth(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
    );
  }, [value]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setView("days");
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setView("days");
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const calendarDays = getCalendarDays(displayMonth);
  const today = getToday();

  function openPicker() {
    setDisplayMonth(
      selectedDate
        ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
        : new Date(today.getFullYear(), today.getMonth(), 1)
    );
    setView("days");
    setIsOpen((current) => !current);
  }

  function stepView(offset: number) {
    if (view === "days") {
      setDisplayMonth(
        new Date(displayMonth.getFullYear(), displayMonth.getMonth() + offset, 1)
      );
      return;
    }

    if (view === "months") {
      setDisplayMonth(
        new Date(displayMonth.getFullYear() + offset, displayMonth.getMonth(), 1)
      );
      return;
    }

    setDisplayMonth(
      new Date(displayMonth.getFullYear() + offset * 12, displayMonth.getMonth(), 1)
    );
  }

  function selectDate(date: Date) {
    onChange(formatDateValue(date));
    setIsOpen(false);
    setView("days");
  }

  function clearDate() {
    onChange("");
    setIsOpen(false);
    setView("days");
  }

  function selectToday() {
    onChange(formatDateValue(today));
    setDisplayMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setIsOpen(false);
    setView("days");
  }

  function selectMonth(monthIndex: number) {
    setDisplayMonth(new Date(displayMonth.getFullYear(), monthIndex, 1));
    setView("days");
  }

  function selectYear(year: number) {
    setDisplayMonth(new Date(year, displayMonth.getMonth(), 1));
    setView("months");
  }

  function openHigherView() {
    if (view === "days") {
      setView("months");
      return;
    }

    if (view === "months") {
      setView("years");
    }
  }

  function goBackView() {
    if (view === "years") {
      setView("months");
      return;
    }

    if (view === "months") {
      setView("days");
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={openPicker}
        className={`flex h-14 w-full cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-white px-4 text-left text-base transition-colors ${
          isOpen
            ? "border-gray-400 ring-2 ring-gray-900/10"
            : "hover:border-gray-300"
        }`}
      >
        <span className={value ? "text-gray-900" : "text-gray-400"}>
          {formatDisplayValue(value)}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gray-700"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>

      {isOpen ? (
        <div className="absolute left-0 top-[calc(100%+8px)] z-20 w-full min-w-[290px] rounded-2xl border border-gray-200 bg-white p-4 shadow-[0_16px_40px_rgba(17,24,39,0.12)]">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={view === "days" ? () => stepView(-1) : goBackView}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              aria-label={view === "days" ? "Previous month" : "Go back"}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              onClick={openHigherView}
              className={`rounded-lg px-3 py-1 text-[15px] font-semibold text-gray-900 transition-colors ${
                view === "years"
                  ? "cursor-default"
                  : "cursor-pointer hover:bg-gray-100"
              }`}
              disabled={view === "years"}
            >
              {view === "days"
                ? `${MONTH_LABELS[displayMonth.getMonth()]} ${displayMonth.getFullYear()}`
                : view === "months"
                  ? `${displayMonth.getFullYear()}`
                  : `${getYearRange(displayMonth.getFullYear())[0]} - ${
                      getYearRange(displayMonth.getFullYear())[11]
                    }`}
            </button>

            <button
              type="button"
              onClick={() => stepView(1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              aria-label={
                view === "days"
                  ? "Next month"
                  : view === "months"
                    ? "Next year"
                    : "Next years"
              }
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          {view === "days" ? (
            <>
              <div className="mb-2 grid grid-cols-7 gap-1">
                {WEEKDAY_LABELS.map((day) => (
                  <div
                    key={day}
                    className="flex h-9 items-center justify-center text-xs font-semibold uppercase tracking-[0.08em] text-gray-400"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day) => {
                  const isCurrentMonth =
                    day.getMonth() === displayMonth.getMonth() &&
                    day.getFullYear() === displayMonth.getFullYear();
                  const isSelected =
                    !!selectedDate &&
                    day.getDate() === selectedDate.getDate() &&
                    day.getMonth() === selectedDate.getMonth() &&
                    day.getFullYear() === selectedDate.getFullYear();
                  const isToday =
                    day.getDate() === today.getDate() &&
                    day.getMonth() === today.getMonth() &&
                    day.getFullYear() === today.getFullYear();

                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => selectDate(day)}
                      className={`flex h-9 cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-[#16181d] text-white"
                          : isCurrentMonth
                            ? "text-gray-900 hover:bg-gray-100"
                            : "text-gray-300 hover:bg-gray-50"
                      } ${isToday && !isSelected ? "ring-1 ring-gray-300" : ""}`}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          {view === "months" ? (
            <div className="grid grid-cols-3 gap-2">
              {MONTH_LABELS.map((monthLabel, monthIndex) => {
                const isSelected =
                  !!selectedDate &&
                  selectedDate.getMonth() === monthIndex &&
                  selectedDate.getFullYear() === displayMonth.getFullYear();
                const isCurrentDisplay = displayMonth.getMonth() === monthIndex;

                return (
                  <button
                    key={monthLabel}
                    type="button"
                    onClick={() => selectMonth(monthIndex)}
                    className={`flex h-11 cursor-pointer items-center justify-center rounded-xl px-3 text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-[#16181d] text-white"
                        : isCurrentDisplay
                          ? "bg-gray-100 text-gray-900"
                          : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {monthLabel.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          ) : null}

          {view === "years" ? (
            <div className="grid grid-cols-3 gap-2">
              {getYearRange(displayMonth.getFullYear()).map((year) => {
                const isSelected = !!selectedDate && selectedDate.getFullYear() === year;
                const isCurrentDisplay = displayMonth.getFullYear() === year;

                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() => selectYear(year)}
                    className={`flex h-11 cursor-pointer items-center justify-center rounded-xl px-3 text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-[#16181d] text-white"
                        : isCurrentDisplay
                          ? "bg-gray-100 text-gray-900"
                          : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={clearDate}
              className="cursor-pointer rounded-lg px-2 py-1 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={selectToday}
              className="cursor-pointer rounded-lg px-2 py-1 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100"
            >
              Today
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
