import {
  format,
  parseISO,
  isToday,
  isYesterday,
  differenceInDays,
  addDays,
  formatDistanceToNow,
} from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const dateUtils = {
  formatDate(date: string | Date, pattern: string = 'yyyy-MM-dd'): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, pattern, { locale: zhCN });
  },

  formatDateTime(date: string | Date): string {
    return dateUtils.formatDate(date, 'yyyy-MM-dd HH:mm:ss');
  },

  formatShortDate(date: string | Date): string {
    return dateUtils.formatDate(date, 'MM-dd');
  },

  formatRelative(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isToday(d)) {
      return '今天';
    }
    if (isYesterday(d)) {
      return '昨天';
    }
    const diff = differenceInDays(new Date(), d);
    if (diff < 7) {
      return `${diff}天前`;
    }
    return dateUtils.formatDate(d);
  },

  formatTimeAgo(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(d, { locale: zhCN, addSuffix: true });
  },

  isOverdue(date: string | Date): boolean {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return new Date() > d;
  },

  getDueDateStatus(date: string | Date): { status: 'normal' | 'warning' | 'overdue'; days: number } {
    const d = typeof date === 'string' ? parseISO(date) : date;
    const now = new Date();
    const diff = differenceInDays(d, now);

    if (diff < 0) {
      return { status: 'overdue', days: Math.abs(diff) };
    }
    if (diff <= 3) {
      return { status: 'warning', days: diff };
    }
    return { status: 'normal', days: diff };
  },

  addDays(date: string | Date, days: number): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(addDays(d, days), 'yyyy-MM-dd');
  },

  getMonth(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, 'yyyy-MM');
  },
};
