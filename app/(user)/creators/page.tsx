
"use client";

import { useMemo, useState, FormEvent } from "react";
import {
  Plus,
  Search,
  Users,
  UserRound,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Globe,
  Loader2,
  UsersRound,
  RefreshCw,
} from "lucide-react";

import {
  FaInstagram,
  FaYoutube,
  FaLinkedin,
} from "react-icons/fa";

import {
  useGetCreatorsQuery,
  useCreateCreatorMutation,
  useUpdateCreatorMutation,
  useDeleteCreatorMutation,
  CreatorRequest,
  CreatorResponse,
} from "@/redux/api/creatorApi";

// ==========================================
// FORM TYPE
// ==========================================

interface CreatorFormData {
  displayName: string;
  platform: string;
  username: string;
  profileUrl: string;
  bio: string;
  niche: string;
  followerCount: string;
}

const initialForm: CreatorFormData = {
  displayName: "",
  platform: "",
  username: "",
  profileUrl: "",
  bio: "",
  niche: "",
  followerCount: "",
};

// ==========================================
// HELPERS
// ==========================================

function formatFollowers(count?: number | null) {
  if (count === null || count === undefined) {
    return "Not provided";
  }

  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(count);
}

function getPlatformIcon(platform: string) {
  const value = platform.toLowerCase();

  if (value.includes("instagram")) return FaInstagram;
  if (value.includes("youtube")) return FaYoutube;
  if (value.includes("linkedin")) return FaLinkedin;

  return Globe;
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error
  ) {
    const data = (error as { data?: unknown }).data;

    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }

  return "Something went wrong. Please try again.";
}

// ==========================================
// CREATOR DIRECTORY PAGE
// ==========================================

