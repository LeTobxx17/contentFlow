
"use client";

import { useState } from "react";
import { Plus, Megaphone, CalendarDays } from "lucide-react";

interface Campaign {
  id: number;
  name: string;
  objective: string;
  status: string;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: 1,
      name: "December Brand Awareness",
      objective: "Increase brand visibility",
      status: "Active",
    },
    {
      id: 2,
      name: "Product Launch Campaign",
      objective: "Promote new products",
      status: "Planning",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");

  const createCampaign = () => {
    if (!name.trim() || !objective.trim()) return;

    setCampaigns([
      ...campaigns,
      {
        id: Date.now(),
        name,
        objective,
        status: "Planning",
      },
    ]);

    setName("");
    setObjective("");
    setShowForm(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Campaigns
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Organize your content around marketing goals.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm text-white hover:bg-gray-800"
        >
          <Plus size={17} />
          New campaign
        </button>
      </div>

      {showForm && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-5 text-sm font-semibold">Create campaign</h2>

          <div className="space-y-4">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Campaign name"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />

            <textarea
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="What is the objective of this campaign?"
              rows={3}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={createCampaign}
                className="rounded-lg bg-black px-4 py-2.5 text-sm text-white"
              >
                Create campaign
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="rounded-lg bg-gray-100 p-3">
                <Megaphone size={20} />
              </div>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                {campaign.status}
              </span>
            </div>

            <h3 className="text-base font-semibold text-gray-900">
              {campaign.name}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {campaign.objective}
            </p>

            <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
              <CalendarDays size={15} />
              Campaign workspace
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
