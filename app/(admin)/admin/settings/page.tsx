
"use client";

import { useState } from "react";
import { Save, Settings, Shield, Bell, Brain } from "lucide-react";

export default function AdminSettingsPage() {
  const [platformName, setPlatformName] = useState("ContentFlow");
  const [supportEmail, setSupportEmail] = useState("support@contentflow.com");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);

  const handleSave = () => {
    alert("System settings will be saved through the backend.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">
          System Settings
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Configure and manage your ContentFlow platform.
        </p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <Settings size={20} />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              General settings
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Basic platform information.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Platform name
            </label>
            <input
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Support email
            </label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <Shield size={20} />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Platform access
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Control platform availability and registration.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <label className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Allow new registrations
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Allow new users to create accounts.
              </p>
            </div>
            <input
              type="checkbox"
              checked={allowRegistration}
              onChange={(e) => setAllowRegistration(e.target.checked)}
              className="h-4 w-4 accent-black"
            />
          </label>

          <div className="border-t border-gray-100 pt-5">
            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Maintenance mode
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Restrict normal platform access during maintenance.
                </p>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <Bell size={20} />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Notifications
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Manage platform notification preferences.
            </p>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-900">
              Admin email notifications
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Receive important platform activity notifications.
            </p>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="h-4 w-4 accent-black"
          />
        </label>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <Brain size={20} />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              AI configuration
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              AI provider, API credentials, model selection and usage limits
              are handled by the backend.
            </p>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Save size={16} />
          Save settings
        </button>
      </div>
    </div>
  );
}
