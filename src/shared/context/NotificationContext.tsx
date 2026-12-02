'use client';

import React, { createContext, useCallback, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { logger } from '@/shared/lib/logger';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'quiz' | 'lesson' | 'code' | 'achievement' | 'system';
  link?: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
  clearAll: () => void;
}

// Notifications start empty: only real events (quiz results, new lessons,
// system messages) added via addNotification ever appear. The previous
// five hardcoded "sample" notifications were fake activity.
const defaultNotifications: AppNotification[] = [];

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(defaultNotifications);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('egypt_edu_notifications');
      if (saved) {
        setNotifications(JSON.parse(saved));
      }
    } catch (e) {
      logger.error('Failed to parse notifications', e);
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current || typeof window === 'undefined') return;
    try {
      localStorage.setItem('egypt_edu_notifications', JSON.stringify(notifications));
    } catch (e) {
      logger.error('Failed to save notifications', e);
    }
  }, [notifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addNotification = useCallback(
    (notificationData: Omit<AppNotification, 'id' | 'time' | 'read'>) => {
      const newNotif: AppNotification = {
        ...notificationData,
        id: `notif-${Date.now()}`,
        time: 'الآن',
        read: false,
      };
      setNotifications((prev) => [newNotif, ...prev]);
    },
    [],
  );

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = useMemo<NotificationContextType>(
    () => ({
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      addNotification,
      clearAll,
    }),
    [
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      addNotification,
      clearAll,
    ],
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

const defaultNotificationContextValue: NotificationContextType = {
  notifications: defaultNotifications,
  unreadCount: 0,
  markAsRead: () => {},
  markAllAsRead: () => {},
  deleteNotification: () => {},
  addNotification: () => {},
  clearAll: () => {},
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  return context || defaultNotificationContextValue;
};

export default NotificationProvider;
