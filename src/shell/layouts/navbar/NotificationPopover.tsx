'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useNotifications, AppNotification } from '@/shared/context';
import {
  Bell,
  Trophy,
  BookOpen,
  Code2,
  CheckCircle2,
  Trash2,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';

export interface NotificationPopoverProps {
  onNavigate: (path: string) => void;
}

export const NotificationPopover: React.FC<NotificationPopoverProps> = ({ onNavigate }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } =
    useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape and return focus to the bell trigger
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    return true;
  });

  const getNotificationIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'achievement':
        return (
          <div className="w-9 h-9 rounded-xl bg-[var(--gold)]/10 text-[var(--gold-ink)] flex items-center justify-center shrink-0 border border-[var(--gold)]/20">
            <Trophy className="w-4 h-4" />
          </div>
        );
      case 'quiz':
        return (
          <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        );
      case 'code':
        return (
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--accent)]/20">
            <Code2 className="w-4 h-4" />
          </div>
        );
      case 'lesson':
        return (
          <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20">
            <BookOpen className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-9 h-9 rounded-xl bg-[var(--bg-alt)] text-[var(--ink-muted)] flex items-center justify-center shrink-0 border border-[var(--line)]">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  const handleItemClick = (item: AppNotification) => {
    markAsRead(item.id);
    if (item.link) {
      onNavigate(item.link);
      setIsOpen(false);
    }
  };

  const bellLabel =
    unreadCount > 0 ? `الإشعارات والتنبيهات، ${unreadCount} غير مقروءة` : 'الإشعارات والتنبيهات';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls="notification-panel"
        className="relative p-2 sm:p-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)] shadow-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
        title={bellLabel}
        aria-label={bellLabel}
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 bg-[var(--primary)] text-white dark:text-[var(--bg)] text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-[var(--surface)] font-mono animate-pulse"
          >
            {unreadCount > 9 ? '+9' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div
          id="notification-panel"
          role="region"
          aria-label="قائمة الإشعارات"
          className="absolute end-0 mt-2.5 w-[330px] sm:w-[400px] max-w-[calc(100vw-24px)] bg-[var(--surface)] rounded-panel shadow-2xl border border-[var(--line)] z-50 overflow-hidden text-start font-body animate-fade-in"
        >
          {/* Header */}
          <div className="p-4 border-b border-[var(--line)] bg-[var(--bg-alt)]/50">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center text-xs">
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-heading font-bold text-[var(--ink)]">
                  الإشعارات والتنبيهات
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/20 font-mono">
                    {unreadCount} جديد
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs font-heading font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded"
                  >
                    <Check className="w-3 h-3" />
                    <span>تحديد الكل كمقروء</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Segmented Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[var(--surface)] rounded-xl border border-[var(--line)] text-xs font-heading font-semibold">
              <button
                type="button"
                onClick={() => setFilter('all')}
                aria-pressed={filter === 'all'}
                className={`flex-1 py-1.5 px-3 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                  filter === 'all'
                    ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                الكل ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                aria-pressed={filter === 'unread'}
                className={`flex-1 py-1.5 px-3 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                  filter === 'unread'
                    ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                غير المقروءة ({unreadCount})
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[var(--line)]/60">
            {filteredNotifications.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-2.5">
                <div className="w-12 h-12 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs font-heading font-bold text-[var(--ink)]">
                  {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات حالياً'}
                </p>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed max-w-xs mx-auto">
                  أنت مطلع على أحدث الدروس والتنبيهات والتقييمات أولاً بأول!
                </p>
              </div>
            ) : (
              filteredNotifications.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`إشعار: ${item.title}`}
                  onClick={() => handleItemClick(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleItemClick(item);
                    }
                  }}
                  className={`p-4 flex items-start gap-3.5 transition-colors cursor-pointer group relative focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/40 ${
                    !item.read
                      ? 'bg-[var(--primary-soft)]/25 hover:bg-[var(--primary-soft)]/40'
                      : 'hover:bg-[var(--bg-alt)]/60'
                  }`}
                >
                  {/* Icon */}
                  {getNotificationIcon(item.type)}

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-heading font-bold text-[var(--ink)] truncate group-hover:text-[var(--primary)] transition-colors">
                        {item.title}
                      </h4>
                      <span className="text-xs text-[var(--ink-muted)] font-mono shrink-0">
                        {item.time}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed line-clamp-2">
                      {item.message}
                    </p>

                    {item.link && (
                      <div className="pt-1 flex items-center gap-1 text-xs font-heading font-semibold text-[var(--primary)] group-hover:underline">
                        <span>انتقل إلى المحتوى</span>
                        <ExternalLink className="w-3 h-3 rtl:rotate-0" />
                      </div>
                    )}
                  </div>

                  {/* Unread indicator & delete button */}
                  <div className="flex flex-col items-center gap-2 pt-1 shrink-0">
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-[var(--primary)] ring-2 ring-[var(--primary-soft)]" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 text-[var(--ink-muted)] hover:text-[var(--danger)] transition-opacity p-1 rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger)]/40"
                      title="حذف الإشعار"
                      aria-label="حذف الإشعار"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPopover;
