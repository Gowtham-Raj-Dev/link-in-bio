"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Eye,
  Globe,
  LifeBuoy,
  Link2,
  MousePointerClick,
  Palette,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PrivacyNotice } from "@/components/marketing/privacy-notice";
import { useAppData } from "@/hooks/use-app-data";
import { useAuth } from "@/lib/auth-context";
import { profileCompletion } from "@/lib/storage";
import { getTheme } from "@/lib/themes";
import { MINISITES_URL } from "@/lib/help-request";
import { timeAgo } from "@/lib/utils";
import { useEffect, useState, useMemo } from "react";
import { getFirebaseDb } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { dayLabel, lastIstDays, readDaily, type DailyCounts } from "@/lib/daily-stats";

export default function OverviewPage() {
  const { user } = useAuth();
  const { data, ready } = useAppData();
  const [analytics, setAnalytics] = useState<{
    views: number;
    clicks: number;
    dailyViews: DailyCounts;
    dailyClicks: DailyCounts;
  }>({ views: 0, clicks: 0, dailyViews: {}, dailyClicks: {} });
  const [range, setRange] = useState<7 | 30>(7);

  useEffect(() => {
    if (ready && data && data.profile.username) {
      const db = getFirebaseDb();
      if (db) {
        const unsub = onSnapshot(doc(db, "analytics", data.profile.username), (docSnap) => {
          if (docSnap.exists()) {
             const docData = docSnap.data();
             setAnalytics({
               views: docData?.views || 0,
               clicks: docData?.clicks || 0,
               dailyViews: readDaily(docData?.dailyViews),
               dailyClicks: readDaily(docData?.dailyClicks),
             });
          }
        });
        return () => unsub();
      }
    }
  }, [ready, data]);

  // Real per-day counts only (IST days). Days before daily counting began are
  // left out rather than guessed; days after it with no entry are real zeros.
  const history = useMemo(() => {
    const recorded = [
      ...Object.keys(analytics.dailyViews),
      ...Object.keys(analytics.dailyClicks),
    ].sort();
    const since = recorded[0] ?? null;
    const days = since ? lastIstDays(range).filter((key) => key >= since) : [];
    const points = days.map((key) => ({
      name: dayLabel(key, range === 7 ? "weekday" : "date"),
      views: analytics.dailyViews[key] ?? 0,
      clicks: analytics.dailyClicks[key] ?? 0,
    }));
    return {
      since,
      startedInRange: since !== null && since > lastIstDays(range)[0],
      points,
      views: points.reduce((sum, p) => sum + p.views, 0),
      clicks: points.reduce((sum, p) => sum + p.clicks, 0),
    };
  }, [analytics.dailyViews, analytics.dailyClicks, range]);

  const sinceLabel = history.since
    ? new Date(`${history.since}T00:00:00Z`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  if (!ready || !data) return <OverviewSkeleton />;

  const completion = profileCompletion(data);
  const theme = getTheme(data.themeId);

  const stats = [
    {
      label: "Profile Completion",
      value: `${completion}%`,
      icon: TrendingUp,
      href: "/dashboard/profile",
    },
    {
      label: "Total Links",
      value: String(data.links.length),
      icon: Link2,
      href: "/dashboard/links",
    },
    {
      label: "Theme Selected",
      value: theme.name,
      icon: Palette,
      href: "/dashboard/themes",
    },
    {
      label: "Last Updated",
      value: timeAgo(data.updatedAt),
      icon: BarChart3,
      href: "/dashboard/profile",
    },
  ];

  const activeAnalytics = [
    { label: "Profile Views", icon: Eye, value: analytics.views },
    { label: "Link Clicks", icon: MousePointerClick, value: analytics.clicks },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {user?.displayName?.split(" ")[0] ?? "creator"} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s an overview of your LinkinBio profile.
        </p>
      </div>

      {/* Completion banner */}
      {completion < 100 && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <p className="text-sm font-semibold">
                Your profile is {completion}% complete
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Finish setting up to make your page shine.
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="brand-gradient h-full rounded-full transition-all"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
            <Link href="/dashboard/profile">
              <Button>
                Complete profile <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="h-full p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {stat.label}
                </span>
                <stat.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight">
                {stat.value}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Real-time analytics */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="text-lg font-semibold">Analytics</h2>
          <Badge variant="success" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20">
            Live updates
          </Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {activeAnalytics.map((item) => (
            <Card key={item.label} className="relative overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {item.label}
                </span>
                <item.icon className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight">{item.value.toLocaleString()}</p>
            </Card>
          ))}
        </div>

        {/* Daily views and clicks (real per-day counts) */}
        <Card className="mt-4 p-5">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex flex-col">
              <h3 className="text-sm font-medium text-muted-foreground">Views and Link Clicks Over Time</h3>
              <p className="text-2xl font-bold">
                {analytics.views.toLocaleString()}{" "}
                <span className="text-sm font-normal text-muted-foreground">total views</span>
              </p>
              {history.since && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {history.views.toLocaleString()} views · {history.clicks.toLocaleString()} clicks in the days shown
                </p>
              )}
            </div>
            <div className="flex shrink-0 rounded-lg border border-border p-0.5 text-xs">
              {([7, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRange(days)}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    range === days
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {days} days
                </button>
              ))}
            </div>
          </div>
          {!history.since ? (
            <div className="flex h-[240px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 text-center">
              <p className="text-sm font-medium">No daily history yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Daily history starts from your next profile view. New views and link clicks will appear here day by day. Your totals above already include every past view.
              </p>
            </div>
          ) : (
          <>
          <div className="h-[240px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={history.points} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  dx={-10}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--card)', 
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                  }}
                  itemStyle={{ fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Views"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorViews)"
                  dot={history.points.length < 3}
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  name="Link clicks"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorClicks)"
                  dot={history.points.length < 3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {history.startedInRange && (
            <p className="mt-3 text-xs text-muted-foreground">
              Daily history starts from {sinceLabel}. Views before that are counted in the total only.
            </p>
          )}
          </>
          )}
        </Card>
      </div>

      <div className={`grid gap-4 ${data.profile.username ? "md:grid-cols-[1.6fr_1fr]" : ""}`}>
        {/* MiniSites cross-promotion: shown once the user has a profile. */}
        {data.profile.username && (
          <Card className="border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:p-6">
            <div className="flex h-full flex-col gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Globe className="h-3.5 w-3.5" />
                  MiniSites by CodeLove
                </span>
                <h3 className="text-lg font-bold tracking-tight">Want a full website too?</h3>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Build a free multi-section website with 60+ templates, contact forms and your own
                  Google &amp; SEO settings on MiniSites.
                </p>
              </div>
              <a href={MINISITES_URL} target="_blank" rel="noopener noreferrer" className="mt-auto">
                <Button className="w-full gap-1.5 sm:w-auto">
                  Build on MiniSites <ArrowUpRight className="h-4 w-4" />
                </Button>
              </a>
            </div>
          </Card>
        )}

        {/* Done-for-you help */}
        <Card className="p-5 sm:p-6">
          <div className="flex h-full flex-col gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                <LifeBuoy className="h-3.5 w-3.5" />
                Need help?
              </span>
              <h3 className="text-lg font-bold tracking-tight">We can set it up for you</h3>
              <p className="text-sm text-muted-foreground">
                Tell us what you need and we&apos;ll build your profile or website, then reply on
                WhatsApp or email.
              </p>
            </div>
            <Link href="/help" className="mt-auto">
              <Button variant="outline" className="w-full gap-1.5 sm:w-auto">
                Ask us for help <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <PrivacyNotice compact />
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="h-8 w-64 rounded-lg skeleton" />
      <div className="h-28 rounded-2xl skeleton" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl skeleton" />
        ))}
      </div>
    </div>
  );
}
