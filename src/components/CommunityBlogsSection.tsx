"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronDown, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogPost {
  id: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  fullText: string;
}

const COMMUNITY_BLOGS: BlogPost[] = [
  {
    id: "city-whatsapp-b2b",
    category: "Networking Strategy",
    readTime: "3 min read",
    title: "How City WhatsApp Circles Turn Cold Contacts Into B2B Buyers",
    excerpt:
      "Warm introductions inside moderated city and Pan-India business hubs outperform unsolicited cold outreach.",
    fullText:
      "Instead of pitching strangers in open social feeds, structure a crisp 3-line intro in your city and Pan-India hubs: state who you help, the exact problems you solve, and the referral partner you seek. Consistent weekly participation builds recognition before you ever send a proposal.",
  },
  {
    id: "meetup-playbook",
    category: "Meetup Playbook",
    readTime: "4 min read",
    title: "Making Every Monthly City & Pan-India Meetup Count",
    excerpt:
      "A simple checklist for preparing your 60-second pitch and turning meetup intros into repeat collaborations.",
    fullText:
      "Before joining our monthly city or Pan-India meetups, list two specific requirements—one vendor need and one ideal client segment. Follow up within 24 hours on WhatsApp with a short portfolio link so every conversation moves smoothly from introduction to business deal.",
  },
  {
    id: "cross-state-scaling",
    category: "MSME & Scaling",
    readTime: "3 min read",
    title: "Expanding Regional MSMEs Across Mumbai, Pune, Bengaluru & NCR",
    excerpt:
      "How founders use multi-city WhatsApp chapters and trusted peer referrals to enter new Indian markets faster.",
    fullText:
      "Entering a new state usually takes months of travel and trial-and-error. With vetted city chapters across major commercial hubs, members discover reliable distributors, service partners, and local decision-makers directly through shared community trust.",
  },
];

export function CommunityBlogsSection() {
  const [expandedId, setExpandedId] = useState<string>(COMMUNITY_BLOGS[0].id);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#FF6B00]">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Community Blogs &amp; Growth Insights
            </h3>
            <p className="text-xs text-slate-500">
              Practical B2B playbooks shared across our founder &amp; meetup chapters
            </p>
          </div>
        </div>
        <Link
          href="/register"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B00] hover:underline"
        >
          Join Community
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {COMMUNITY_BLOGS.map((post) => {
          const isOpen = expandedId === post.id;
          return (
            <div
              key={post.id}
              className={cn(
                "rounded-2xl border transition-colors",
                isOpen
                  ? "border-orange-200 bg-[#FFF9F5]"
                  : "border-slate-200 bg-white hover:border-slate-300"
              )}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? "" : post.id)}
                className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-full bg-orange-100/80 px-2 py-0.5 text-[#C2410C]">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900">
                    {post.title}
                  </p>
                  <p className="text-xs text-slate-600">{post.excerpt}</p>
                </div>
                <ChevronDown
                  className={cn(
                    "mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform",
                    isOpen && "rotate-180 text-[#FF6B00]"
                  )}
                />
              </button>

              {isOpen && (
                <div className="border-t border-orange-100 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  {post.fullText}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
