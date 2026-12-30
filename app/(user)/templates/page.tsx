
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  FileText,
  Sparkles,
  Pencil,
  Trash2,
  Eye,
  X,
  Copy,
  Check,
  Globe,
  Lock,
  Layers,
  Loader2,
  Filter,
  Power,
} from "lucide-react";

import {
  useGetTemplatesQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation,
  useUpdateTemplateStatusMutation,
} from "@/redux/api/templateApi";

import type {
  TemplateRequest,
  TemplateResponse,
} from "@/redux/api/templateApi";

const contentTypes = [
  "All",
  "SocialPost",
  "BlogArticle",
  "MarketingCopy",
  "EmailCopy",
  "WebsiteCopy",
  "ProductDescription",
];

const contentTypeLabels: Record<string, string> = {
  SocialPost: "Social Post",
  BlogArticle: "Blog Article",
  MarketingCopy: "Marketing Copy",
  EmailCopy: "Email Copy",
  WebsiteCopy: "Website Copy",
  ProductDescription: "Product Description",
};

const emptyForm: TemplateRequest = {
  name: "",
  description: "",
  contentType: "SocialPost",
  templatePrompt: "",
  isPublic: false,
};

function formatContentType(type: string) {
  return (
    contentTypeLabels[type] ||
    type.replace(/([A-Z])/g, " $1").trim()
  );
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (
      error as {
        data?: {
          message?: string;
          title?: string;
          errors?: Record<string, string[]>;
        };
      }
    ).data;

    if (data?.message) return data.message;
    if (data?.title) return data.title;

    if (data?.errors) {
      return Object.values(data.errors).flat().join(" ");
    }
  }

  return "Something went wrong. Please try again.";
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-gray-500 sm:text-sm">
          {label}
        </p>
        <span className="text-gray-400">{icon}</span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
        {value}
      </p>
    </div>
  );
}

