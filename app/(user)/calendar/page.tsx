
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

const events = [
  { day: 5, title: "Product announcement", platform: "LinkedIn" },
  { day: 12, title: "Weekly brand update", platform: "Instagram" },
  { day: 19, title: "Educational post", platform: "Facebook" },
  { day: 25, title: "Monthly newsletter", platform: "Email" },
];

export default function CalendarPage() {
  const [month, setMonth] = useState(11);
  const [year, setYear] = useState(2026);

  const monthName = new Date(year, month).toLocaleString("en", {
    month: "long",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const previousMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">
          Content Calendar
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Plan and organize your publishing schedule.
        </p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-950">
              {monthName} {year}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Your scheduled content
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={previousMonth}
              aria-label="Previous month"
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={nextMonth}
              aria-label="Next month"
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="py-3 text-xs font-semibold text-gray-500">
              {day}
            </div>
          ))}

          {Array.from({ length: firstDay }).map((_, index) => (
            <div key={`empty-${index}`} className="min-h-24 rounded-lg" />
          ))}

          {Array.from({ length: daysInMonth }, (_, index) => index + 1).map(
            (day) => {
              const dayEvents = events.filter((event) => event.day === day);

              return (
                <div
                  key={day}
                  className="min-h-24 rounded-lg border border-gray-100 p-2 text-left hover:bg-gray-50"
                >
                  <span className="text-xs font-medium text-gray-800">
                    {day}
                  </span>

                  {dayEvents.map((event) => (
                    <div
                      key={event.title}
                      className="mt-2 rounded bg-gray-100 p-1.5 text-left"
                    >
                      <p className="text-[10px] font-medium text-gray-800">
                        {event.title}
                      </p>
                      <p className="mt-1 text-[9px] text-gray-500">
                        {event.platform}
                      </p>
                    </div>
                  ))}
                </div>
              );
            }
          )}
        </div>
      </section>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <CalendarDays size={19} />
          <h2 className="text-sm font-semibold text-gray-900">
            Publishing schedule
          </h2>
        </div>
        <p className="mt-3 text-sm text-gray-500">
          Connect your social accounts to manage scheduled publishing.
        </p>
      </div>
    </div>
  );
}
