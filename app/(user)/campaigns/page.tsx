
"use client";

import { FormEvent, useState } from "react";
import {
  Plus,
  Megaphone,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  Power,
  FolderOpen,
  AlertCircle,
} from "lucide-react";

import {
  useGetCampaignsQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  useUpdateCampaignStatusMutation,
  useDeleteCampaignMutation,
  type CampaignRequest,
  type CampaignResponse,
} from "@/redux/api/campaignApi";

// ==========================================
// HELPERS
// ==========================================

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "data" in error
  ) {
    const data = error.data;

    if (
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }

  return "Something went wrong. Please try again.";
}

function toDateInputValue(date: string | null) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ==========================================
// PAGE
// ==========================================

export default function CampaignsPage() {
  const {
    data: campaigns = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCampaignsQuery();

  const [createCampaign, { isLoading: isCreating }] =
    useCreateCampaignMutation();

  const [updateCampaign, { isLoading: isUpdating }] =
    useUpdateCampaignMutation();

  const [updateCampaignStatus, { isLoading: isUpdatingStatus }] =
    useUpdateCampaignStatusMutation();

  const [deleteCampaign, { isLoading: isDeleting }] =
    useDeleteCampaignMutation();

  const [showForm, setShowForm] = useState(false);
  const [editingCampaign, setEditingCampaign] =
    useState<CampaignResponse | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");

  const isSaving = isCreating || isUpdating;

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    setName("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setEditingCampaign(null);
    setShowForm(false);
    setFormError("");
  };

  // ==========================================
  // OPEN CREATE FORM
  // ==========================================

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const openEditForm = (campaign: CampaignResponse) => {
    setEditingCampaign(campaign);
    setName(campaign.name);
    setDescription(campaign.description ?? "");
    setStartDate(toDateInputValue(campaign.startDate));
    setEndDate(toDateInputValue(campaign.endDate));
    setFormError("");
    setActionError("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // CREATE / UPDATE CAMPAIGN
  // ==========================================

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");

    if (!name.trim()) {
      setFormError("Please enter a campaign name.");
      return;
    }

    if (startDate && endDate && endDate < startDate) {
      setFormError("End date cannot be earlier than start date.");
      return;
    }

    const request: CampaignRequest = {
      name: name.trim(),
      description: description.trim() || null,
      startDate: startDate
        ? new Date(`${startDate}T00:00:00`).toISOString()
        : null,
      endDate: endDate
        ? new Date(`${endDate}T00:00:00`).toISOString()
        : null,
    };

    try {
      if (editingCampaign) {
        await updateCampaign({
          id: editingCampaign.id,
          data: request,
        }).unwrap();
      } else {
        await createCampaign(request).unwrap();
      }

      resetForm();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE
  // ==========================================

  const handleStatusChange = async (campaign: CampaignResponse) => {
    setActionError("");

    try {
      await updateCampaignStatus({
        id: campaign.id,
        isActive: !campaign.isActive,
      }).unwrap();
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // ==========================================
  // DELETE CAMPAIGN
  // ==========================================

  const handleDelete = async (campaign: CampaignResponse) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${campaign.name}"?`
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await deleteCampaign(campaign.id).unwrap();

      if (editingCampaign?.id === campaign.id) {
        resetForm();
      }
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Campaigns
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Organize your content around marketing goals.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-semibold text-gray-950">
          Campaigns
        </h1>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 text-red-600" size={20} />

            <div className="flex-1">
              <h2 className="text-sm font-semibold text-red-800">
                Unable to load campaigns
              </h2>

              <p className="mt-1 text-sm text-red-700">
                {getErrorMessage(error)}
              </p>

              <button
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm text-white hover:bg-red-800"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE CONTENT
  // ==========================================

  const activeCampaigns = campaigns.filter(
    (campaign) => campaign.isActive
  ).length;

  const totalContent = campaigns.reduce(
    (total, campaign) => total + campaign.contentCount,
    0
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Campaigns
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Organize your content around marketing goals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isFetching && (
            <Loader2
              size={17}
              className="animate-spin text-gray-400"
            />
          )}

          <button
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm text-white transition hover:bg-gray-800"
          >
            <Plus size={17} />
            New campaign
          </button>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Total campaigns
            </p>
            <Megaphone size={19} className="text-gray-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-gray-950">
            {campaigns.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Active campaigns
            </p>
            <Power size={19} className="text-green-600" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-gray-950">
            {activeCampaigns}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Connected content
            </p>
            <FolderOpen size={19} className="text-gray-400" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-gray-950">
            {totalContent}
          </p>
        </div>
      </div>

      {/* ACTION ERROR */}

      {actionError && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{actionError}</p>

          <button
            onClick={() => setActionError("")}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* CREATE / EDIT FORM */}

      {showForm && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-950">
                {editingCampaign ? "Edit campaign" : "Create campaign"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Add the details for your marketing campaign.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Campaign name
              </label>

              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. December Brand Awareness"
                maxLength={150}
                required
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Campaign objective / description
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="What do you want this campaign to achieve?"
                rows={4}
                className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Start date
                </label>

                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  End date
                </label>

                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {formError}
              </div>
            )}

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={resetForm}
                disabled={isSaving}
                className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {editingCampaign
                  ? "Save changes"
                  : "Create campaign"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* CAMPAIGN LIST */}

      {campaigns.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100">
            <Megaphone size={24} className="text-gray-500" />
          </div>

          <h3 className="mt-5 text-base font-semibold text-gray-950">
            No campaigns yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Create your first campaign to organize content around a
            specific marketing objective.
          </p>

          <button
            onClick={openCreateForm}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-sm text-white hover:bg-gray-800"
          >
            <Plus size={17} />
            Create your first campaign
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-300"
            >
              {/* CARD HEADER */}

              <div className="mb-5 flex items-center justify-between">
                <div className="rounded-lg bg-gray-100 p-3">
                  <Megaphone size={20} className="text-gray-700" />
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    campaign.isActive
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {campaign.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {/* CAMPAIGN DETAILS */}

              <h3 className="text-base font-semibold text-gray-950">
                {campaign.name}
              </h3>

              <p className="mt-2 min-h-10 text-sm leading-6 text-gray-500">
                {campaign.description || "No campaign description provided."}
              </p>

              {/* DATE INFORMATION */}

              <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <CalendarDays size={15} />

                  <span>
                    {formatDate(campaign.startDate)}
                    {" — "}
                    {formatDate(campaign.endDate)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>
                    {campaign.contentCount}{" "}
                    {campaign.contentCount === 1 ? "content item" : "content items"}
                  </span>

                  <span>
                    Created {formatDate(campaign.createdAt)}
                  </span>
                </div>
              </div>

              {/* CARD ACTIONS */}

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                <button
                  onClick={() => openEditForm(campaign)}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  onClick={() => handleStatusChange(campaign)}
                  disabled={isUpdatingStatus || isDeleting}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  {isUpdatingStatus ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Power size={14} />
                  )}

                  {campaign.isActive ? "Deactivate" : "Activate"}
                </button>

                <button
                  onClick={() => handleDelete(campaign)}
                  disabled={isDeleting || isUpdatingStatus}
                  className="ml-auto inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}

                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}