
"use client";

import { useState } from "react";
import { Lightbulb, Plus, Sparkles } from "lucide-react";

const initialIdeas = [
  {
    id: 1,
    title: "5 mistakes small businesses make on social media",
    category: "Educational",
    status: "New",
  },
  {
    id: 2,
    title: "How to build customer trust through content",
    category: "Brand Awareness",
    status: "Saved",
  },
  {
    id: 3,
    title: "Why consistent branding matters",
    category: "Marketing",
    status: "New",
  },
];

export default function IdeasPage() {
  const [ideas, setIdeas] = useState(initialIdeas);
  const [newIdea, setNewIdea] = useState("");

  const addIdea = () => {
    if (!newIdea.trim()) return;

    setIdeas([
      {
        id: Date.now(),
        title: newIdea,
        category: "General",
        status: "New",
      },
      ...ideas,
    ]);

    setNewIdea("");
  };

  const saveIdea = (id: number) => {
    setIdeas(
      ideas.map((idea) =>
        idea.id === id ? { ...idea, status: "Saved" } : idea
      )
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">Content Ideas</h1>
        <p className="mt-2 text-sm text-gray-500">
          Collect and organize ideas for your next content.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">
          Add a new idea
        </h2>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={newIdea}
            onChange={(e) => setNewIdea(e.target.value)}
            placeholder="Write your content idea..."
            className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
          />

          <button
            onClick={addIdea}
            className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm text-white hover:bg-gray-800"
          >
            <Plus size={17} />
            Add idea
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">
          Your ideas ({ideas.length})
        </h2>
        <span className="text-xs text-gray-500">Recently added</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ideas.map((idea) => (
          <div
            key={idea.id}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-lg bg-gray-100 p-2">
                <Lightbulb size={19} />
              </div>
              <span className="text-xs text-gray-500">{idea.status}</span>
            </div>

            <h3 className="text-sm font-semibold text-gray-900">
              {idea.title}
            </h3>

            <p className="mt-2 text-xs text-gray-500">{idea.category}</p>

            <button
              onClick={() => saveIdea(idea.id)}
              disabled={idea.status === "Saved"}
              className="mt-5 w-full rounded-lg border border-gray-200 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:text-gray-400"
            >
              {idea.status === "Saved" ? "Saved" : "Save idea"}
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-6">
        <div className="flex items-center gap-3">
          <Sparkles size={20} />
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              AI Idea Generator
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Generate fresh content ideas based on your brand and audience.
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs text-gray-400">
          AI idea generation will be connected to the backend.
        </p>
      </div>
    </div>
  );
}
