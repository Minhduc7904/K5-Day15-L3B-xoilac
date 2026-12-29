import { BookOpen, Check, ChevronRight, Clock3, Flame, Minus, Sparkles, Trophy } from 'lucide-react';
import Image from 'next/image';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import styles from './streak-card.module.css';

const variants = {
  ready: {
    title: 'Bắt đầu chuỗi',
    message: 'Một buổi ôn là đủ để bắt đầu.',
    mascot: 'welcome',
    icon: BookOpen,
    button: 'secondary',
  },
  active: {
    title: 'Đang duy trì',
    message: 'Bạn đã học hôm nay. Mai gặp lại nhé!',
    mascot: 'studying',
    icon: Flame,
    button: 'inverse',
  },
  atRisk: {
    title: 'Chưa học hôm nay',
    message: 'Ôn một bài hôm nay để giữ chuỗi.',
    mascot: 'working',
    icon: Clock3,
    button: 'primary',
  },
  milestone: {
    title: 'Đạt cột mốc',
    message: 'Bạn vừa chạm tới một cột mốc mới!',
    mascot: 'success',
    icon: Trophy,
    button: 'accent',
  },
} as const;

const dayStates = {
  completed: { label: 'Đã học', icon: Check },
  pending: { label: 'Chưa học', icon: Clock3 },
  missed: { label: 'Đã bỏ lỡ', icon: Minus },
  upcoming: { label: 'Chưa đến', icon: null },
} as const;

export type StreakStatus = keyof typeof variants;
export interface StreakDay {
  label: string;
  dateLabel: string;
  state: keyof typeof dayStates;
  isToday?: boolean;
}

export interface StreakCardProps {
  status: StreakStatus;
  currentDays: number;
  bestDays: number;
  week: readonly StreakDay[];
  action?: { label: string; onClick: () => void };
}

export function StreakCard({ status, currentDays, bestDays, week, action }: StreakCardProps) {
  const headingId = useId();
  const { title, message, mascot, icon: StatusIcon, button } = variants[status];

  return (
    <article aria-labelledby={headingId} data-streak-card={status} className="min-w-0">
      <Card className={`${styles.card} ${styles[status]}`}>
        <div className={styles.hero}>
          <div className={styles.details}>
            <h3 id={headingId} className={styles.status}>
              <StatusIcon size={16} aria-hidden="true" />
              {title}
            </h3>
            <p className={styles.metric}>
              <strong>{currentDays}</strong>
              <span>ngày liên tiếp</span>
            </p>
            <p className={styles.message}>{message}</p>
          </div>
          <div className={styles.art} aria-hidden="true">
            <div className={styles.orbit} />
            <Sparkles className={styles.sparkle} size={19} />
            <Image
              src={`/brand/mascot/static/${mascot}.webp`}
              alt=""
              width={384}
              height={384}
              sizes="(min-width: 768px) 156px, 110px"
              className={styles.mascot}
            />
          </div>
        </div>
        <div className={styles.calendar}>
          <p className={styles.calendarTitle}>Tuần này</p>
          <ol aria-label="Hoạt động trong tuần" className={styles.week}>
            {week.map(({ label, dateLabel, state, isToday }) => {
              const { label: stateLabel, icon: DayIcon } = dayStates[state];
              return (
                <li key={dateLabel} className={styles.day} aria-current={isToday ? 'date' : undefined}>
                  <span className="sr-only">{dateLabel}{isToday ? ', hôm nay' : ''}: {stateLabel}</span>
                  <span aria-hidden="true" className={styles.dayLabel}>{label}</span>
                  <span aria-hidden="true" className={`${styles.marker} ${styles[state]}`}>
                    {DayIcon ? <DayIcon size={16} strokeWidth={2.4} /> : <span className={styles.dot} />}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className={styles.footer}>
          <p className={styles.record}>Kỷ lục <strong>{bestDays} ngày</strong></p>
          {action && (
            <Button
              size="sm"
              variant={button}
              onClick={action.onClick}
              rightIcon={<ChevronRight aria-hidden="true" />}
            >
              {action.label}
            </Button>
          )}
        </div>
      </Card>
    </article>
  );
}
