
"use client";

import { useState } from "react";
import {
  Settings,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";
import {
  useGetAdminSettingsQuery,
  useCreateAdminSettingMutation,
  useUpdateAdminSettingMutation,
  useDeleteAdminSettingMutation,
  type SystemSetting,
  type SystemSettingRequest,
} from "@/redux/api/adminSettingsApi";

const emptyForm: SystemSettingRequest = {
  key: "",
  value: "",
  description: "",
};

export default function AdminSettingsPage() {
  const {
    data: settings = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetAdminSettingsQuery();

  const [createSetting, { isLoading: isCreating }] =
    useCreateAdminSettingMutation();

  const [updateSetting, { isLoading: isUpdating }] =
    useUpdateAdminSettingMutation();

  const [deleteSetting, { isLoading: isDeleting }] =
    useDeleteAdminSettingMutation();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSetting, setEditingSetting] =
    useState<SystemSetting | null>(null);

  const [form, setForm] = useState<SystemSettingRequest>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const filteredSettings = settings.filter((setting) => {
    const searchValue = search.toLowerCase();

    return (
      setting.key.toLowerCase().includes(searchValue) ||
      setting.value.toLowerCase().includes(searchValue) ||
      (setting.description ?? "").toLowerCase().includes(searchValue)
    );
  });

  const openCreateForm = () => {
    setEditingSetting(null);
    setForm(emptyForm);
    setErrorMessage("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const openEditForm = (setting: SystemSetting) => {
    setEditingSetting(setting);

    setForm({
      key: setting.key,
      value: setting.value,
      description: setting.description ?? "",
    });

    setErrorMessage("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSetting(null);
    setForm(emptyForm);
    setErrorMessage("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const payload: SystemSettingRequest = {
      key: form.key.trim(),
      value: form.value.trim(),
      description: form.description?.trim() || null,
    };

    if (!payload.key || !payload.value) {
      setErrorMessage("Key and value are required.");
      return;
    }

    try {
      if (editingSetting) {
        await updateSetting({
          id: editingSetting.id,
          data: payload,
        }).unwrap();

        setSuccessMessage("Setting updated successfully.");
      } else {
        await createSetting(payload).unwrap();

        setSuccessMessage("Setting created successfully.");
      }

      closeForm();
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "data" in error &&
        typeof error.data === "string"
          ? error.data
          : "Unable to save setting. Please try again.";

      setErrorMessage(message);
    }
  };

  const handleDelete = async (setting: SystemSetting) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${setting.key}"?`
    );

    if (!confirmed) return;

    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteSetting(setting.id).unwrap();
      setSuccessMessage("Setting deleted successfully.");
    } catch {
      setErrorMessage("Unable to delete setting. Please try again.");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const isSaving = isCreating || isUpdating;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings size={22} className="text-gray-700" />
            <h1 className="text-2xl font-semibold text-gray-950">
              System Settings
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Manage platform configuration and system values.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            <Plus size={16} />
            Add setting
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {errorMessage && !showForm && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total settings</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {isLoading ? "..." : settings.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Last updated</p>
          <h2 className="mt-2 text-sm font-semibold text-gray-900">
            {settings.length
              ? formatDate(
                  settings.reduce((latest, current) =>
                    new Date(current.updatedAt) >
                    new Date(latest.updatedAt)
                      ? current
                      : latest
                  ).updatedAt
                )
              : "No settings yet"}
          </h2>
        </div>
      </div>

      {/* Settings table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search settings..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-black"
            />
          </div>
        </div>

        {isLoading && (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading system settings...
          </div>
        )}

        {isError && (
          <div className="p-12 text-center">
            <p className="text-sm text-red-600">
              Unable to load system settings.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 text-sm font-medium underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Setting</th>
                  <th className="px-5 py-4 font-medium">Value</th>
                  <th className="px-5 py-4 font-medium">Last updated</th>
                  <th className="px-5 py-4 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredSettings.map((setting) => (
                  <tr key={setting.id}>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900">
                        {setting.key}
                      </p>

                      <p className="mt-1 max-w-xs text-xs text-gray-500">
                        {setting.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="max-w-sm break-all text-sm text-gray-600">
                        {setting.value}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatDate(setting.updatedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(setting)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                          aria-label={`Edit ${setting.key}`}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(setting)}
                          disabled={isDeleting}
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          aria-label={`Delete ${setting.key}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredSettings.length === 0 && (
              <div className="p-12 text-center">
                <Settings size={28} className="mx-auto text-gray-300" />
                <p className="mt-3 text-sm text-gray-700">
                  No settings found.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-950">
                  {editingSetting ? "Edit setting" : "Create setting"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Configure a platform setting.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {errorMessage && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {errorMessage}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Setting key
                </label>

                <input
                  value={form.key}
                  onChange={(e) =>
                    setForm({ ...form, key: e.target.value })
                  }
                  placeholder="e.g. PlatformName"
                  required
                  disabled={!!editingSetting}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-black disabled:bg-gray-50"
                />

                {editingSetting && (
                  <p className="mt-1 text-xs text-gray-400">
                    The setting key cannot be changed here.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Value
                </label>

                <textarea
                  value={form.value}
                  onChange={(e) =>
                    setForm({ ...form, value: e.target.value })
                  }
                  placeholder="Enter setting value..."
                  required
                  rows={3}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={form.description ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe what this setting controls..."
                  rows={2}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-black"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : editingSetting
                      ? "Save changes"
                      : "Create setting"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
