'use client';

import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { getSafeRedirectPath } from '@/lib/session';

/**
 * Login form state + submit logic, mirroring useSignUpForm.
 * Replaces the six useState calls + handleSubmit in LoginPage; the page
 * keeps only the JSX. Submit order is preserved exactly: loading is set
 * before validation and cleared on every failure path.
 */
export function useLoginForm(nextParam: string | null, errorParam: string | null) {
  const safeNext = getSafeRedirectPath(nextParam, '/dashboard');
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam === 'admin_required'
      ? 'هذه الصفحة مخصصة للمشرفين فقط. يرجى تسجيل الدخول بحساب المشرف للمتابعة.'
      : null,
  );
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedEmail || !trimmedPass) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      setLoading(false);
      return;
    }

    const signedIn = await login(trimmedEmail, trimmedPass);
    if (!signedIn) {
      setError('بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور.');
      setLoading(false);
      return;
    }

    if (signedIn.role === 'admin') {
      window.location.assign(safeNext.startsWith('/admin') ? safeNext : '/admin');
    } else {
      window.location.assign(safeNext);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    error,
    loading,
    notice,
    setNotice,
    handleSubmit,
  };
}
