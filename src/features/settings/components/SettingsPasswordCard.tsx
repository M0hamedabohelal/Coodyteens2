'use client';

import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { apiFetch } from '@/lib/client/api';

export const SettingsPasswordCard: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);
  const [passwordBusy, setPasswordBusy] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (!currentPassword.trim() || newPassword.trim().length < 8) {
      setPasswordStatus({
        type: 'error',
        message: 'يرجى إدخال كلمة المرور الحالية وكلمة مرور جديدة من 8 أحرف على الأقل.',
      });
      return;
    }

    setPasswordBusy(true);
    try {
      const res = await apiFetch('/api/auth/password', {
        method: 'POST',
        body: {
          currentPassword: currentPassword.trim(),
          newPassword: newPassword.trim(),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPasswordStatus({
          type: 'error',
          message: data.message || 'تعذر تغيير كلمة المرور.',
        });
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setPasswordStatus({
        type: 'success',
        message: data.message || 'تم تغيير كلمة المرور وإبطال الجلسات القديمة.',
      });
    } catch {
      setPasswordStatus({
        type: 'error',
        message: 'تعذر الاتصال بالخادم لتغيير كلمة المرور.',
      });
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-[var(--ink)] flex items-center gap-2">
        <Lock className="w-5 h-5 text-[var(--primary)]" />
        <span>الأمان وكلمة المرور</span>
      </h2>

      <Card padding="lg" className="bg-[var(--surface)] border border-[var(--line)]">
        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
          <div className="space-y-1.5">
            <label
              className="text-xs font-bold text-[var(--ink)] block"
              htmlFor="settings-current-password"
            >
              كلمة المرور الحالية
            </label>
            <input
              id="settings-current-password"
              type="password"
              dir="ltr"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-alt)]/70 border border-[var(--line)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-bold text-[var(--ink)] block"
              htmlFor="settings-new-password"
            >
              كلمة المرور الجديدة (8 أحرف على الأقل)
            </label>
            <input
              id="settings-new-password"
              type="password"
              dir="ltr"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-alt)]/70 border border-[var(--line)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              required
            />
          </div>

          {passwordStatus && (
            <p
              role="status"
              className={`text-xs font-semibold ${
                passwordStatus.type === 'success' ? 'text-[var(--success)]' : 'text-[var(--danger)]'
              }`}
            >
              {passwordStatus.message}
            </p>
          )}

          <Button type="submit" variant="primary" size="sm" disabled={passwordBusy}>
            {passwordBusy ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
