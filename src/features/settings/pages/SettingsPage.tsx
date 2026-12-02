import React, { useRef, useState } from 'react';
import NextImage from 'next/image';
import { useAuth } from '@/features/auth';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { Camera, RotateCcw, CheckCircle2, Mail, User as UserIcon } from 'lucide-react';
import { SettingsPasswordCard } from '@/features/settings/components/SettingsPasswordCard';

export interface SettingsPageProps {
  onNavigate: (path: string, param?: string) => void;
}

const AVATAR_SIZE = 256;

/** Resize + crop the chosen image to a square data URL (keeps localStorage small) */
const fileToAvatarDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('صورة غير صالحة'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة الصورة'));
          return;
        }
        // Center-crop to a square, then scale
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
};

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const flashSaved = () => {
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const handleSaveProfile = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('لا يمكن ترك الاسم فارغاً');
      return;
    }
    setNameError(null);
    updateUser({ name: trimmed });
    flashSaved();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      updateUser({ avatar: dataUrl });
      flashSaved();
    } catch (err) {
      setNameError(err instanceof Error ? err.message : 'تعذر تغيير الصورة');
    } finally {
      setAvatarBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAvatarReset = () => {
    updateUser({
      avatar: '',
    });
    flashSaved();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[{ label: 'الإعدادات', active: true }]}
        onHomeClick={() => onNavigate('/dashboard')}
      />

      {/* Page Header */}
      <div className="p-5 sm:p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
        <Badge variant="primary" size="sm">
          تخصيص حسابك
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-2">الإعدادات</h1>
      </div>

      {/* Account Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[var(--ink)] flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-[var(--primary)]" />
          <span>الحساب</span>
        </h2>

        <Card padding="lg" className="bg-[var(--surface)] border border-[var(--line)]">
          <div className="space-y-8">
            {/* Profile Picture */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {user?.avatar ? (
                <NextImage
                  src={user.avatar}
                  alt={user?.name || 'صورة الطالب'}
                  width={80}
                  height={80}
                  unoptimized={user.avatar.startsWith('data:') || user.avatar.startsWith('blob:')}
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-[var(--primary)]/15 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] text-white flex items-center justify-center text-2xl font-bold ring-4 ring-[var(--primary)]/15 shrink-0 shadow-sm select-none">
                  {user?.role === 'admin' ? 'أ.د' : user?.name ? user.name.slice(0, 2) : 'ط'}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-ink">الصورة الشخصية</h3>
                <p className="text-xs text-ink-muted">
                  بصيغة JPG أو PNG، يتم اقتصاصها تلقائياً إلى مربع
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Camera className="w-4 h-4" />}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarBusy}
                  >
                    {avatarBusy ? 'جاري المعالجة...' : 'تغيير الصورة'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<RotateCcw className="w-3.5 h-3.5" />}
                    onClick={handleAvatarReset}
                    className="text-ink-muted"
                  >
                    الصورة الافتراضية
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--line)]/60" />

            {/* Name */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] sm:items-end gap-3">
              <div className="space-y-1.5">
                <label
                  className="text-xs font-bold text-[var(--ink)] block"
                  htmlFor="settings-name"
                >
                  الاسم الكامل
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-alt)]/70 border text-[var(--ink)] focus:outline-none focus:ring-2 focus-visible:ring-2 transition-all ${
                    nameError
                      ? 'border-[var(--danger)]/60 focus:ring-[var(--danger)]/50'
                      : 'border-[var(--line)] focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]/50'
                  }`}
                  placeholder="اكتب اسمك هنا"
                />
                {nameError && <p className="text-xs text-[var(--danger)]">{nameError}</p>}
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveProfile}
                icon={<CheckCircle2 className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                حفظ الاسم
              </Button>
            </div>

            <div className="border-t border-[var(--line)]/60" />

            {/* Email (read-only) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--ink)] block" htmlFor="settings-email">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[var(--ink-muted)] absolute start-4 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="settings-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-2.5 ps-11 rounded-xl text-sm bg-[var(--bg-alt)] border border-[var(--line)] text-[var(--ink-muted)] cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-ink-muted">
                البريد الإلكتروني مرتبط بحسابك الدراسي ولا يمكن تعديله
              </p>
            </div>

            {/* Saved flash */}
            <div className="flex justify-end min-h-[20px]">
              {savedFlash && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-success animate-fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  تم حفظ التغييرات بنجاح
                </span>
              )}
            </div>
          </div>
        </Card>
      </div>

      {user?.role !== 'admin' && <SettingsPasswordCard />}
    </div>
  );
};