export default function CreatorsPage() {
  // DATA

  const {
    data: creators = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCreatorsQuery(undefined);

  // MUTATIONS

  const [createCreator, { isLoading: creating }] =
    useCreateCreatorMutation();

  const [updateCreator, { isLoading: updating }] =
    useUpdateCreatorMutation();

  const [deleteCreator, { isLoading: deleting }] =
    useDeleteCreatorMutation();

  // STATE

  const [search, setSearch] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCreator, setEditingCreator] =
    useState<CreatorResponse | null>(null);

  const [form, setForm] = useState<CreatorFormData>(initialForm);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const saving = creating || updating;

  // ==========================================
  // PLATFORM FILTERS
  // ==========================================

  const platforms = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(
          creators
            .map((creator) => creator.platform)
            .filter(Boolean)
        )
      ),
    ];
  }, [creators]);

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredCreators = useMemo(() => {
    return creators.filter((creator) => {
      const searchValue = search.toLowerCase();

      const matchesSearch = [
        creator.displayName,
        creator.username,
        creator.platform,
        creator.niche ?? "",
      ].some((value) =>
        value.toLowerCase().includes(searchValue)
      );

      const matchesPlatform =
        selectedPlatform === "All" ||
        creator.platform.toLowerCase() ===
          selectedPlatform.toLowerCase();

      return matchesSearch && matchesPlatform;
    });
  }, [creators, search, selectedPlatform]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalFollowers = creators.reduce(
    (total, creator) =>
      total + (creator.followerCount ?? 0),
    0
  );

  const totalPlatforms = new Set(
    creators.map((creator) => creator.platform)
  ).size;

  // ==========================================
  // OPEN CREATE MODAL
  // ==========================================

  function openCreateModal() {
    setEditingCreator(null);
    setForm(initialForm);
    setFormError("");
    setModalOpen(true);
  }

  // ==========================================
  // OPEN EDIT MODAL
  // ==========================================

  function openEditModal(creator: CreatorResponse) {
    setEditingCreator(creator);

    setForm({
      displayName: creator.displayName,
      platform: creator.platform,
      username: creator.username,
      profileUrl: creator.profileUrl,
      bio: creator.bio ?? "",
      niche: creator.niche ?? "",
      followerCount:
        creator.followerCount?.toString() ?? "",
    });

    setFormError("");
    setModalOpen(true);
  }

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingCreator(null);
    setForm(initialForm);
    setFormError("");
  }

  // ==========================================
  // HANDLE FORM INPUTS
  // ==========================================

  function handleInputChange(
    field: keyof CreatorFormData,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // ==========================================
  // SAVE CREATOR
  // ==========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const followerCount =
      form.followerCount.trim() === ""
        ? null
        : Number(form.followerCount);

    if (
      !form.displayName.trim() ||
      !form.platform.trim() ||
      !form.username.trim() ||
      !form.profileUrl.trim()
    ) {
      setFormError(
        "Please complete all required fields."
      );
      return;
    }

    if (
      followerCount !== null &&
      (!Number.isInteger(followerCount) ||
        followerCount < 0)
    ) {
      setFormError(
        "Follower count must be a valid non-negative whole number."
      );
      return;
    }

    const request: CreatorRequest = {
      displayName: form.displayName.trim(),
      platform: form.platform.trim(),
      username: form.username.trim(),
      profileUrl: form.profileUrl.trim(),
      bio: form.bio.trim() || null,
      niche: form.niche.trim() || null,
      followerCount,
    };

    try {
      if (editingCreator) {
        await updateCreator({
          id: editingCreator.id,
          data: request,
        }).unwrap();

        setSuccessMessage(
          "Creator updated successfully."
        );
      } else {
        await createCreator(request).unwrap();

        setSuccessMessage(
          "Creator added successfully."
        );
      }

      setModalOpen(false);
      setEditingCreator(null);
      setForm(initialForm);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  // ==========================================
  // DELETE CREATOR
  // ==========================================

  async function handleDelete(creator: CreatorResponse) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${creator.displayName}?`
    );

    if (!confirmed) return;

    setSuccessMessage("");
    setFormError("");

    try {
      await deleteCreator(creator.id).unwrap();

      setSuccessMessage(
        `${creator.displayName} was deleted successfully.`
      );
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">
            AI-powered creator research
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            Creator Intelligence
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-gray-500">
            Discover writing styles, analyse creator content,
            and build reusable writing guides for your brand.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          <Plus size={17} />
          Add creator
        </button>
      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {formError && !modalOpen && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span>{formError}</span>

          <button
            type="button"
            onClick={() => setFormError("")}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Saved creators
            </p>

            <Users size={19} className="text-gray-400" />
          </div>

          <p className="mt-5 text-3xl font-semibold text-gray-900">
            {isLoading ? "..." : creators.length.toLocaleString()}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Creators in your workspace
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Platforms
            </p>

            <Globe size={19} className="text-gray-400" />
          </div>

          <p className="mt-5 text-3xl font-semibold text-gray-900">
            {isLoading ? "..." : totalPlatforms}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Different creator platforms
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Combined followers
            </p>

            <UsersRound size={19} className="text-gray-400" />
          </div>

          <p className="mt-5 text-3xl font-semibold text-gray-900">
            {isLoading
              ? "..."
              : formatFollowers(totalFollowers)}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Based on available follower counts
          </p>
        </div>

      </div>

      {/* CREATOR DIRECTORY */}

      <div className="rounded-xl border border-gray-200 bg-white">

        {/* DIRECTORY HEADER */}

        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Creator directory
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage the creators you want to study.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row">

          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search creators, usernames or niches..."
              className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400"
            />
          </div>

          <select
            value={selectedPlatform}
            onChange={(event) =>
              setSelectedPlatform(event.target.value)
            }
            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-gray-400"
          >
            {platforms.map((platform) => (
              <option key={platform} value={platform}>
                {platform === "All"
                  ? "All platforms"
                  : platform}
              </option>
            ))}
          </select>

        </div>

        {/* LOADING */}

        {isLoading && (
          <div className="flex min-h-72 flex-col items-center justify-center">
            <Loader2
              size={28}
              className="animate-spin text-gray-400"
            />

            <p className="mt-4 text-sm text-gray-500">
              Loading your creators...
            </p>
          </div>
        )}

        {/* ERROR */}

        {!isLoading && isError && (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <p className="font-medium text-red-600">
              Unable to load creators
            </p>

            <p className="mt-2 text-sm text-gray-500">
              {getErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}

        {!isLoading &&
          !isError &&
          filteredCreators.length === 0 && (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">

              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                <UserRound
                  size={25}
                  className="text-gray-400"
                />
              </div>

              <h3 className="mt-5 font-semibold text-gray-900">
                {creators.length === 0
                  ? "No creators added yet"
                  : "No creators found"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                {creators.length === 0
                  ? "Add creators whose writing techniques you want to analyse and use as inspiration."
                  : "Try another search term or change your platform filter."}
              </p>

              {creators.length === 0 && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                >
                  <Plus size={16} />
                  Add your first creator
                </button>
              )}

            </div>
          )}

        {/* CREATOR LIST */}

        {!isLoading &&
          !isError &&
          filteredCreators.length > 0 && (
            <div className="divide-y divide-gray-100">

              {filteredCreators.map((creator) => {
                const PlatformIcon = getPlatformIcon(
                  creator.platform
                );

                return (
                  <div
                    key={creator.id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-gray-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >

                    {/* CREATOR INFORMATION */}

                    <div className="flex min-w-0 items-start gap-4">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100">
                        <PlatformIcon
                          size={22}
                          className="text-gray-600"
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-gray-900">
                          {creator.displayName}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          @{creator.username}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                          <span className="rounded-full bg-gray-100 px-2.5 py-1">
                            {creator.platform}
                          </span>

                          {creator.niche && (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1">
                              {creator.niche}
                            </span>
                          )}

                          <span>
                            {formatFollowers(
                              creator.followerCount
                            )} followers
                          </span>
                        </div>

                        {creator.bio && (
                          <p className="mt-2 line-clamp-2 max-w-xl text-sm text-gray-500">
                            {creator.bio}
                          </p>
                        )}
                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="flex shrink-0 items-center gap-2 sm:justify-end">

                      {creator.profileUrl && (
                        <a
                          href={creator.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open creator profile"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-white hover:text-black"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditModal(creator)}
                        title="Edit creator"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-white hover:text-black"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(creator)}
                        disabled={deleting}
                        title="Delete creator"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

        {/* DIRECTORY FOOTER */}

        {!isLoading && !isError && creators.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4">
            <p className="text-xs text-gray-400">
              Showing {filteredCreators.length} of{" "}
              {creators.length} creators
            </p>
          </div>
        )}

      </div>

      {/* CREATE / EDIT MODAL */}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingCreator
                    ? "Edit creator"
                    : "Add a creator"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the creator's profile information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-black disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">

                {/* DISPLAY NAME */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Creator name *
                  </label>

                  <input
                    type="text"
                    required
                    value={form.displayName}
                    onChange={(event) =>
                      handleInputChange(
                        "displayName",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Alex Johnson"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                  />
                </div>

                {/* PLATFORM */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Platform *
                  </label>

                  <select
                    required
                    value={form.platform}
                    onChange={(event) =>
                      handleInputChange(
                        "platform",
                        event.target.value
                      )
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400"
                  >
                    <option value="">
                      Select platform
                    </option>

                    <option value="Instagram">
                      Instagram
                    </option>

                    <option value="YouTube">
                      YouTube
                    </option>

                    <option value="LinkedIn">
                      LinkedIn
                    </option>

                    <option value="TikTok">
                      TikTok
                    </option>

                    <option value="X">
                      X (Twitter)
                    </option>

                    <option value="Facebook">
                      Facebook
                    </option>

                    <option value="Blog">
                      Blog / Website
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>
                </div>

                {/* USERNAME */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Username *
                  </label>

                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(event) =>
                      handleInputChange(
                        "username",
                        event.target.value
                      )
                    }
                    placeholder="creator_username"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                  />
                </div>

                {/* PROFILE URL */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Profile URL *
                  </label>

                  <input
                    type="url"
                    required
                    value={form.profileUrl}
                    onChange={(event) =>
                      handleInputChange(
                        "profileUrl",
                        event.target.value
                      )
                    }
                    placeholder="https://..."
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                  />
                </div>

                {/* NICHE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Niche
                  </label>

                  <input
                    type="text"
                    value={form.niche}
                    onChange={(event) =>
                      handleInputChange(
                        "niche",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Technology"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                  />
                </div>

                {/* FOLLOWERS */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Follower count
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.followerCount}
                    onChange={(event) =>
                      handleInputChange(
                        "followerCount",
                        event.target.value
                      )
                    }
                    placeholder="e.g. 25000"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                  />
                </div>

              </div>

              {/* BIO */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Bio / Description
                </label>

                <textarea
                  rows={4}
                  value={form.bio}
                  onChange={(event) =>
                    handleInputChange(
                      "bio",
                      event.target.value
                    )
                  }
                  placeholder="Briefly describe this creator..."
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />
              </div>

              {/* MODAL ACTIONS */}

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingCreator
                      ? "Save changes"
                      : "Add creator"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
