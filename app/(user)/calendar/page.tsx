
"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
  Plus,
  Loader2,
  CalendarCheck,
  Trash2,
  Pencil,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";

import {
  FaLinkedin,
  FaInstagram,
  FaFacebook,
  FaTiktok,
  FaYoutube,
  FaPinterest,
  FaThreads,
  FaEnvelope,
  FaGlobe,
} from "react-icons/fa6";

import { FaXTwitter } from "react-icons/fa6";

import {
  useGetScheduledPostsQuery,
  useSchedulePostMutation,
  useUpdateScheduledPostMutation,
  useCancelScheduledPostMutation,
} from "@/redux/api/scheduledPostApi";

import type { ScheduledPostResponse } from "@/redux/api/scheduledPostApi";

import {
  useGetContentsQuery,
  ContentStatus,
} from "@/redux/api/contentApi";

// ============================================
// HELPERS
// ============================================

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getLocalDateTime = (dateString: string) => {
  const date = new Date(dateString);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const formatTime = (dateString: string) =>
  new Date(dateString).toLocaleTimeString("en", {
    hour: "numeric",
    minute: "2-digit",
  });

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// ============================================
// SOCIAL PLATFORM ICON
// ============================================

interface PlatformIconProps {
  platform: string;
  size?: number;
}

const PlatformIcon = ({
  platform,
  size = 18,
}: PlatformIconProps) => {
  const value = platform.toLowerCase();

  if (value.includes("linkedin")) {
    return <FaLinkedin size={size} color="#0A66C2" />;
  }

  if (value.includes("instagram")) {
    return <FaInstagram size={size} color="#E4405F" />;
  }

  if (value.includes("facebook")) {
    return <FaFacebook size={size} color="#1877F2" />;
  }

  if (value.includes("tiktok")) {
    return <FaTiktok size={size} color="#000000" />;
  }

  if (value === "x" || value.includes("twitter")) {
    return <FaXTwitter size={size} color="#000000" />;
  }

  if (value.includes("youtube")) {
    return <FaYoutube size={size} color="#FF0000" />;
  }

  if (value.includes("pinterest")) {
    return <FaPinterest size={size} color="#E60023" />;
  }

  if (value.includes("threads")) {
    return <FaThreads size={size} color="#000000" />;
  }

  if (value.includes("email")) {
    return <FaEnvelope size={size} color="#6B7280" />;
  }

  return <FaGlobe size={size} color="#6B7280" />;
};

// ============================================
// STATUS HELPERS
// ============================================

const getStatusStyle = (status: string) => {
  const value = status.toLowerCase();

  if (value.includes("published")) {
    return "bg-green-50 text-green-700";
  }

  if (value.includes("failed")) {
    return "bg-red-50 text-red-600";
  }

  if (value.includes("cancel")) {
    return "bg-gray-100 text-gray-600";
  }

  return "bg-[#F1F5DF] text-[#687D23]";
};

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error
  ) {
    const data = (error as { data?: { message?: string } }).data;

    if (data?.message) return data.message;
  }

  return "Something went wrong. Please try again.";
};

// ============================================
// COMPONENT
// ============================================

