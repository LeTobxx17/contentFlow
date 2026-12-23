
"use client";

import { useState } from "react";
import { Save, User, Bell, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [contentUpdates, setContentUpdates] = useState(true);

  const handleSave = () => {
    alert("Settings will be saved through the backend.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">Settings</h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage your account and preferences.
        </p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <User size={20} />
          <h2 className="text-sm font-semibold text-gray-900">
            Account information
          </h2>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Full name
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email address
            </label>
            <input
              value={user?.email ?? ""}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <Bell size={20} />
          <h2 className="text-sm font-semibold text-gray-900">
            Notifications
          </h2>
        </div>

        <div className="space-y-5">
          <label className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Email notifications
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Receive important account updates.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="h-4 w-4 accent-black"
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Content updates
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Receive updates about your generated content.
              </p>
            </div>
            <input
              type="checkbox"
              checked={contentUpdates}
              onChange={(e) => setContentUpdates(e.target.checked)}
              className="h-4 w-4 accent-black"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-3">
          <Lock size={20} />
          <h2 className="text-sm font-semibold text-gray-900">
            Security
          </h2>
        </div>

        <p className="text-sm text-gray-500">
          Your account authentication and password are managed by Supabase.
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Password reset is available from the login page.
        </p>
      </section>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm text-white hover:bg-gray-800"
        >
          <Save size={16} />
          Save settings
        </button>
      </div>
    </div>
  );
}
