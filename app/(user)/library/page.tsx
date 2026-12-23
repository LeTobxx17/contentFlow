
"use client";

import { useState } from "react";
import {
  Search,
  FileText,
  MoreHorizontal,
  Plus,
  Filter,
} from "lucide-react";
import Link from "next/link";

const contents = [
  {
    id: 1,
    title: "Why small businesses need a digital presence",
    type: "Blog Article",
    status: "Draft",
    date: "Dec 22, 2026",
  },
  {
    id: 2,
    title: "Building a stronger brand on LinkedIn",
    type: "Social Post",
    status: "Published",
    date: "Dec 21, 2026",
  },
  {
    id: 3,
    title: "Introducing our new product",
    type: "Marketing Copy",
    status: "Draft",
    date: "Dec 20, 2026",
  },
];

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredContents = contents.filter((content) => {
    const matchesSearch = content.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || content.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Content Library
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Organize and manage all your content in one place.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={17} />
          Create content
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total content</p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">24</h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Published</p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">16</h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Drafts</p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">8</h2>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search content..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-black"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-black"
            >
              <option value="All">All content</option>
              <option value="Draft">Drafts</option>
              <option value="Published">Published</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredContents.length > 0 ? (
            filteredContents.map((content) => (
              <div
                key={content.id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-gray-100 p-3">
                    <FileText size={19} className="text-gray-700" />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      {content.title}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {content.type} · {content.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      content.status === "Published"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {content.status}
                  </span>

                  <button
                    type="button"
                    aria-label={`More options for ${content.title}`}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="text-sm text-gray-500">
                No content found.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
