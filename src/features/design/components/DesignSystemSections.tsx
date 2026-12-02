import React from 'react';
import { Avatar, Badge, Button, Card, Input, Select, Skeleton, Switch, Table } from '@/shared/ui';
import { BookOpen, Check, Code2, Sparkles, Trophy } from 'lucide-react';

const TABLE_COLUMNS = [
  { key: 'name', header: 'المادة / المفهوم' },
  { key: 'code', header: 'اللغة' },
  {
    key: 'status',
    header: 'الحالة',
    render: (r: { status: string }) => <Badge variant="success">{r.status}</Badge>,
  },
  { key: 'progress', header: 'النسبة' },
];

const TABLE_DATA = [
  { id: '1', name: 'أساسيات البرمجة والهياكل', code: 'Python', status: 'مكتمل', progress: '100%' },
  { id: '2', name: 'الجمل الشرطية والمنطقية', code: 'Python', status: 'مكتمل', progress: '100%' },
  {
    id: '3',
    name: 'حلقات التكرار (For / While)',
    code: 'Python',
    status: 'قيد التعلم',
    progress: '65%',
  },
];

interface DesignSystemSectionsProps {
  activeTab: string;
  inputText: string;
  onInputTextChange: (val: string) => void;
  selectValue: string;
  onSelectValueChange: (val: string) => void;
  switchChecked: boolean;
  onSwitchCheckedChange: (val: boolean) => void;
}

export const DesignSystemSections: React.FC<DesignSystemSectionsProps> = ({
  activeTab,
  inputText,
  onInputTextChange,
  selectValue,
  onSelectValueChange,
  switchChecked,
  onSwitchCheckedChange,
}) => {
  if (activeTab === 'buttons') {
    return (
      <section className="space-y-8">
        <Card padding="lg">
          <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
            أنواع الأزرار (Button Variants)
          </h3>
          <div className="flex flex-wrap gap-3 items-center">
            <Button variant="primary">زر رئيسي (Primary)</Button>
            <Button variant="secondary">زر ثانوي (Secondary)</Button>
            <Button variant="outline">إطار (Outline)</Button>
            <Button variant="ghost">شفاف (Ghost)</Button>
            <Button variant="danger">تنبيه / خطأ (Danger)</Button>
            <Button variant="accent">طيني (Accent)</Button>
            <Button variant="success">نجاح (Success)</Button>
            <Button variant="primary" loading>
              جاري التحميل...
            </Button>
            <Button variant="primary" disabled>
              معطّل (Disabled)
            </Button>
          </div>
        </Card>

        <Card padding="lg">
          <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
            مقاسات الأزرار (Sizes)
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">صغير (sm - 36px)</Button>
            <Button size="md">متوسط (md - 44px)</Button>
            <Button size="lg">كبير (lg - 52px)</Button>
          </div>
        </Card>
      </section>
    );
  }

  if (activeTab === 'inputs') {
    return (
      <section className="space-y-6">
        <Card padding="lg" className="max-w-2xl">
          <h3 className="text-base font-bold font-heading mb-6 text-[var(--ink)]">
            حقول الإدخال والاختيار (Inputs & Select)
          </h3>
          <div className="space-y-5">
            <Input
              label="الاسم الكامل"
              placeholder="أحمد مصطفى"
              value={inputText}
              onChange={(e) => onInputTextChange(e.target.value)}
              helperText="الاسم كما يظهر في شهادات التقدير"
            />

            <Input
              label="البريد الإلكتروني مع خطأ"
              placeholder="example@domain.com"
              defaultValue="invalid-email"
              error="يرجى إدخال عنوان بريد إلكتروني صالح."
            />

            <Select
              label="المسار العملي المفضل"
              options={[
                { value: 'python', label: 'لغة Python (Python) — المنهج الأساسي' },
                { value: 'js', label: 'لغة JavaScript (JavaScript)' },
                { value: 'html', label: 'تصميم الويب (HTML & CSS)' },
              ]}
              value={selectValue}
              onChange={(e) => onSelectValueChange(e.target.value)}
              helperText="يمكنك تغيير المسار في أي وقت من لوحة التحكم"
            />
          </div>
        </Card>
      </section>
    );
  }

  if (activeTab === 'cards') {
    return (
      <section className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hoverable padding="lg">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-bold font-heading text-lg mb-2">بطاقة تفاعلية (Hoverable)</h3>
            <p className="text-sm text-[var(--ink-muted)]">
              نصف قطر 24px وظل ناعم يرتفع قليلاً عند تمرير المؤشر.
            </p>
          </Card>

          <Card selected padding="lg">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
              <Code2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-bold font-heading text-lg mb-2">بطاقة مختارة (Selected)</h3>
            <p className="text-sm text-[var(--ink-muted)]">
              حد نيلي 2px يوضح أن هذا العنصر محدد حالياً.
            </p>
          </Card>

          <Card padding="lg">
            <div className="w-10 h-10 rounded-xl bg-[var(--gold)]/10 text-[var(--gold-ink)] flex items-center justify-center mb-4">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-bold font-heading text-lg mb-2">بطاقة عادية (Static)</h3>
            <p className="text-sm text-[var(--ink-muted)]">
              سطح ناصع بحدود رقيقة تناسب القراءة والعرض الهادئ.
            </p>
          </Card>
        </div>

        <Card padding="lg">
          <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
            الوسوم (Badges)
          </h3>
          <div className="flex flex-wrap gap-2.5 items-center">
            <Badge variant="neutral">وسم محايد</Badge>
            <Badge variant="primary" icon={<Check className="w-3 h-3" />}>
              معتمد وزارياً
            </Badge>
            <Badge variant="accent">محتوى حصري</Badge>
            <Badge variant="gold" icon={<Sparkles className="w-3 h-3" />}>
              VIP
            </Badge>
            <Badge variant="success">تم الإكمال بنجاح</Badge>
            <Badge variant="danger">انتهت الصلاحية</Badge>
          </div>
        </Card>
      </section>
    );
  }

  if (activeTab === 'tables') {
    return (
      <section className="space-y-6">
        <h3 className="text-base font-bold font-heading mb-2 text-[var(--ink)]">
          الجداول القياسية (Standard Table)
        </h3>
        <Table columns={TABLE_COLUMNS} data={TABLE_DATA} />
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card padding="lg">
        <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
          الصور الرمزية (Avatars)
        </h3>
        <div className="flex items-center gap-4">
          <Avatar name="أحمد مصطفى" size="sm" />
          <Avatar name="أحمد مصطفى" size="md" />
          <Avatar name="أحمد مصطفى" size="lg" />
        </div>
      </Card>

      <Card padding="lg">
        <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
          المفاتيح التبديلية (Switch)
        </h3>
        <div className="space-y-3">
          <Switch
            checked={switchChecked}
            onChange={onSwitchCheckedChange}
            label="تفعيل الإشعارات الصوتية للاختبارات"
          />
          <Switch checked={false} onChange={() => {}} disabled label="مفتاح معطل (Disabled)" />
        </div>
      </Card>

      <Card padding="lg" className="md:col-span-2">
        <h3 className="text-base font-bold font-heading mb-4 text-[var(--ink)]">
          أشرطة التحميل والهياكل (Skeletons)
        </h3>
        <div className="space-y-3 max-w-md">
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="100%" />
          <Skeleton variant="rectangular" height={48} />
        </div>
      </Card>
    </section>
  );
};