export default function TemplatesPage() {
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  const [modal, setModal] = useState<
    "create" | "edit" | "preview" | null
  >(null);

  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateResponse | null>(null);

  const [form, setForm] = useState<TemplateRequest>(emptyForm);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const queryParams = useMemo(
    () =>
      selectedType === "All"
        ? undefined
        : { contentType: selectedType },
    [selectedType]
  );

  const {
    data: templates = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTemplatesQuery(queryParams);

  const [createTemplate, { isLoading: isCreating }] =
    useCreateTemplateMutation();

  const [updateTemplate, { isLoading: isUpdating }] =
    useUpdateTemplateMutation();

  const [deleteTemplate, { isLoading: isDeleting }] =
    useDeleteTemplateMutation();

  const [updateTemplateStatus, { isLoading: isChangingStatus }] =
    useUpdateTemplateStatusMutation();

  const isSaving = isCreating || isUpdating;

  const filteredTemplates = useMemo(() => {
    const value = search.trim().toLowerCase();

    return templates.filter((template) => {
      return (
        template.name.toLowerCase().includes(value) ||
        (template.description || "").toLowerCase().includes(value) ||
        template.contentType.toLowerCase().includes(value)
      );
    });
  }, [templates, search]);

  const personalTemplates = templates.filter(
    (template) =>
      !template.isSystemTemplate && template.userId !== null
  );

  const publicTemplates = templates.filter(
    (template) =>
      template.isPublic && !template.isSystemTemplate
  );

  const systemTemplates = templates.filter(
    (template) => template.isSystemTemplate
  );

  const canManage = (template: TemplateResponse) =>
    !template.isSystemTemplate && template.userId !== null;

  function clearFeedback() {
    setErrorMessage("");
    setSuccessMessage("");
  }

  function openCreateModal() {
    setForm({ ...emptyForm });
    setSelectedTemplate(null);
    clearFeedback();
    setModal("create");
  }

  function openEditModal(template: TemplateResponse) {
    if (!canManage(template)) return;

    setSelectedTemplate(template);

    setForm({
      name: template.name,
      description: template.description || "",
      contentType: template.contentType,
      templatePrompt: template.templatePrompt,
      isPublic: template.isPublic,
    });

    clearFeedback();
    setModal("edit");
  }

  function openPreview(template: TemplateResponse) {
    setSelectedTemplate(template);
    setCopied(false);
    setModal("preview");
  }

  function closeModal() {
    setModal(null);
    setSelectedTemplate(null);
    setCopied(false);
    setErrorMessage("");
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const request: TemplateRequest = {
      name: form.name.trim(),
      description: form.description.trim(),
      contentType: form.contentType,
      templatePrompt: form.templatePrompt.trim(),
      isPublic: form.isPublic,
    };

    if (!request.name || !request.contentType || !request.templatePrompt) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    try {
      if (modal === "edit" && selectedTemplate) {
        await updateTemplate({
          id: selectedTemplate.id,
          data: request,
        }).unwrap();

        setSuccessMessage("Template updated successfully.");
      } else {
        await createTemplate(request).unwrap();

        setSuccessMessage("Template created successfully.");
      }

      closeModal();
      setForm({ ...emptyForm });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  async function handleDelete(template: TemplateResponse) {
    if (!canManage(template) || isDeleting) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${template.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    clearFeedback();

    try {
      await deleteTemplate(template.id).unwrap();

      setSuccessMessage("Template deleted successfully.");

      if (selectedTemplate?.id === template.id) {
        closeModal();
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  async function handleStatusChange(template: TemplateResponse) {
    if (!canManage(template) || isChangingStatus) return;

    clearFeedback();

    try {
      await updateTemplateStatus({
        id: template.id,
        isActive: !template.isActive,
      }).unwrap();

      setSuccessMessage(
        template.isActive
          ? "Template deactivated successfully."
          : "Template activated successfully."
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  async function copyPrompt(prompt: string) {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setErrorMessage("Unable to copy the prompt.");
    }
  }

  function useTemplate(template: TemplateResponse) {
    const params = new URLSearchParams({
      title: template.name,
      prompt: template.templatePrompt,
      templateId: template.id,
      contentType:
        contentTypeLabels[template.contentType] || "Social Post",
    });

    window.location.href = `/create?${params.toString()}`;
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#f8f9fb] px-4 py-6 text-gray-900 sm:px-6 lg:px-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
            <Layers size={16} />
            Workspace
            <span>/</span>
            Templates
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Content Templates
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-gray-500">
            Save reusable AI instructions and create content faster
            with templates that fit your brand.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#252044] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#37305f]"
        >
          <Plus size={18} />
          Create Template
        </button>
      </div>

      {/* FEEDBACK */}
      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{errorMessage}</span>

          <button
            type="button"
            onClick={() => setErrorMessage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Available templates"
          value={templates.length}
          icon={<FileText size={19} />}
        />

        <StatCard
          label="My templates"
          value={personalTemplates.length}
          icon={<Lock size={19} />}
        />

        <StatCard
          label="Public templates"
          value={publicTemplates.length}
          icon={<Globe size={19} />}
        />

        <StatCard
          label="System templates"
          value={systemTemplates.length}
          icon={<Sparkles size={19} />}
        />
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#252044]"
          />
        </div>

        <div className="relative sm:w-60">
          <Filter
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#252044]"
          >
            {contentTypes.map((type) => (
              <option key={type} value={type}>
                {type === "All"
                  ? "All content types"
                  : formatContentType(type)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TEMPLATE COLLECTION */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">
              Explore templates
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredTemplates.length} template
              {filteredTemplates.length === 1 ? "" : "s"} found
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            {isFetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-gray-200 bg-white">
            <Loader2
              className="animate-spin text-[#252044]"
              size={28}
            />
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <p className="font-semibold text-gray-800">
              Unable to load templates
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#252044] px-4 py-2 text-sm text-white"
            >
              Try again
            </button>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
              <FileText size={25} />
            </div>

            <h3 className="mt-4 font-semibold">
              No templates found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
              Try another search or create your first reusable
              content template.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 rounded-xl bg-[#252044] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Create your first template
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredTemplates.map((template) => {
              const isOwner = canManage(template);

              return (
                <div
                  key={template.id}
                  className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-lg hover:shadow-gray-200/50"
                >
                  {/* CARD HEADER */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0eefb] text-[#51458b]">
                      <FileText size={21} />
                    </div>

                    <div className="flex flex-wrap justify-end gap-1.5">
                      {template.isSystemTemplate && (
                        <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                          SYSTEM
                        </span>
                      )}

                      {template.isPublic && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                          PUBLIC
                        </span>
                      )}

                      {isOwner && (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-600">
                          MY TEMPLATE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* CARD CONTENT */}
                  <h3 className="mt-4 line-clamp-1 font-bold text-gray-900">
                    {template.name}
                  </h3>

                  <p className="mt-2 min-h-10 line-clamp-2 text-sm leading-5 text-gray-500">
                    {template.description || "No description provided."}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                      {formatContentType(template.contentType)}
                    </span>

                    {isOwner && (
                      <span
                        className={`text-xs font-medium ${
                          template.isActive
                            ? "text-green-600"
                            : "text-gray-400"
                        }`}
                      >
                        {template.isActive ? "Active" : "Inactive"}
                      </span>
                    )}
                  </div>

                  {/* CARD ACTIONS */}
                  <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
                    <button
                      type="button"
                      onClick={() => useTemplate(template)}
                      className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-[#252044] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#37305f]"
                    >
                      <Sparkles size={15} />
                      Use template
                    </button>

                    <button
                      type="button"
                      onClick={() => openPreview(template)}
                      title="Preview template"
                      className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50"
                    >
                      <Eye size={16} />
                    </button>

                    {isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(template)}
                          title="Edit template"
                          className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(template)}
                          disabled={isDeleting}
                          title="Delete template"
                          className="rounded-lg border border-gray-200 p-2.5 text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>

                  {/* STATUS ACTION */}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(template)}
                      disabled={isChangingStatus}
                      className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-gray-500 hover:text-[#252044] disabled:opacity-50"
                    >
                      {isChangingStatus ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Power size={14} />
                      )}

                      {template.isActive
                        ? "Deactivate template"
                        : "Activate template"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CREATE / EDIT MODAL */}
      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-bold text-gray-900">
                  {modal === "edit"
                    ? "Edit template"
                    : "Create template"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Configure your reusable AI instructions.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-5 sm:p-6"
            >
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Template name
                </label>

                <input
                  required
                  maxLength={150}
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  placeholder="e.g. LinkedIn thought leadership"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#252044]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Description
                </label>

                <textarea
                  maxLength={2000}
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="What is this template used for?"
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#252044]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Content type
                </label>

                <select
                  required
                  value={form.contentType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      contentType: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#252044]"
                >
                  {contentTypes
                    .filter((type) => type !== "All")
                    .map((type) => (
                      <option key={type} value={type}>
                        {formatContentType(type)}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Template prompt
                </label>

                <textarea
                  required
                  maxLength={10000}
                  rows={7}
                  value={form.templatePrompt}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      templatePrompt: e.target.value,
                    })
                  }
                  placeholder="Write the instructions the AI should follow when using this template..."
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm leading-6 outline-none focus:border-[#252044]"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.templatePrompt.length}/10000
                </p>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isPublic: e.target.checked,
                    })
                  }
                  className="mt-1 h-4 w-4 accent-[#252044]"
                />

                <span>
                  <span className="block text-sm font-semibold">
                    Share this template publicly
                  </span>

                  <span className="mt-1 block text-xs text-gray-500">
                    Allow other ContentFlow users to discover and
                    use this template. You will still be the only
                    one who can edit it.
                  </span>
                </span>
              </label>

              {errorMessage && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#252044] px-5 py-3 text-sm font-semibold text-white hover:bg-[#37305f] disabled:opacity-60"
                >
                  {isSaving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {modal === "edit"
                    ? "Save changes"
                    : "Create template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {modal === "preview" && selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="min-w-0">
                <h2 className="truncate font-bold">
                  {selectedTemplate.name}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {formatContentType(selectedTemplate.contentType)} template
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Description
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  {selectedTemplate.description ||
                    "No description provided."}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Template prompt
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      copyPrompt(selectedTemplate.templatePrompt)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#51458b]"
                  >
                    {copied ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}

                    {copied ? "Copied" : "Copy prompt"}
                  </button>
                </div>

                <pre className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                  {selectedTemplate.templatePrompt}
                </pre>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => useTemplate(selectedTemplate)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#252044] px-5 py-3 text-sm font-semibold text-white hover:bg-[#37305f]"
                >
                  <Sparkles size={16} />
                  Use this template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    
  );
}
