
"use client";

import { useState } from "react";
import { Save, Building2 } from "lucide-react";

export default function BrandPage() {
  const [brandName, setBrandName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [audience, setAudience] = useState("");
  const [description, setDescription] = useState("");
  const [voice, setVoice] = useState("Professional");

  const handleSave = () => {
    alert("Brand profile will be saved through the backend.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">
          Brand Profile
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Define your brand identity to help AI create relevant content.
        </p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <Building2 size={20} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Brand information
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Tell us about your business.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Brand or business name
            </label>
            <input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Your brand name"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Website
            </label>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Industry
            </label>
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Technology, Fashion, Education"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Target audience
            </label>
            <textarea
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              rows={3}
              placeholder="Describe your ideal customers..."
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Brand description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="What does your brand do? What makes it different?"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Default brand voice
            </label>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Authoritative</option>
              <option>Conversational</option>
              <option>Creative</option>
              <option>Persuasive</option>
            </select>
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm text-white hover:bg-gray-800"
            >
              <Save size={16} />
              Save brand profile
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
