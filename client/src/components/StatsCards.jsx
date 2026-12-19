import { AlertCircle, CalendarClock, CheckCircle2, Clock, Layers } from 'lucide-react';

export default function StatsCards({ stats, activeStatus, onSelectStatus }) {
  const cards = [
    {
      key: 'all',
      label: 'All Tasks',
      value: stats.total,
      icon: Layers,
      accent: 'text-indigo-600 dark:text-indigo-400',
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/60',
      ring: 'ring-indigo-500/40 border-indigo-400 dark:border-indigo-500',
    },
    {
      key: 'pending',
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      accent: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-50 dark:bg-amber-950/60',
      ring: 'ring-amber-500/40 border-amber-400 dark:border-amber-500',
    },
    {
      key: 'completed',
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
      ring: 'ring-emerald-500/40 border-emerald-400 dark:border-emerald-500',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertCircle,
      accent: 'text-rose-600 dark:text-rose-400',
      iconBg: 'bg-rose-50 dark:bg-rose-950/60',
      ring: 'ring-rose-500/40 border-rose-400 dark:border-rose-500',
    },
    {
      key: 'upcoming',
      label: 'Upcoming',
      value: stats.upcoming,
      icon: CalendarClock,
      accent: 'text-sky-600 dark:text-sky-400',
      iconBg: 'bg-sky-50 dark:bg-sky-950/60',
      ring: 'ring-sky-500/40 border-sky-400 dark:border-sky-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeStatus === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectStatus(card.key)}
            className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm dark:bg-slate-900 ${
              isActive
                ? `${card.ring} ring-2`
                : 'border-slate-200/80 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.iconBg}`}>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {card.value}
            </p>
          </button>
        );
      })}
    </div>
  );
}
