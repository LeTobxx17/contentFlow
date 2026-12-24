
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
      className="min-h-screen overflow-hidden bg-white text-[#111111]"
      style={{ fontFamily: 'Aptos, "Segoe UI", sans-serif' }}
    >
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E8EAE3] bg-white/95 backdrop-blur-xl">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10"
        >
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8F36A] text-[#151710]">
              <Command size={20} strokeWidth={2.5} />
            </span>
            <span className="text-xl font-bold tracking-tight">
              ContentFlow<span className="text-[#536B00]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium text-[#666B60] md:flex">
            <a href="#features" className="transition hover:text-[#536B00]">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-[#536B00]">
              How it works
            </a>
            <a href="#about" className="transition hover:text-[#536B00]">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-4 py-2.5 text-sm font-semibold text-[#666B60] transition hover:text-[#111111] sm:block"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D8F36A] px-5 py-3 text-sm font-bold text-[#151710] transition hover:bg-[#C9E85A]"
            >
              Get started
              <ArrowRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative px-6 pb-20 pt-12 lg:px-10 lg:pb-28 lg:pt-16">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-[#D8F36A]/20 blur-[130px]" />

        <div className="relative mx-auto max-w-7xl text-center">
          <div className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full border border-[#D8F36A]/50 bg-[#D8F36A]/20 px-4 py-2 text-xs font-semibold text-[#536B00]">
            <Sparkles size={14} />
            Intelligent content. Simplified.
            <ArrowRight size={13} />
          </div>

          <h1 className="mx-auto max-w-5xl text-5xl font-bold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
            Create better content.
            <br />
            <span className="text-[#536B00]">
              Build a stronger brand.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#666B60] sm:text-lg">
            From the first idea to your finished content, ContentFlow helps
            you create with AI, maintain your brand voice and manage your
            entire content workflow in one place.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#D8F36A] px-8 py-4 text-sm font-bold text-[#151710] shadow-lg shadow-[#D8F36A]/20 transition hover:-translate-y-0.5 hover:bg-[#C9E85A] sm:w-auto"
            >
              Start creating
              <ArrowRight size={17} />
            </Link>

            <a
              href="#features"
              className="inline-flex w-full items-center justify-center rounded-xl border border-[#E8EAE3] bg-white px-8 py-4 text-sm font-semibold text-[#111111] transition hover:border-[#D8F36A] hover:bg-[#F8F9F5] sm:w-auto"
            >
              Explore features
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-[#777D70]">
            <span className="flex items-center gap-2">
              <Check size={14} className="text-[#536B00]" />
              AI-powered creation
            </span>
            <span className="flex items-center gap-2">
              <Check size={14} className="text-[#536B00]" />
              Organised workspace
            </span>
            <span className="flex items-center gap-2">
              <Check size={14} className="text-[#536B00]" />
              Consistent brand voice
            </span>
          </div>
        </div>
      </section>
      {/* Dashboard Preview */}
      <section className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#E8EAE3] bg-white shadow-[0_25px_80px_-30px_rgba(0,0,0,0.16)]">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between border-b border-[#E8EAE3] px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D8F36A] text-[#151710]">
                <Command size={17} />
              </span>
              <span className="text-sm font-bold">ContentFlow</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-[#777D70] sm:block">
                Workspace preview
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F1EC] text-xs font-bold text-[#33382B]">
                M
              </div>
            </div>
          </div>

          <div className="grid min-h-[480px] md:grid-cols-[190px_1fr]">
            {/* Sidebar */}
            <aside className="hidden border-r border-[#E8EAE3] bg-[#FAFBF8] p-4 md:block">
              <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#999D92]">
                Workspace
              </p>

              <div className="space-y-1">
                <div className="flex items-center gap-3 rounded-lg bg-[#D8F36A]/35 px-3 py-2.5 text-xs font-bold text-[#333D12]">
                  <LayoutDashboard size={15} />
                  Overview
                </div>

                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#777D70]">
                  <PenLine size={15} />
                  Create content
                </div>

                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#777D70]">
                  <FileText size={15} />
                  Content library
                </div>

                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#777D70]">
                  <CalendarDays size={15} />
                  Calendar
                </div>

                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#777D70]">
                  <Layers3 size={15} />
                  Campaigns
                </div>
              </div>

              <div className="mt-12 rounded-xl border border-[#E8EAE3] bg-white p-3">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2F6E7] text-[#536B00]">
                  <Sparkles size={15} />
                </div>
                <p className="text-xs font-bold">Create something new</p>
                <p className="mt-1 text-[10px] leading-5 text-[#777D70]">
                  Turn your ideas into quality content.
                </p>
                <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-[#536B00]">
                  Start creating <ArrowRight size={12} />
                </div>
              </div>
            </aside>

            {/* Dashboard Content */}
            <div className="bg-[#F8F9F6] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#777D70]">Monday, December 21</p>
                  <h3 className="mt-1 text-xl font-bold tracking-tight">
                    Good morning, Marcus.
                  </h3>
                  <p className="mt-1 text-xs text-[#777D70]">
                    Here is what is happening with your content.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-[#D8F36A] px-3 py-2.5 text-xs font-bold text-[#151710]">
                  <Plus size={15} />
                  New content
                </div>
              </div>

              {/* Statistics */}
              <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-3">
                <div className="rounded-xl border border-[#E8EAE3] bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#777D70]">
                      Total content
                    </span>
                    <FileText size={15} className="text-[#536B00]" />
                  </div>
                  <p className="mt-3 text-2xl font-bold">128</p>
                  <p className="mt-1 text-[10px] text-[#777D70]">
                    Content items
                  </p>
                </div>

                <div className="rounded-xl border border-[#E8EAE3] bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#777D70]">
                      Published
                    </span>
                    <CircleCheck size={15} className="text-[#536B00]" />
                  </div>
                  <p className="mt-3 text-2xl font-bold">84</p>
                  <p className="mt-1 text-[10px] text-[#777D70]">
                    Published items
                  </p>
                </div>

                <div className="col-span-2 rounded-xl border border-[#E8EAE3] bg-white p-4 lg:col-span-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#777D70]">
                      Drafts
                    </span>
                    <PenLine size={15} className="text-[#536B00]" />
                  </div>
                  <p className="mt-3 text-2xl font-bold">44</p>
                  <p className="mt-1 text-[10px] text-[#777D70]">
                    Items in progress
                  </p>
                </div>
              </div>

              {/* Recent Content */}
              <div className="mt-7 rounded-xl border border-[#E8EAE3] bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold">Recent content</h4>
                    <p className="mt-1 text-[10px] text-[#777D70]">
                      Your latest content activity
                    </p>
                  </div>
                  <MoreHorizontal size={18} className="text-[#777D70]" />
                </div>

                <div className="mt-4 space-y-4">
                  {recentContent.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between gap-3 border-b border-[#F0F1EC] pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2F6E7] text-[#536B00]">
                          <FileText size={16} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#22251D]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-[10px] text-[#999D92]">
                            {item.type}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                          item.status === "Published"
                            ? "bg-[#EEF5E2] text-[#536B00]"
                            : "bg-[#F2F2EF] text-[#777D70]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-[#999D92]">
          A workspace designed to keep your content moving.
        </p>
      </section>

      {/* Features */}
      <section
        id="features"
        className="bg-[#F8F9F6] px-6 py-24 lg:px-10 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#536B00]">
              <span className="h-2 w-2 rounded-full bg-[#D8F36A]" />
              What you can do
            </div>

            <h2 className="text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
              Everything your content needs.
              <span className="text-[#777D70]">
                {" "}Nothing it doesn't.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-[#666B60]">
              Stop switching between disconnected tools. Bring your
              content creation, brand direction and planning together
              in one organised workspace.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.number}
                  className="group rounded-2xl border border-[#E8EAE3] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#D8F36A] hover:shadow-xl hover:shadow-black/[0.04]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2F6E7] text-[#536B00] transition group-hover:bg-[#D8F36A] group-hover:text-[#151710]">
                      <Icon size={21} />
                    </div>

                    <span className="text-xs font-semibold text-[#B0B4A9]">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mt-8 text-lg font-bold tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#777D70]">
                    {feature.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-xs font-bold text-[#536B00]">
                    Explore feature
                    <ArrowRight
                      size={14}
                      className="transition group-hover:translate-x-1"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      {/* Workflow */}
      <section
        id="workflow"
        className="bg-white px-6 py-24 lg:px-10 lg:py-28"
      >
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <div>
            <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#536B00]">
              <span className="h-2 w-2 rounded-full bg-[#D8F36A]" />
              How it works
            </div>

            <h2 className="text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
              From idea to impact.
              <span className="text-[#777D70]">
                {" "}A simpler workflow.
              </span>
            </h2>

            <p className="mt-5 max-w-md text-base leading-8 text-[#666B60]">
              A good content strategy should not feel complicated.
              ContentFlow gives you a clear process to create, organise
              and manage content that represents your brand.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#D8F36A] px-6 py-4 text-sm font-bold text-[#151710] transition hover:bg-[#C9E85A]"
            >
              Get started
              <ArrowRight size={16} />
            </Link>
          </div>

          <div>
            {workflow.map((item) => (
              <div
                key={item.number}
                className="group flex gap-6 border-b border-[#E8EAE3] py-7 first:pt-0 last:border-0"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F2F6E7] text-sm font-bold text-[#536B00] transition group-hover:bg-[#D8F36A] group-hover:text-[#151710]">
                  {item.number}
                </div>

                <div className="pt-1">
                  <h3 className="text-lg font-bold tracking-tight">
                    {item.title}
                  </h3>

                  <p className="mt-2 max-w-lg text-sm leading-7 text-[#777D70]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="bg-[#F8F9F6] px-6 py-24 lg:px-10 lg:py-28"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#536B00]">
              <span className="h-2 w-2 rounded-full bg-[#D8F36A]" />
              Why ContentFlow
            </div>

            <h2 className="text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
              Your content deserves a better system.
            </h2>

            <p className="mt-6 text-base leading-8 text-[#666B60]">
              Creating content is only one part of building a strong
              brand. You also need direction, consistency and a reliable
              way to manage your work.
            </p>

            <p className="mt-4 text-base leading-8 text-[#666B60]">
              ContentFlow brings these pieces together, helping
              individuals, creators and businesses spend less time
              managing scattered work and more time creating meaningful
              content.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Keep your brand voice consistent.",
                "Turn ideas into structured content.",
                "Manage your content in one workspace.",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D8F36A] text-[#151710]">
                    <Check size={14} strokeWidth={2.5} />
                  </span>
                  <span className="text-sm font-medium text-[#44483E]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-[#D8F36A]/20 blur-2xl" />

            <div className="relative rounded-2xl border border-[#E8EAE3] bg-white p-7 shadow-xl shadow-black/[0.04] sm:p-9">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8F36A] text-[#151710]">
                    <Sparkles size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Your brand workspace</p>
                    <p className="mt-1 text-[10px] text-[#999D92]">
                      Everything in one place
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#EEF5E2] px-3 py-1 text-[10px] font-semibold text-[#536B00]">
                  Organised
                </span>
              </div>

              <div className="mt-8 rounded-xl bg-[#F8F9F6] p-5">
                <p className="text-xs font-semibold text-[#777D70]">
                  Brand voice
                </p>
                <p className="mt-2 text-lg font-bold">
                  Clear. Confident. Consistent.
                </p>
                <p className="mt-2 text-xs leading-6 text-[#777D70]">
                  A defined voice helps your content communicate with
                  clarity across every platform.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E8EAE3] p-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2F6E7] text-[#536B00]">
                    <PenLine size={16} />
                  </div>
                  <p className="mt-3 text-xs font-bold">Create</p>
                  <p className="mt-1 text-[10px] text-[#999D92]">
                    Develop new ideas
                  </p>
                </div>

                <div className="rounded-xl border border-[#E8EAE3] p-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2F6E7] text-[#536B00]">
                    <CalendarDays size={16} />
                  </div>
                  <p className="mt-3 text-xs font-bold">Plan</p>
                  <p className="mt-1 text-[10px] text-[#999D92]">
                    Organise your work
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#D8F36A]/30 p-4">
                <div>
                  <p className="text-xs font-bold">Ready to create?</p>
                  <p className="mt-1 text-[10px] text-[#666B60]">
                    Your next idea starts here.
                  </p>
                </div>
                <ArrowRight size={19} className="text-[#536B00]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-6 py-24 lg:px-10 lg:py-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#151710] px-7 py-16 text-center sm:px-12 lg:py-20">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#D8F36A]/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#D8F36A]/10 blur-[100px]" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8F36A] text-[#151710]">
              <Sparkles size={22} />
            </div>

            <h2 className="text-4xl font-bold leading-tight tracking-[-0.04em] text-white sm:text-5xl">
              Ready to make your content work better?
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/60 sm:text-base">
              Bring your ideas, brand voice and content workflow together.
              Start building a more organised approach to content creation.
            </p>

            <Link
              href="/register"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#D8F36A] px-7 py-4 text-sm font-bold text-[#151710] transition hover:-translate-y-0.5 hover:bg-[#C9E85A]"
            >
              Get started for free
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E8EAE3] bg-white px-6 py-12 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-sm">
              <Link href="/" className="flex w-fit items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8F36A] text-[#151710]">
                  <Command size={20} strokeWidth={2.5} />
                </span>
                <span className="text-xl font-bold tracking-tight">
                  ContentFlow<span className="text-[#536B00]">.</span>
                </span>
              </Link>

              <p className="mt-4 text-sm leading-7 text-[#777D70]">
                A smarter workspace for creating, organising and managing
                content that builds stronger brands.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12 sm:gap-20">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Platform
                </h3>
                <div className="mt-5 flex flex-col gap-4 text-sm text-[#777D70]">
                  <a href="#features" className="transition hover:text-[#536B00]">
                    Features
                  </a>
                  <a href="#workflow" className="transition hover:text-[#536B00]">
                    How it works
                  </a>
                  <Link href="/register" className="transition hover:text-[#536B00]">
                    Get started
                  </Link>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Account
                </h3>
                <div className="mt-5 flex flex-col gap-4 text-sm text-[#777D70]">
                  <Link href="/login" className="transition hover:text-[#536B00]">
                    Sign in
                  </Link>
                  <Link href="/register" className="transition hover:text-[#536B00]">
                    Create account
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E8EAE3] pt-6 text-xs text-[#999D92] sm:flex-row">
            <p>© 2026 ContentFlow. All rights reserved.</p>
            <p>Built for better content.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
