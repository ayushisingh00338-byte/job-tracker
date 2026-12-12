import React from 'react';
import { Award, Briefcase, MessageSquare, TrendingUp } from 'lucide-react';

export default function StatsBar({ stats }) {
  const items = [
    {
      label: 'Total Applications',
      value: stats?.totalApplications ?? 0,
      icon: Briefcase,
      accent: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      sub: 'Across all pipeline stages',
    },
    {
      label: 'Active Interviews',
      value: stats?.activeInterviews ?? 0,
      icon: MessageSquare,
      accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      sub: 'Technical & HR rounds',
    },
    {
      label: 'Offers Received',
      value: stats?.offersReceived ?? 0,
      icon: Award,
      accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      sub: 'Pending or accepted',
    },
    {
      label: 'Response Rate',
      value: `${stats?.responseRate ?? 0}%`,
      icon: TrendingUp,
      accent: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
      sub: 'Submitted apps with outcome',
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-white/[0.15] transition"
          >
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                {item.label}
              </p>
              <p className="text-2xl sm:text-3xl font-semibold text-slate-50 mt-1 font-mono tracking-tight">
                {item.value}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">{item.sub}</p>
            </div>
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
