'use client';

import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { getSafeRedirectPath } from '@/lib/session';

const EGYPT_PHONE_RE = /^01[0125][0-9]{8}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function useSignUpForm(nextParam: string | null) {
  const safeNext = getSafeRedirectPath(nextParam, '/dashboard');
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [gradeId, setGradeId] = useState('grade-1');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedStudentPhone = studentPhone.trim().replace(/\s+/g, '');
    const trimmedParentPhone = parentPhone.trim().replace(/\s+/g, '');
    const trimmedPass = password.trim();
    const trimmedConfirmPass = confirmPassword.trim();

    if (!trimmedName) {
      setError('يرجى إدخال اسم الطالب ثلاثي أو رباعي.');
      return;
    }
    if (trimmedName.split(/\s+/).length < 2) {
      setError('يرجى كتابة الاسم ثنائياً على الأقل (مثل: أحمد محمد).');
      return;
    }
    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (!trimmedStudentPhone) {
      setError('يرجى إدخال رقم هاتف الطالب.');
      return;
    }
    if (!EGYPT_PHONE_RE.test(trimmedStudentPhone)) {
      setError(
        'رقم هاتف الطالب غير صحيح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.',
      );
      return;
    }
    if (!trimmedParentPhone) {
      setError('يرجى إدخال رقم هاتف ولي الأمر لمتابعة تقارير التقدم.');
      return;
    }
    if (!EGYPT_PHONE_RE.test(trimmedParentPhone)) {
      setError(
        'رقم هاتف ولي الأمر غير صحيح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.',
      );
      return;
    }
    if (trimmedStudentPhone === trimmedParentPhone) {
      setError('يجب أن يكون رقم ولي الأمر مختلفاً عن رقم الطالب لضمان التواصل والمتابعة.');
      return;
    }
    if (!gradeId) {
      setError('يرجى تحديد الصف الدراسي.');
      return;
    }
    if (!trimmedPass || trimmedPass.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف أو أرقام على الأقل.');
      return;
    }
    if (trimmedPass !== trimmedConfirmPass) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }

    setLoading(true);
    try {
      const user = await signup({
        name: trimmedName,
        email: trimmedEmail,
        studentPhone: trimmedStudentPhone,
        parentPhone: trimmedParentPhone,
        gradeId,
        password: trimmedPass,
      });
      if (!user) {
        setError('تعذر إنشاء الحساب. يرجى المحاولة مرة أخرى أو التحقق من البيانات.');
        setLoading(false);
        return;
      }
      window.location.assign(safeNext || '/dashboard');
    } catch (e) {
      // AuthContext.signup throws the server's specific message (duplicate
      // email, rate limit, ...); show it instead of a generic failure.
      setError(
        e instanceof Error && e.message
          ? e.message
          : 'حدث خطأ غير متوقع أثناء إنشاء الحساب. يرجى إعادة المحاولة.',
      );
      setLoading(false);
    }
  };

  return {
    name,
    setName,
    email,
    setEmail,
    studentPhone,
    setStudentPhone,
    parentPhone,
    setParentPhone,
    gradeId,
    setGradeId,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    error,
    loading,
    handleSubmit,
  };
}
