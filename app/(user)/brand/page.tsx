
"use client";

import { useEffect, useState, FormEvent } from "react";

import {
  Save,
  Building2,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  useGetBrandQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useGetBrandVoiceQuery,
  useSaveBrandVoiceMutation,
} from "@/redux/api/brandApi";

export default function BrandPage() {
  // ==========================================
  // FETCH BRAND PROFILE
  // ==========================================

  const {
    data: brandData,
    isLoading: brandLoading,
    isError: brandIsError,
    error: brandError,
    refetch: refetchBrand,
  } = useGetBrandQuery();

  // ==========================================
  // FETCH BRAND VOICE
  // ==========================================

  const {
    data: voiceData,
    isLoading: voiceLoading,
    isError: voiceIsError,
    error: voiceError,
  } = useGetBrandVoiceQuery();

  // ==========================================
  // BRAND MUTATIONS
  // ==========================================

  const [createBrand, { isLoading: creatingBrand }] =
    useCreateBrandMutation();

  const [updateBrand, { isLoading: updatingBrand }] =
    useUpdateBrandMutation();

  const [saveBrandVoice, { isLoading: savingVoice }] =
    useSaveBrandVoiceMutation();

  // ==========================================
  // FORM STATE
  // ==========================================

  const [brandName, setBrandName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [audience, setAudience] = useState("");
  const [description, setDescription] = useState("");
  const [voice, setVoice] = useState("Professional");

  // ==========================================
  // FEEDBACK STATE
  // ==========================================

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isSaving =
    creatingBrand || updatingBrand || savingVoice;

  // ==========================================
  // CHECK BRAND STATUS
  // ==========================================

  const isBrandNotFound =
    brandError !== undefined &&
    "status" in brandError &&
    brandError.status === 404;

  const isVoiceNotFound =
    voiceError !== undefined &&
    "status" in voiceError &&
    voiceError.status === 404;

  const brandExists = Boolean(brandData);

  // ==========================================
  // POPULATE BRAND FORM
  // ==========================================

  useEffect(() => {
    if (!brandData) return;

    setBrandName(brandData.brandName);
    setWebsite(brandData.websiteUrl ?? "");
    setIndustry(brandData.industry ?? "");
    setAudience(brandData.targetAudience ?? "");
    setDescription(brandData.description ?? "");
  }, [brandData]);

  // ==========================================
  // POPULATE BRAND VOICE
  // ==========================================

  useEffect(() => {
    if (!voiceData) return;

    setVoice(voiceData.tone);
  }, [voiceData]);

  // ==========================================
  // ERROR MESSAGE HELPER
  // ==========================================

  const getErrorMessage = (error: unknown): string => {
    if (
      typeof error === "object" &&
      error !== null &&
      "data" in error
    ) {
      const data = error.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data
      ) {
        return String(data.message);
      }
    }

    return "Something went wrong. Please try again.";
  };

  // ==========================================
  // SAVE BRAND PROFILE
  // ==========================================

  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!brandName.trim()) {
      setErrorMessage("Brand name is required.");
      return;
    }

    const brandPayload = {
      brandName: brandName.trim(),
      websiteUrl: website.trim() || null,
      industry: industry.trim() || null,
      targetAudience: audience.trim() || null,
      description: description.trim() || null,
      primaryGoal: null,
    };

    try {
      // CREATE OR UPDATE BRAND

      if (brandExists) {
        await updateBrand(brandPayload).unwrap();
      } else {
        await createBrand(brandPayload).unwrap();
      }

      // REFRESH BRAND INFORMATION

      await refetchBrand();

      // SAVE BRAND VOICE SEPARATELY

      await saveBrandVoice({
        tone: voice,
      }).unwrap();

      setSuccessMessage(
        "Your brand profile and brand voice have been saved successfully."
      );

    } catch (error) {
      setErrorMessage(getErrorMessage(error));

      // Refresh in case the brand was created
      // successfully but a later operation failed.
      await refetchBrand();
    }
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (brandLoading || voiceLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <LoaderCircle
          size={28}
          className="animate-spin text-gray-500"
        />
      </div>
    );
  }

  // ==========================================
  // API ERROR STATE
  // ==========================================

  if (
    brandIsError &&
    !isBrandNotFound
  ) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle size={18} />

          <p className="text-sm">
            Unable to load your brand profile.
            Please check your connection and try again.
          </p>
        </div>
      </div>
    );
  }

  if (
    voiceIsError &&
    !isVoiceNotFound
  ) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle size={18} />

          <p className="text-sm">
            Unable to load your brand voice.
            Please refresh the page.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="mx-auto max-w-4xl space-y-8">

      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Brand Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Define your brand identity to help AI create relevant content.
          </p>
        </div>

        {/* BRAND CREATION STATUS */}

        {brandExists ? (
          <span className="flex w-fit items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
            <CheckCircle2 size={15} />
            Brand Created
          </span>
        ) : (
          <span className="flex w-fit items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600">
            <AlertCircle size={15} />
            Not Created
          </span>
        )}

      </div>

      {/* BRAND INFORMATION */}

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

        <form onSubmit={handleSave}>

          <div className="space-y-5">

            {/* BRAND NAME */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Brand or business name
              </label>

              <input
                required
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Your brand name"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            {/* WEBSITE */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Website
              </label>

              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            {/* INDUSTRY */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Industry
              </label>

              <input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Technology, Fashion, Education"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            {/* TARGET AUDIENCE */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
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

            {/* DESCRIPTION */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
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

            {/* BRAND VOICE */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Default brand voice
              </label>

              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
              >
                <option value="Professional">Professional</option>
                <option value="Friendly">Friendly</option>
                <option value="Authoritative">Authoritative</option>
                <option value="Conversational">Conversational</option>
                <option value="Creative">Creative</option>
                <option value="Persuasive">Persuasive</option>
              </select>
            </div>

            {/* SUCCESS MESSAGE */}

            {successMessage && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 size={18} />
                {successMessage}
              </div>
            )}

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} />
                {errorMessage}
              </div>
            )}

            {/* SAVE BUTTON */}

            <div className="flex justify-end border-t border-gray-100 pt-5">

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {isSaving ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={16} />
                )}

                {isSaving
                  ? "Saving..."
                  : brandExists
                    ? "Update brand profile"
                    : "Create brand profile"}

              </button>

            </div>

          </div>

        </form>

      </section>

    </div>
  );
}
