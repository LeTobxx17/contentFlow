
"use client";

import { useState } from "react";
import { Sparkles, FileText, Mail, Megaphone, Share2 } from "lucide-react";

const contentTypes = [
  { name: "Social Post", description: "Create posts for social media", icon: Share2 },
  { name: "Blog Article", description: "Write informative articles", icon: FileText },
  { name: "Email Copy", description: "Create engaging emails", icon: Mail },
  { name: "Marketing Copy", description: "Write persuasive copy", icon: Megaphone },
];

export default function CreateContentPage() {
  const [contentType, setContentType] = useState("Social Post");
  const [platform, setPlatform] = useState("LinkedIn");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("Professional");
  const [instructions, setInstructions] = useState("");

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-950">
          Create content
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Turn your ideas into quality content with AI.
        </p>
      </div>

      <section>
        <h2 className="mb-4 text-sm font-semibold text-gray-900">
          Choose content type
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {contentTypes.map((type) => {
            const Icon = type.icon;
            const selected = contentType === type.name;

            return (
              <button
                key={type.name}
                type="button"
                onClick={() => setContentType(type.name)}
                className={`rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-black bg-gray-50"
                    : "border-gray-200 bg-white hover:border-gray-400"
                }`}
              >
                <Icon size={20} className="mb-4 text-gray-800" />
                <h3 className="text-sm font-semibold text-gray-900">
                  {type.name}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {type.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="space-y-6">
          {contentType === "Social Post" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-800">
                Social media platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
              >
                <option>LinkedIn</option>
                <option>Instagram</option>
                <option>Facebook</option>
                <option>X (Twitter)</option>
                <option>TikTok</option>
              </select>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-800">
              What do you want to write about?
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={5}
              placeholder="Describe your topic, idea, product or campaign..."
              className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-800">
              Writing tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            >
              <option>Professional</option>
              <option>Conversational</option>
              <option>Persuasive</option>
              <option>Friendly</option>
              <option>Educational</option>
              <option>Authoritative</option>
              <option>Storytelling</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-800">
              Additional instructions
              <span className="ml-2 font-normal text-gray-400">Optional</span>
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              placeholder="Add keywords, preferred structure, audience or other requirements..."
              className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="button"
              disabled={!topic.trim()}
              onClick={() => {
                alert("AI generation will be connected in the next step.");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <Sparkles size={16} />
              Generate content
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