export default function CalendarPage() {
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  const [selectedPost, setSelectedPost] =
    useState<ScheduledPostResponse | null>(null);

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);

  const [selectedContentId, setSelectedContentId] = useState("");
  const [platform, setPlatform] = useState("LinkedIn");
  const [scheduledAt, setScheduledAt] = useState("");

  const [actionError, setActionError] = useState("");

  const [schedulePost, { isLoading: isScheduling }] =
    useSchedulePostMutation();

  const [updateScheduledPost, { isLoading: isUpdating }] =
    useUpdateScheduledPostMutation();

  const [cancelScheduledPost, { isLoading: isCancelling }] =
    useCancelScheduledPostMutation();

  const {
    data: scheduledPosts = [],
    isLoading,
    isError,
    refetch,
  } = useGetScheduledPostsQuery();

  const {
    data: draftsData,
    isLoading: isLoadingDrafts,
  } = useGetContentsQuery({
    page: 1,
    pageSize: 100,
    status: ContentStatus.Draft,
  });

  const drafts = draftsData?.items ?? [];

  // ============================================
  // CALENDAR DATA
  // ============================================

  const monthName = new Date(year, month).toLocaleString("en", {
    month: "long",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const monthPosts = useMemo(() => {
    return scheduledPosts
      .filter((post) => {
        const date = new Date(post.scheduledAt);

        return (
          date.getMonth() === month &&
          date.getFullYear() === year
        );
      })
      .sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() -
          new Date(b.scheduledAt).getTime()
      );
  }, [scheduledPosts, month, year]);

  const getPostsForDay = (day: number) => {
    const dateKey = getDateKey(new Date(year, month, day));

    return monthPosts.filter(
      (post) => getDateKey(new Date(post.scheduledAt)) === dateKey
    );
  };

  const previousMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((previous) => previous - 1);
    } else {
      setMonth((previous) => previous - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((previous) => previous + 1);
    } else {
      setMonth((previous) => previous + 1);
    }
  };

  // ============================================
  // SCHEDULE A DRAFT
  // ============================================

  const openScheduleModal = () => {
    setActionError("");
    setSelectedContentId("");
    setPlatform("LinkedIn");
    setScheduledAt("");
    setShowScheduleModal(true);
  };

  const handleSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError("");

    if (!selectedContentId || !scheduledAt) {
      setActionError("Select a draft and scheduling date.");
      return;
    }

    try {
      await schedulePost({
        contentId: selectedContentId,
        platform,
        scheduledAt: new Date(scheduledAt).toISOString(),
      }).unwrap();

      setShowScheduleModal(false);
      setSelectedContentId("");
      setScheduledAt("");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // ============================================
  // RESCHEDULE
  // ============================================

  const openReschedule = () => {
    if (!selectedPost) return;

    setScheduledAt(getLocalDateTime(selectedPost.scheduledAt));
    setPlatform(selectedPost.platform);
    setActionError("");
    setShowReschedule(true);
  };

  const handleReschedule = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedPost || !scheduledAt) return;

    setActionError("");

    try {
      const updated = await updateScheduledPost({
        id: selectedPost.id,
        data: {
          contentId: selectedPost.contentId,
          platform,
          scheduledAt: new Date(scheduledAt).toISOString(),
        },
      }).unwrap();

      setSelectedPost(updated);
      setShowReschedule(false);
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // ============================================
  // CANCEL SCHEDULE
  // ============================================

  const handleCancel = async () => {
    if (!selectedPost) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this scheduled post?"
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await cancelScheduledPost(selectedPost.id).unwrap();
      setSelectedPost(null);
      setShowReschedule(false);
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  // ============================================
  // POST DETAIL PANEL
  // ============================================

  const openPost = (post: ScheduledPostResponse) => {
    setSelectedPost(post);
    setShowReschedule(false);
    setActionError("");
  };

  const closeDetails = () => {
    setSelectedPost(null);
    setShowReschedule(false);
    setActionError("");
  };

  const isPostEditable = (status: string) => {
    const value = status.toLowerCase();

    return (
      !value.includes("published") &&
      !value.includes("cancel") &&
      !value.includes("failed")
    );
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">

      <style jsx global>{`
        @keyframes calendarPop {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes calendarBackdrop {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .calendar-pop {
          animation: calendarPop 220ms ease-out;
        }

        .calendar-backdrop {
          animation: calendarBackdrop 180ms ease-out;
        }
      `}</style>

      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5DF]">
              <CalendarDays size={20} className="text-[#687D23]" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-gray-950">
                Content Calendar
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Plan and organize your publishing schedule.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={openScheduleModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D8F36A] px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-[#c8e45b] sm:w-auto"
        >
          <Plus size={18} />
          Schedule content
        </button>
      </div>

      {/* QUICK STATS */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-500">
            Scheduled this month
          </p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {monthPosts.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-500">
            Published this month
          </p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {
              monthPosts.filter((post) =>
                post.status.toLowerCase().includes("published")
              ).length
            }
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-gray-200 bg-white p-4 sm:col-span-1">
          <p className="text-xs font-medium text-gray-500">
            Available drafts
          </p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {draftsData?.totalCount ?? drafts.length}
          </p>
        </div>
      </div>

      {/* CALENDAR */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

        <div className="flex items-center justify-between border-b border-gray-100 p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-950">
              {monthName} {year}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {monthPosts.length} scheduled posts
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={previousMonth}
              aria-label="Previous month"
              className="rounded-lg border border-gray-200 p-2 transition hover:bg-gray-50"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={nextMonth}
              aria-label="Next month"
              className="rounded-lg border border-gray-200 p-2 transition hover:bg-gray-50"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {isLoading && (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-gray-400" size={28} />
          </div>
        )}

        {isError && !isLoading && (
          <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <AlertCircle className="text-red-500" size={28} />
            <p className="text-sm text-gray-600">
              Could not load your scheduled posts.
            </p>
            <button
              onClick={() => refetch()}
              className="text-sm font-semibold text-gray-900 underline"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <>
            {/* DESKTOP CALENDAR */}

            <div className="hidden p-4 sm:block sm:p-5">
              <div className="grid grid-cols-7 gap-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="py-3 text-center text-xs font-semibold text-gray-500"
                    >
                      {day}
                    </div>
                  )
                )}

                {Array.from({ length: firstDay }).map((_, index) => (
                  <div
                    key={`empty-${index}`}
                    className="min-h-28 rounded-xl bg-gray-50/50"
                  />
                ))}

                {Array.from(
                  { length: daysInMonth },
                  (_, index) => index + 1
                ).map((day) => {
                  const dayPosts = getPostsForDay(day);

                  const isToday =
                    day === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear();

                  return (
                    <div
                      key={day}
                      className={`min-h-28 rounded-xl border p-2 transition ${
                        isToday
                          ? "border-[#C9E66B] bg-[#FAFCEB]"
                          : "border-gray-100 hover:bg-gray-50"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                            isToday
                              ? "bg-[#D8F36A] text-gray-950"
                              : "text-gray-700"
                          }`}
                        >
                          {day}
                        </span>

                        {dayPosts.length > 0 && (
                          <span className="text-[10px] text-gray-400">
                            {dayPosts.length} posts
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        {dayPosts.slice(0, 2).map((post) => (
                          <button
                            key={post.id}
                            onClick={() => openPost(post)}
                            className="w-full truncate rounded-md border border-[#E8EDDA] bg-[#F5F8E9] px-2 py-1.5 text-left text-[10px] font-medium text-gray-800 transition hover:border-[#C9E66B] hover:bg-[#EDF4D3]"
                          >
                            <span className="block truncate">
                              {formatTime(post.scheduledAt)} · {post.title}
                            </span>
                          </button>
                        ))}

                        {dayPosts.length > 2 && (
                          <p className="px-1 text-[10px] font-semibold text-[#71852C]">
                            +{dayPosts.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* MOBILE CALENDAR */}

            <div className="p-4 sm:hidden">
              <div className="mb-4 grid grid-cols-7 gap-1">
                {["S", "M", "T", "W", "T", "F", "S"].map(
                  (day, index) => (
                    <div
                      key={`${day}-${index}`}
                      className="py-2 text-center text-xs font-semibold text-gray-400"
                    >
                      {day}
                    </div>
                  )
                )}

                {Array.from({ length: firstDay }).map((_, index) => (
                  <div key={`mobile-empty-${index}`} />
                ))}

                {Array.from(
                  { length: daysInMonth },
                  (_, index) => index + 1
                ).map((day) => {
                  const dayPosts = getPostsForDay(day);

                  const isToday =
                    day === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear();

                  return (
                    <button
                      key={day}
                      onClick={() => {
                        const post = dayPosts[0];
                        if (post) openPost(post);
                      }}
                      className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs transition ${
                        isToday
                          ? "bg-[#D8F36A] font-bold text-gray-950"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {day}

                      {dayPosts.length > 0 && (
                        <span className="mt-1 flex gap-0.5">
                          {dayPosts.slice(0, 3).map((post) => (
                            <span
                              key={post.id}
                              className="h-1 w-1 rounded-full bg-[#829C30]"
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">
                    This month&apos;s schedule
                  </h3>

                  <span className="text-xs text-gray-400">
                    {monthPosts.length} posts
                  </span>
                </div>

                {monthPosts.length === 0 ? (
                  <div className="rounded-xl bg-gray-50 px-4 py-8 text-center">
                    <CalendarDays
                      size={25}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="text-sm font-medium text-gray-700">
                      Nothing scheduled yet
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Your scheduled posts will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {monthPosts.map((post) => (
                      <button
                        key={post.id}
                        onClick={() => openPost(post)}
                        className="flex w-full items-center gap-3 rounded-xl border border-gray-100 p-3 text-left transition hover:border-[#D8F36A] hover:bg-[#FAFCEB]"
                      >
                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-[#F1F5DF]">
                          <span className="text-sm font-bold text-gray-900">
                            {new Date(post.scheduledAt).getDate()}
                          </span>
                          <span className="text-[9px] uppercase text-gray-500">
                            {new Date(post.scheduledAt).toLocaleString(
                              "en",
                              { month: "short" }
                            )}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {post.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                            <PlatformIcon platform={post.platform} size={14} />
                            <span>{post.platform}</span>
                            <span>·</span>
                            <span>{formatTime(post.scheduledAt)}</span>
                          </div>
                        </div>

                        <ChevronRight
                          size={17}
                          className="shrink-0 text-gray-400"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </section>

      {/* DESKTOP SCHEDULE LIST */}

      <section className="hidden rounded-2xl border border-gray-200 bg-white p-5 sm:block">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-950">
              Publishing schedule
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Your upcoming content for {monthName}.
            </p>
          </div>

          <CalendarCheck size={20} className="text-gray-400" />
        </div>

        {monthPosts.length === 0 ? (
          <div className="rounded-xl bg-gray-50 px-4 py-10 text-center">
            <CalendarDays
              size={28}
              className="mx-auto mb-2 text-gray-300"
            />
            <p className="text-sm font-medium text-gray-700">
              No scheduled posts this month
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Schedule a draft to see it here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {monthPosts.map((post) => (
              <button
                key={post.id}
                onClick={() => openPost(post)}
                className="flex w-full items-center gap-4 py-4 text-left transition hover:bg-gray-50"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1F5DF]">
                  <PlatformIcon platform={post.platform} size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {post.title}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {post.platform} · {formatDate(post.scheduledAt)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-semibold ${getStatusStyle(
                    post.status
                  )}`}
                >
                  {post.status}
                </span>

                <ArrowUpRight size={16} className="text-gray-400" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* SCHEDULE CONTENT MODAL */}

      {showScheduleModal && (
        <div
          className="calendar-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setShowScheduleModal(false)}
        >
          <div
            className="calendar-pop w-full rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-950">
                  Schedule content
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Choose a draft and when you want it scheduled.
                </p>
              </div>

              <button
                onClick={() => setShowScheduleModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSchedule} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-700">
                  Select draft
                </label>

                <select
                  value={selectedContentId}
                  onChange={(event) => setSelectedContentId(event.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#B7D64D]"
                >
                  <option value="">Choose a content draft</option>

                  {drafts.map((draft) => (
                    <option key={draft.id} value={draft.id}>
                      {draft.title}
                    </option>
                  ))}
                </select>

                {isLoadingDrafts && (
                  <p className="mt-2 text-xs text-gray-400">
                    Loading drafts...
                  </p>
                )}

                {!isLoadingDrafts && drafts.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    You don&apos;t have any drafts available to schedule.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-700">
                  Publishing platform
                </label>

                <select
                  value={platform}
                  onChange={(event) => setPlatform(event.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#B7D64D]"
                >
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="TikTok">TikTok</option>
                  <option value="YouTube">YouTube</option>
                  <option value="X">X (Twitter)</option>
                  <option value="Pinterest">Pinterest</option>
                  <option value="Threads">Threads</option>
                  <option value="Email">Email</option>
                  <option value="Website">Website</option>
                </select>

                <div className="mt-3 flex flex-wrap gap-3">
                  {[
                    "LinkedIn",
                    "Instagram",
                    "Facebook",
                    "TikTok",
                    "YouTube",
                    "X",
                    "Pinterest",
                    "Threads",
                  ].map((name) => (
                    <button
                      key={name}
                      type="button"
                      title={name}
                      onClick={() => setPlatform(name)}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                        platform === name
                          ? "border-[#B7D64D] bg-[#F1F5DF]"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <PlatformIcon platform={name} size={18} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-700">
                  Date and time
                </label>

                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(event) => setScheduledAt(event.target.value)}
                  min={getLocalDateTime(new Date().toISOString())}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#B7D64D]"
                />
              </div>

              {actionError && (
                <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                  {actionError}
                </p>
              )}

              <button
                type="submit"
                disabled={isScheduling || drafts.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D8F36A] px-4 py-3 text-sm font-semibold text-gray-950 transition hover:bg-[#c8e45b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isScheduling ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    <CalendarCheck size={17} />
                    Confirm schedule
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* POST DETAILS / EXPANDED PANEL */}

      {selectedPost && (
        <div
          className="calendar-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
          onClick={closeDetails}
        >
          <div
            className="calendar-pop max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-xl sm:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative overflow-hidden bg-[#F5F8E9] p-6 sm:p-7">
              <button
                onClick={closeDetails}
                className="absolute right-5 top-5 rounded-full bg-white p-2 text-gray-500 shadow-sm transition hover:bg-gray-100"
              >
                <X size={18} />
              </button>

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D8F36A]">
                <PlatformIcon platform={selectedPost.platform} size={26} />
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#71852C]">
                Scheduled content
              </p>

              <h2 className="max-w-sm pr-6 text-xl font-bold text-gray-950 sm:text-2xl">
                {selectedPost.title}
              </h2>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-700">
                  {selectedPost.platform}
                </span>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                    selectedPost.status
                  )}`}
                >
                  {selectedPost.status}
                </span>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-7">
              {!showReschedule ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-gray-100 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-400">
                        <CalendarDays size={16} />
                        <span className="text-xs">Scheduled date</span>
                      </div>

                      <p className="text-sm font-semibold text-gray-900">
                        {new Date(
                          selectedPost.scheduledAt
                        ).toLocaleDateString("en", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                      <div className="mb-2 flex items-center gap-2 text-gray-400">
                        <Clock size={16} />
                        <span className="text-xs">Publishing time</span>
                      </div>

                      <p className="text-sm font-semibold text-gray-900">
                        {formatTime(selectedPost.scheduledAt)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Schedule information
                    </h3>

                    <div className="space-y-3 rounded-xl bg-gray-50 p-4">
                      <div className="flex justify-between gap-4 text-sm">
                        <span className="text-gray-500">Scheduled for</span>
                        <span className="text-right font-medium text-gray-900">
                          {formatDate(selectedPost.scheduledAt)}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4 text-sm">
                        <span className="text-gray-500">Content ID</span>
                        <span className="max-w-[60%] truncate font-medium text-gray-900">
                          {selectedPost.contentId}
                        </span>
                      </div>

                      {selectedPost.publishedAt && (
                        <div className="flex justify-between gap-4 text-sm">
                          <span className="text-gray-500">Published at</span>
                          <span className="text-right font-medium text-gray-900">
                            {formatDate(selectedPost.publishedAt)}
                          </span>
                        </div>
                      )}

                      {selectedPost.errorMessage && (
                        <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                          {selectedPost.errorMessage}
                        </div>
                      )}
                    </div>
                  </div>

                  {isPostEditable(selectedPost.status) && (
                    <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                      <button
                        onClick={openReschedule}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
                      >
                        <Pencil size={16} />
                        Reschedule
                      </button>

                      <button
                        onClick={handleCancel}
                        disabled={isCancelling}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {isCancelling ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                        Cancel schedule
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <form onSubmit={handleReschedule} className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-gray-950">
                      Reschedule post
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Choose a new publishing date and time.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-700">
                      Platform
                    </label>

                    <select
                      value={platform}
                      onChange={(event) => setPlatform(event.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B7D64D]"
                    >
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Facebook">Facebook</option>
                      <option value="TikTok">TikTok</option>
                      <option value="YouTube">YouTube</option>
                      <option value="X">X (Twitter)</option>
                      <option value="Pinterest">Pinterest</option>
                      <option value="Threads">Threads</option>
                      <option value="Email">Email</option>
                      <option value="Website">Website</option>
                    </select>

                    <div className="mt-3 flex flex-wrap gap-3">
                      {[
                        "LinkedIn",
                        "Instagram",
                        "Facebook",
                        "TikTok",
                        "YouTube",
                        "X",
                        "Pinterest",
                        "Threads",
                      ].map((name) => (
                        <button
                          key={name}
                          type="button"
                          title={name}
                          onClick={() => setPlatform(name)}
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                            platform === name
                              ? "border-[#B7D64D] bg-[#F1F5DF]"
                              : "border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <PlatformIcon platform={name} size={18} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-700">
                      New date and time
                    </label>

                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(event) => setScheduledAt(event.target.value)}
                      min={getLocalDateTime(new Date().toISOString())}
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B7D64D]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReschedule(false)}
                      className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Back
                    </button>

                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D8F36A] px-4 py-3 text-sm font-semibold text-gray-950 hover:bg-[#c8e45b] disabled:opacity-50"
                    >
                      {isUpdating ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CalendarCheck size={16} />
                      )}
                      Save changes
                    </button>
                  </div>
                </form>
              )}

              {actionError && (
                <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                  {actionError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
