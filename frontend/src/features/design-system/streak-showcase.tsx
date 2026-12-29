'use client';

import { Badge } from '@/components/ui/feedback';
import { useToast } from '@/components/ui/toast';
import { StreakCard, type StreakCardProps, type StreakDay } from '@/features/streak/components/streak-card';

const weekdays = [
  ['T2', 'Thứ hai'],
  ['T3', 'Thứ ba'],
  ['T4', 'Thứ tư'],
  ['T5', 'Thứ năm'],
  ['T6', 'Thứ sáu'],
  ['T7', 'Thứ bảy'],
  ['CN', 'Chủ nhật'],
] as const;

function exampleWeek(done: number, todayState: StreakDay['state']): StreakDay[] {
  return weekdays.map(([label, dateLabel], index) => ({
    label,
    dateLabel,
    isToday: index === 5,
    state: index < done ? 'completed' : index === 5 ? todayState : index === 6 ? 'upcoming' : 'missed',
  }));
}

const cards = [
  { status: 'ready', currentDays: 0, bestDays: 0, week: exampleWeek(0, 'pending'), actionLabel: 'Bắt đầu ôn' },
  { status: 'active', currentDays: 7, bestDays: 9, week: exampleWeek(6, 'completed'), actionLabel: 'Ôn tiếp' },
  { status: 'atRisk', currentDays: 6, bestDays: 9, week: exampleWeek(5, 'pending'), actionLabel: 'Giữ chuỗi' },
  { status: 'milestone', currentDays: 30, bestDays: 30, week: exampleWeek(6, 'completed'), actionLabel: 'Xem cột mốc' },
] satisfies (Omit<StreakCardProps, 'action'> & { actionLabel: string })[];

export function StreakShowcase() {
  const toast = useToast();

  return (
    <section
      id="streak-cards"
      aria-labelledby="streak-cards-heading"
      className="scroll-mt-20 rounded-3xl border border-border bg-surface p-4 sm:p-7 lg:p-9"
    >
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <h2 id="streak-cards-heading" className="text-h1 text-foreground">Chuỗi học tập</h2>
        <Badge tone="accent">Dữ liệu minh họa</Badge>
      </header>
      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {cards.map(({ actionLabel, ...card }) => (
          <StreakCard
            key={card.status}
            {...card}
            action={{
              label: actionLabel,
              onClick: () => toast({ title: actionLabel, description: 'Bạn đang xem mẫu card streak.' }),
            }}
          />
        ))}
      </div>
    </section>
  );
}
