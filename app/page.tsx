
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  CalendarDays,
  Layers3,
  ChartNoAxesCombined,
  Check,
  Command,
  FileText,
  Plus,
  MoreHorizontal,
  CircleCheck,
  PenLine,
  LayoutDashboard,
} from "lucide-react";

export const metadata: Metadata = {
  title: "ContentFlow | AI Content Creation & Management Platform",
  description:
    "Create, organise and manage better content with AI. ContentFlow brings AI content creation, brand intelligence, content planning and content management into one workspace.",
  keywords: [
    "AI content creation",
    "AI writing platform",
    "content management software",
    "content planning tool",
    "AI marketing tools",
    "brand voice management",
    "social media content creation",
    "content strategy platform",
    "ContentFlow",
  ],
  applicationName: "ContentFlow",
  openGraph: {
    title: "ContentFlow | Create Better Content with AI",
    description:
      "Your ideas, brand voice and content workflow. All in one intelligent workspace.",
    siteName: "ContentFlow",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ContentFlow | AI Content Creation & Management",
    description:
      "Create, organise and manage your content with AI in one workspace.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const features = [
  {
    icon: Sparkles,
    number: "01",
    title: "AI Content Creation",
    description:
      "Create social media posts, marketing copy, blog articles and product descriptions with AI.",
  },
  {
    icon: Layers3,
    number: "02",
    title: "Brand Intelligence",
    description:
      "Maintain a consistent brand voice, content pillars and messaging across everything you create.",
  },
  {
    icon: CalendarDays,
    number: "03",
    title: "Content Planning",
    description:
      "Organise ideas, campaigns and upcoming content in one structured workspace.",
  },
  {
    icon: ChartNoAxesCombined,
    number: "04",
    title: "Content Management",
    description:
      "Keep track of your drafts, published content and growing content library.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Define your brand",
    description:
      "Set your brand identity, audience, tone of voice and content direction.",
  },
  {
    number: "02",
    title: "Create with AI",
    description:
      "Generate relevant content that follows your brand direction and objectives.",
  },
  {
    number: "03",
    title: "Organise your work",
    description:
      "Save drafts, manage campaigns and organise your content calendar.",
  },
  {
    number: "04",
    title: "Publish and improve",
    description:
      "Manage your publishing workflow and keep your content organised.",
  },
];

const recentContent = [
  {
    title: "5 Ways to Improve Your Brand Visibility",
    type: "Blog article",
    status: "Draft",
  },
  {
    title: "Building Trust Through Consistent Marketing",
    type: "Social post",
    status: "Published",
  },
  {
    title: "Your Guide to Better Content Strategy",
    type: "Marketing copy",
    status: "Draft",
  },
];

export default function HomePage() {
  return (
    <main
      className="min-h-screen overflow-hidden bg-[#10110F] text-[#F5F5F0]"
      style={{ fontFamily: 'Aptos, "Segoe UI", sans-serif' }}
    >
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#10110F]/95 backdrop-blur-xl">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10"
        >
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8F36A] text-[#151710]">
              <Command size={20} strokeWidth={2.5} />
            </span>
            <span className="text-xl font-bold tracking-tight">
              ContentFlow<span className="text-[#D8F36A]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium text-gray-400 md:flex">
            <a href="#features" className="transition hover:text-[#D8F36A]">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-[#D8F36A]">
              How it works
            </a>
            <a href="#about" className="transition hover:text-[#D8F36A]">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-4 py-2.5 text-sm font-semibold text-gray-400 transition hover:text-white sm:block"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D8F36A] px-5 py-3 text-sm font-bold text-[#151710] transition hover:bg-[#E5FA94]"
            >
              Get started
              <ArrowRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative px-6 pb-20 pt-12 lg:px-10 lg:pb-28 lg:pt-16">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-[#D8F36A]/10 blur-[130px]" />

        <div className="relative mx-auto max-w-7xl text-center">
          <div className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full border border-[#D8F36A]/20 bg-[#D8F36A]/[0.06] px-4 py-2 text-xs font-semibold text-[#D8F36A]">
            <Sparkles size={14} />
            Intelligent content. Simplified.
            <ArrowRight size={13} />
          </div>

          <h1 className="mx-auto max-w-5xl text-5xl font-bold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
            Create better content.
            <br />
            <span className="text-[#D8F36A]">
              Build a stronger brand.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg">
            From the first idea to your finished content, ContentFlow helps
            you create with AI, maintain your brand voice and manage your
            entire content workflow in one place.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#D8F36A] px-8 py-4 text-sm font-bold text-[#151710] shadow-lg shadow-[#D8F36A]/10 transition hover:-translate-y-0.5 hover:bg-[#E5FA94] sm:w-auto"
            >
              Start creating
              <ArrowRight size={17} />
            </Link>

            <a
              href="#features"
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-8 py-4 text-sm font-semibold text-gray-300 transition hover:border-[#D8F36A]/40 hover:bg-white/[0.06] sm:w-auto"
            >
              Explore features
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-gray-500">
            <span className="flex items-center gap-2">
              <Check size={14} className="text-[#D8F36A]" />
              AI-powered creation
            </span>
            <span className="flex items-center gap-2">
              <Check size={14} className="text-[#D8F36A]" />
              Organised workspace
            </span>
            <span className="flex items-center gap-2">
              <Check size={14} className="text-[#D8F36A]" />
              Consistent brand voice
            </span>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto mt-16 max-w-6xl">
            <div className="absolute -inset-4 -z-10 rounded-[32px] bg-[#D8F36A]/[0.07] blur-2xl" />

            <div className="rounded-2xl border border-white/10 bg-[#191B17] p-2 shadow-[0_30px_100px_-35px_rgba(0,0,0,0.8)] sm:rounded-3xl sm:p-4">
              <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#141512] sm:rounded-2xl">

                {/* Preview Header */}
                <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-7">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D8F36A] text-[#151710]">
                      <Command size={15} />
                    </span>
                    <span className="text-sm font-bold">
                      ContentFlow<span className="text-[#D8F36A]">.</span>
                    </span>
                  </div>

                  <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-[10px] font-medium text-gray-500">
                    Workspace preview
                  </span>
                </div>

                <div className="grid min-h-[430px] md:grid-cols-[210px_1fr]">

                  {/* Sidebar */}
                  <aside className="hidden border-r border-white/[0.07] bg-[#191B17] p-5 text-left md:block">
                    <p className="mb-5 text-[10px] font-bold tracking-[0.15em] text-gray-500">
                      WORKSPACE
                    </p>

                    <div className="space-y-2">
                      {[
                        { name: "Overview", icon: LayoutDashboard },
                        { name: "Create content", icon: PenLine },
                        { name: "Content library", icon: FileText },
                        { name: "Calendar", icon: CalendarDays },
                        { name: "Campaigns", icon: Layers3 },
                      ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.name}
                            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium ${
                              index === 0
                                ? "bg-[#D8F36A]/10 text-[#D8F36A]"
                                : "text-gray-500"
                            }`}
                          >
                            <Icon size={15} />
                            {item.name}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-12 rounded-xl border border-[#D8F36A]/15 bg-[#D8F36A]/[0.05] p-4">
                      <Sparkles size={18} className="text-[#D8F36A]" />
                      <p className="mt-3 text-xs font-semibold text-gray-200">
                        Your creative space
                      </p>
                      <p className="mt-2 text-[10px] leading-5 text-gray-500">
                        Bring your ideas and brand direction together.
                      </p>
                    </div>
                  </aside>

                  {/* Dashboard Content */}
                  <div className="p-5 text-left sm:p-7">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xl font-bold tracking-tight">
                          Good morning!
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Here&apos;s what&apos;s happening in your workspace.
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-2 rounded-lg bg-[#D8F36A] px-3 py-2.5 text-xs font-bold text-[#151710]">
                        <Plus size={14} />
                        Create
                      </span>
                    </div>

                    {/* Statistics */}
                    <div className="mt-7 grid grid-cols-3 gap-3">
                      {[
                        ["Total content", "128"],
                        ["Published", "84"],
                        ["Drafts", "44"],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-white/[0.07] bg-[#191B17] p-3 sm:p-5"
                        >
                          <p className="text-[10px] text-gray-500 sm:text-xs">
                            {label}
                          </p>
                          <p className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Recent Content */}
                    <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#191B17]">
                      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-4 sm:px-5">
                        <div>
                          <p className="text-sm font-bold text-white">
                            Recent content
                          </p>
                          <p className="mt-1 text-[10px] text-gray-500">
                            Your latest creative work
                          </p>
                        </div>
                        <MoreHorizontal size={19} className="text-gray-500" />
                      </div>

                      <div className="divide-y divide-white/[0.06] px-4 sm:px-5">
                        {recentContent.map((item) => (
                          <div
                            key={item.title}
                            className="flex items-center justify-between gap-3 py-4"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D8F36A]/10 text-[#D8F36A]">
                                <FileText size={16} />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-gray-200">
                                  {item.title}
                                </p>
                                <p className="mt-1 text-[10px] text-gray-500">
                                  {item.type}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                                item.status === "Published"
                                  ? "bg-[#D8F36A]/10 text-[#D8F36A]"
                                  : "bg-white/[0.06] text-gray-400"
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 text-[10px] text-gray-500">
                      <CircleCheck size={13} className="text-[#D8F36A]" />
                      Your content workspace, organised in one place.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-[11px] font-medium text-gray-600">
              A look inside your ContentFlow workspace
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-y border-white/[0.06] bg-[#151613] px-6 py-24 lg:px-10 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D8F36A]">
              <span className="h-2 w-2 rounded-full bg-[#D8F36A]" />
              Everything in one place
            </span>

            <h2 className="mt-5 text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
              More than an AI writer.
              <br />
              <span className="text-gray-500">
                Your content command centre.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-400">
              Creating content is only one part of the process. ContentFlow
              brings creation, brand direction and organisation together
              to help you work smarter.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-white/[0.07] bg-[#1A1C18] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#D8F36A]/30 hover:shadow-xl hover:shadow-[#D8F36A]/[0.04]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D8F36A]/10 text-[#D8F36A] transition group-hover:bg-[#D8F36A] group-hover:text-[#151710]">
                      <Icon size={23} strokeWidth={1.7} />
                    </span>
                    <span className="text-xs font-semibold text-gray-600">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mt-8 text-base font-bold tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section
        id="workflow"
        className="bg-[#10110F] px-6 py-24 lg:px-10 lg:py-32"
      >
        <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D8F36A]">
              <span className="h-2 w-2 rounded-full bg-[#D8F36A]" />
              A better workflow
            </span>

            <h2 className="mt-5 max-w-xl text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
              From scattered ideas to a consistent content strategy.
            </h2>

            <p className="mt-6 max-w-lg text-base leading-8 text-gray-400">
              Stop switching between disconnected tools. Give your ideas,
              brand identity and content operations a single organised home.
            </p>

            <Link
              href="/register"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#D8F36A] px-6 py-4 text-sm font-bold text-[#151710] transition hover:bg-[#E5FA94]"
            >
              Build your workspace
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="space-y-0">
            {workflow.map((item, index) => (
              <div
                key={item.number}
                className="group flex gap-6 border-b border-white/[0.07] py-7 first:pt-0 last:border-0"
              >
                <div className="flex shrink-0 flex-col items-center">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold transition ${
                      index === 0
                        ? "bg-[#D8F36A] text-[#151710]"
                        : "bg-[#1D1F1A] text-gray-400 group-hover:bg-[#D8F36A]/10 group-hover:text-[#D8F36A]"
                    }`}
                  >
                    {item.number}
                  </span>
                </div>

                <div className="pt-1">
                  <h3 className="text-base font-bold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-gray-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-[#D8F36A]/15 bg-[#191B16] px-7 py-20 text-center sm:px-14 sm:py-24">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#D8F36A]/10 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#D8F36A]/[0.07] blur-[100px]" />

          <div className="relative">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8F36A] text-[#151710]">
              <Sparkles size={23} />
            </span>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#D8F36A]">
              Your ideas deserve better
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
              Make every piece of content count.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-gray-400 sm:text-base">
              Bring your content creation, brand strategy and organisation
              together. Start building a more consistent content workflow
              with ContentFlow.
            </p>

            <Link
              href="/register"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#D8F36A] px-7 py-4 text-sm font-bold text-[#151710] transition hover:-translate-y-0.5 hover:bg-[#E5FA94]"
            >
              Get started today
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        id="about"
        className="border-t border-white/[0.06] bg-[#151613] px-6 py-12 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-sm">
              <Link href="/" className="flex w-fit items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8F36A] text-[#151710]">
                  <Command size={19} />
                </span>
                <span className="text-xl font-bold tracking-tight">
                  ContentFlow<span className="text-[#D8F36A]">.</span>
                </span>
              </Link>

              <p className="mt-5 text-sm leading-7 text-gray-400">
                A smarter workspace for AI-powered content creation,
                brand intelligence and content management.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                Explore
              </p>
              <div className="mt-5 flex flex-col gap-4 text-sm text-gray-400">
                <a href="#features" className="transition hover:text-[#D8F36A]">
                  Features
                </a>
                <a href="#workflow" className="transition hover:text-[#D8F36A]">
                  How it works
                </a>
                <Link href="/login" className="transition hover:text-[#D8F36A]">
                  Sign in
                </Link>
                <Link href="/register" className="transition hover:text-[#D8F36A]">
                  Create account
                </Link>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                Get started
              </p>
              <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
                Bring your creative process into one organised workspace.
              </p>
              <Link
                href="/register"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#D8F36A] transition hover:text-white"
              >
                Start creating
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-7 text-xs text-gray-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} ContentFlow. All rights reserved.
            </p>
            <p>Designed for a better content workflow.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
