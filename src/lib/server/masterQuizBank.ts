/**
 * Master Quiz Bank (Server-Side Only)
 * Contains the verified correct answer indices and explanations.
 * Evaluated strictly on the server to prevent answer leakage in client bundles (Resolves P0-B).
 */
export interface QuestionAnswerRecord {
  correctOptionIndex: number;
  explanation: string;
}

export const MASTER_QUIZ_BANK: Record<string, QuestionAnswerRecord> = {
  "g1-q1-1": {
    "correctOptionIndex": 0,
    "explanation": "نظام التشغيل هو الوسيط الذي يتحكم بالعتاد ويوفر بيئة لتشغيل سائر البرامج والتطبيقات."
  },
  "g1-q1-2": {
    "correctOptionIndex": 0,
    "explanation": "توزيعات لينكس توفر شفرة المصدر مجاناً للمطورين والمستخدمين للتعديل وإعادة التوزيع."
  },
  "g1-q1-3": {
    "correctOptionIndex": 0,
    "explanation": "البرمجيات الحرة ومفتوحة المصدر تمنح المستخدمين حرية فحص وتعديل وتطوير الكود البرمجي الأصلي."
  },
  "g1-q1-4": {
    "correctOptionIndex": 0,
    "explanation": "امتداد الملف هو ما يحدد صيغته ونوعه والبرنامج الافتراضي للتعامل معه."
  },
  "g1-q1-4b": {
    "correctOptionIndex": 0,
    "explanation": "التخزين السحابي يوفر الأمان وإمكانية الوصول من أجهزة متعددة وتسهيل التعاون الدراسي."
  },
  "g1-q1-5": {
    "correctOptionIndex": 0,
    "explanation": "برنامج GIMP هو البديل المفتوح المصدر والمجاني الرائد لتحرير وتصميم الصور ومعالجتها."
  },
  "g1-q1-6": {
    "correctOptionIndex": 0,
    "explanation": "الشبكة المحلية LAN تغطي مساحة جغرافية محدودة كغرفة أو مبنى مدرسة."
  },
  "g1-u1-ex-1": {
    "correctOptionIndex": 0,
    "explanation": "البرمجيات مفتوحة المصدر تنشر الكود المصدري مجاناً للجميع."
  },
  "g1-u1-ex-2": {
    "correctOptionIndex": 0,
    "explanation": "المشاركة عبر الشبكة المحلية تسهل تبادل المواد التعليمية والتعاون بين الطلاب والمعلم."
  },
  "g1-q2-1": {
    "correctOptionIndex": 0,
    "explanation": "الخطوة الأولى الحتمية هي تحديد المدخلات والمخرجات وعمليات المعالجة المطلوبة بدقة."
  },
  "g1-q2-2": {
    "correctOptionIndex": 0,
    "explanation": "متوازي الأضلاع يُستخدم لعمليات الإدخال (Input / Read) والإخراج (Output / Print)."
  },
  "g1-q2-3": {
    "correctOptionIndex": 0,
    "explanation": "شكل المعين يحتوي على سؤال شرطي يخرج منه مساران (نعم Yes / لا No)."
  },
  "g1-q2-4": {
    "correctOptionIndex": 0,
    "explanation": "العداد يزيد أو ينقص بقيمة محددة في كل دورة ليضمن إنهاء الحلقة عند تحقق شرط التوقف."
  },
  "g1-u2-ex-1": {
    "correctOptionIndex": 0,
    "explanation": "يتم فحص الشرط للأعداد 1 و 2 و 3 وتنفذ الحلقة، ثم يُفحص عند القيمة 4 فيفشل ويخرج البرنامج."
  },
  "g1-q3-1": {
    "correctOptionIndex": 0,
    "explanation": "لغة HTML (HyperText Markup Language) هي لغة التوصيف القياسية لهيكلة صفحات الويب."
  },
  "g1-q3-2": {
    "correctOptionIndex": 0,
    "explanation": "وسم body هو الذي يحتوي على كافة العناصر والمحتويات المرئية للمستخدم في المتصفح."
  },
  "g1-q3-3": {
    "correctOptionIndex": 0,
    "explanation": "الخاصية src (source) تحدد مسار ملف الصورة المراد عرضه."
  },
  "g1-q3-4": {
    "correctOptionIndex": 0,
    "explanation": "النوع password يُخفي الحروف المدخلة ويستبدلها بنقاط أو نجوم لحماية الخصوصية."
  },
  "g1-u3-ex-1": {
    "correctOptionIndex": 0,
    "explanation": "الوسم <a> مع الخاصية href هو الوسم القياسي للروابط التشعبية."
  },
  "g1-q4-1": {
    "correctOptionIndex": 0,
    "explanation": "التصيد الاحتيالي هو وسيلة خداع شائعة لمحاولة استدراج المستخدم للإفصاح عن بياناته السرية."
  },
  "g1-q4-2": {
    "correctOptionIndex": 0,
    "explanation": "استخدام كلمات مرور قوية وحماية الخصوصية من أهم ركائز الأمان الرقمي."
  },
  "g1-q4-3": {
    "correctOptionIndex": 0,
    "explanation": "الملكية الفكرية تحمي حقوق المبرمجين والمؤلفين وتمنع التعدي أو الاستخدام غير القانوني."
  },
  "g1-q4-4": {
    "correctOptionIndex": 0,
    "explanation": "الذكاء الاصطناعي أداة تمكينية يجب استخدامها بمسؤولية لدعم التعلم والتفكير النقدي."
  },
  "g1-u4-ex-1": {
    "correctOptionIndex": 0,
    "explanation": "النسخ الاحتياطي المنتظم يضمن استرجاع البيانات بأمان عند حدوث أي عطل طارئ."
  },
  "g1-cum-u1-q-1": {
    "correctOptionIndex": 0,
    "explanation": "توزيعة Ubuntu Linux نظام تشغيل مفتوح المصدر، وبرنامج GIMP محرر صور مجاني ومفتوح المصدر."
  },
  "g1-cum-u1-q-2": {
    "correctOptionIndex": 0,
    "explanation": "الشبكة المحلية LAN تسهل مشاركة الملفات داخل المعمل، والتخزين السحابي يضمن وجود نسخة احتياطية يمكن الوصول إليها عن بعد."
  },
  "g1-cum-u1-q-3": {
    "correctOptionIndex": 0,
    "explanation": "البرمجيات حرة ومفتوحة المصدر تتيح للمستخدمين فحص الكود المصدري وتعديله ومشاركته بحرية."
  },
  "g1-cum1-q-1": {
    "correctOptionIndex": 0,
    "explanation": "متوازي الأضلاع هو الرمز المخصص لعمليات الإدخال والإخراج."
  },
  "g1-cum1-q-2": {
    "correctOptionIndex": 0,
    "explanation": "توزيعة أوبونتو مبنية على نواة لينكس المفتوحة المصدر بالكامل."
  },
  "g1-cum1-q-3": {
    "correctOptionIndex": 0,
    "explanation": "رمز المعين يحتوي على المقارنة الشرطية (مثلاً Degree >= 50)."
  },
  "g1-cum-u3-q-1": {
    "correctOptionIndex": 0,
    "explanation": "وسم <h1> للعناوين الرئيسية، و <img src> للصور، و <a href> للروابط التشعبية داخل <body>."
  },
  "g1-cum-u3-q-2": {
    "correctOptionIndex": 0,
    "explanation": "وسم <form> يجمع بيانات الإدخال، والنوع password يحمي كلمة المرور بإخفاء أحرفها أثناء الكتابة."
  },
  "g1-cum-u3-q-3": {
    "correctOptionIndex": 0,
    "explanation": "صفحة الويب التفاعلية تستقبل مدخلات المستخدم وتتفاعل معها، بخلاف الصفحة الساكنة ذات المحتوى الثابت."
  },
  "g1-cumf-q-1": {
    "correctOptionIndex": 0,
    "explanation": "الوسم <p> يرمز للفقرة (Paragraph) في HTML."
  },
  "g1-cumf-q-2": {
    "correctOptionIndex": 0,
    "explanation": "كلمة المرور القوية والمصادقة الثنائية هي خط الدفاع الأول ضد التهديدات الإلكترونية."
  },
  "g1-cumf-q-3": {
    "correctOptionIndex": 0,
    "explanation": "التحقق من اسم النطاق الرسمي وبروتوكول HTTPS المشفر يحمي المستخدم من روابط التصيد الاحتيالي المزيفة."
  },
  "q-u1-l1-1": {
    "correctOptionIndex": 1,
    "explanation": "البيانات هي المادة الخام، بينما المعلومات هي البيانات بعد خضوعها للمعالجة والتنظيم لتصبح ذات فائدة لاتخاذ القرارات."
  },
  "q-u1-l1-2": {
    "correctOptionIndex": 0,
    "explanation": "يتكون نظام المعلومات المتكامل من خمسة أركان: الأجهزة (Hardware)، البرمجيات (Software)، البيانات (Data)، المستخدمون (People)، والإجراءات (Procedures)."
  },
  "q-u1-l1-3": {
    "correctOptionIndex": 1,
    "explanation": "التخزين السحابي يحفظ البيانات على خوادم بعيدة مدارة ومحمية تتيح المزامنة والوصول الفوري عبر الإنترنت."
  },
  "q-u1-l2-1": {
    "correctOptionIndex": 1,
    "explanation": "تتبع المعالجات الحديثة دورة (الجلب - فك التشفير - التنفيذ) لاستيعاب وتطبيق أوامر البرنامج بدقة متناهية."
  },
  "q-u1-l2-2": {
    "correctOptionIndex": 1,
    "explanation": "تعمل الـ Cache Memory كذاكرة وسيطة سريعة للغاية تسد الفجوة في السرعة بين المعالج والذاكرة العشوائية RAM."
  },
  "q-u1-l3-1": {
    "correctOptionIndex": 1,
    "explanation": "النواة (Kernel) هي القلب البرمجي لنظام التشغيل، تدير الوصول المباشر للذاكرة والمعالج والأجهزة الملحقة."
  },
  "q-u1-l4-1": {
    "correctOptionIndex": 0,
    "explanation": "ثالوث CIA هو المعيار العالمي للأمن: السرية (عدم اطلاع غير المصرح لهم)، التكامل والنزاهة (عدم التلاعب بالبيانات)، والتوافر (إتاحتها للمصرح لهم عند الحاجة)."
  },
  "q-u1-l4-2": {
    "correctOptionIndex": 1,
    "explanation": "المصادقة الثنائية تتطلب شيئاً تعرفه (كلمة المرور) وشيئاً تملكه (رمز في الهاتف)، مما يحبط معظم محاولات الاختراق."
  },
  "exam-u1-q1": {
    "correctOptionIndex": 2,
    "explanation": "البيانات (Data) هي المدخلات الخام، وبعد معالجتها وتنظيمها نصل إلى المعلومات (Information)."
  },
  "exam-u1-q2": {
    "correctOptionIndex": 0,
    "explanation": "تقوم وحدة الحساب والمنطق (Arithmetic Logic Unit) بتنفيذ جميع العمليات الرياضية مثل الجمع والمقارنات المنطقية."
  },
  "exam-u1-q3": {
    "correctOptionIndex": 1,
    "explanation": "الذاكرة المتطايرة تفقد بياناتها بمجرد فصل مصدر الطاقة الكهربائية عنها."
  },
  "exam-u1-q4": {
    "correctOptionIndex": 1,
    "explanation": "التصيد الاحتيالي (Phishing) هو أسلوب هندسة اجتماعية يعتمد على رسائل وروابط مزيفة لسرقة بيانات الدخول الحساسة."
  },
  "exam-u1-q5": {
    "correctOptionIndex": 0,
    "explanation": "يدير نظام التشغيل تخصيص واسترجاع الذاكرة ويضمن عزل البرامج عن بعضها لحماية النظام من الانهيار."
  },
  "q-u2-l1-1": {
    "correctOptionIndex": 1,
    "explanation": "التجريد يعني إبراز الجوانب الجوهرية للحل وتجاهل التفاصيل الهامشية التي تزيد من التعقيد."
  },
  "q-u2-l2-1": {
    "correctOptionIndex": 1,
    "explanation": "يُستخدم شكل المعين لتمثيل الشرط أو القرار، ويكون له مخرجان عادة (نعم / لا أو صواب / خطأ)."
  },
  "q-u2-l2-2": {
    "correctOptionIndex": 0,
    "explanation": "متوازي الأضلاع مخصص لبيان قراءة مدخل أو طباعة مخرج للمستخدم."
  },
  "q-u2-l3-1": {
    "correctOptionIndex": 1,
    "explanation": "الخوارزمية الدقيقة تمتاز بالوضوح والقابلية للتحقق وانتهاء خطواتها لتحقيق النتيجة المطلوبة."
  },
  "q-u2-l4-1": {
    "correctOptionIndex": 1,
    "explanation": "الخطأ المنطقي يسمح للبرنامج بالعمل لكن ينتج عنه حساب أو سلوك خاطئ بسبب خلل في معادلة أو ترتيب الخطوات."
  },
  "exam-u2-q1": {
    "correctOptionIndex": 1,
    "explanation": "الرمز البيضاوي يمثل بداية (Start) ونهاية (End) أي خريطة تدفق قياسية."
  },
  "exam-u2-q2": {
    "correctOptionIndex": 1,
    "explanation": "يساعد جدول التتبع في فحص قيم المتغيرات سطراً بسطر لمعرفة أين انحرف البرنامج عن المسار المتوقع."
  },
  "exam-u2-q3": {
    "correctOptionIndex": 1,
    "explanation": "الشرط الأول X > 3 صواب (5 > 3)، لكن الشرط الثاني Y < 8 خطأ (10 ليست أصغر من 8). معامل AND يتطلب صواب الطرفين معاً، لذلك الناتج النهائي False."
  },
  "exam-u2-q4": {
    "correctOptionIndex": 0,
    "explanation": "التفكيك Decomposition هو تجزئة المعضلة الكبيرة لأجزاء أسهل يمكن إدارتها وفهمها وحلها بشكل منفصل."
  },
  "exam-u2-q5": {
    "correctOptionIndex": 0,
    "explanation": "المستطيل يُستخدم دائماً للتعبير عن عمليات المعالجة والحساب والإسناد."
  },
  "q-u3-l1-1": {
    "correctOptionIndex": 1,
    "explanation": "الصف (السجل Record) يمثل كياناً واحداً متكاملاً (مثل بيانات طالب معين)، بينما العمود يمثل حقلاً أو صفة."
  },
  "q-u3-l2-1": {
    "correctOptionIndex": 1,
    "explanation": "المفتاح الأساسي يُميز كل سجل تمييزاً فريداً ومطلقاً ولا يجوز أن يقبل قيماً متكررة أو فارغة."
  },
  "q-u3-l3-1": {
    "correctOptionIndex": 1,
    "explanation": "جملة WHERE تستخدم لتحديد الشروط التي يجب أن تحققها السجلات المسترجعة من الجدول."
  },
  "q-u3-l4-1": {
    "correctOptionIndex": 0,
    "explanation": "تضمن النزاهة المرجعية اتساق العلاقات بين الجداول ومنع الإدخالات غير المترابطة أو اليتيمة."
  },
  "exam-u3-q1": {
    "correctOptionIndex": 1,
    "explanation": "الأسماء وتواريخ الميلاد والعناوين قد تتكرر بين الطلاب، بينما الكود المدرسي أو الرقم القومي فريد ولا يتكرر."
  },
  "exam-u3-q2": {
    "correctOptionIndex": 2,
    "explanation": "المعلم يدرّس لعدة طلاب، والطلاب يدرّس لهم عدة معلمين، فهي علاقة أطراف بأطراف (متعدد إلى متعدد)."
  },
  "exam-u3-q3": {
    "correctOptionIndex": 1,
    "explanation": "يقوم الاستعلام بجلب حقل Name فقط للطلاب الذين يحققون الشرطين معاً (الصف العاشر والقاهرة)."
  },
  "exam-u3-q4": {
    "correctOptionIndex": 0,
    "explanation": "يمثل العمود صفة محددة أو حقلاً (Field) مثل: العمر، الهاتف، البريد الإلكتروني."
  },
  "exam-u3-q5": {
    "correctOptionIndex": 1,
    "explanation": "أمر DROP TABLE يقوم بإزالة الجدول كلياً مع هيكله وسجلاته من قاعدة البيانات."
  },
  "q-u4-l1-1": {
    "correctOptionIndex": 0,
    "explanation": "يعمل نظام DNS كدليل هاتف رقمي يحول الأسماء النصية لمواقع الويب إلى عناوين IP الرقمية للوصول إليها."
  },
  "q-u4-l2-1": {
    "correctOptionIndex": 0,
    "explanation": "لغة CSS مسؤولة عن الجانب الجمالي والتنسيقي لصفحات الويب، بينما HTML تحدد الهيكل والبنية."
  },
  "q-u4-l3-1": {
    "correctOptionIndex": 0,
    "explanation": "تطبيقات الويب الجاهزة للمستخدم النهائي دون الحاجة لإدارة البنية تندرج تحت نموذج SaaS."
  },
  "q-u4-l4-1": {
    "correctOptionIndex": 0,
    "explanation": "يعتمد التعلم الآلي على استنتاج القواعد والأنماط من كميات ضخمة من البيانات بدلاً من كتابة كل قاعدة يدوياً."
  },
  "exam-u4-q1": {
    "correctOptionIndex": 0,
    "explanation": "بروتوكول HTTPS يشفر حركة البيانات بين المتصفح والخادم باستخدام طبقة أمان SSL/TLS."
  },
  "exam-u4-q2": {
    "correctOptionIndex": 0,
    "explanation": "شبكة LAN تغطي مساحة جغرافية محددة مثل مدرسة، شركة، أو منزل."
  },
  "exam-u4-q3": {
    "correctOptionIndex": 0,
    "explanation": "التحيز في بيانات التدريب ينعكس مباشرة في تنبؤات وأحكام الذكاء الاصطناعي، مما يتطلب مراجعة وضوابط أخلاقية صارمة."
  },
  "exam-u4-q4": {
    "correctOptionIndex": 0,
    "explanation": "عنوان MAC محفور في عتاد بطاقة الشبكة ويمثل الهوية الفيزيائية الثابتة للجهاز على الشبكة المحلية."
  },
  "exam-u4-q5": {
    "correctOptionIndex": 0,
    "explanation": "تمنح الحوسبة السحابية مرونة وقابلية توسع فورية للموارد الرقمية عبر شبكة الإنترنت."
  },
  "cum-q-1": {
    "correctOptionIndex": 0,
    "explanation": "التفكيك مع خرائط التدفق يقدم رؤية واضحة لحل المسألة قبل الانتقال لكتابة الكود الفعلي."
  },
  "cum-q-2": {
    "correctOptionIndex": 0,
    "explanation": "السرية تعني منع الوصول غير المصرح به للمعلومات والبيانات الحساسة."
  },
  "cum-q-3": {
    "correctOptionIndex": 0,
    "explanation": "فحص الشروط التكرارية يتم دائماً داخل شكل المعين Decision لاتخاذ قرار الاستمرار أو الخروج."
  },
  "cum-q-4": {
    "correctOptionIndex": 0,
    "explanation": "الـ RAM هي مساحة العمل الفورية للمعالج أثناء تشغيل التطبيقات."
  },
  "cum-q-5": {
    "correctOptionIndex": 0,
    "explanation": "أخطاء الصياغة Syntax تخرق القواعد النحوية للغة وتوقف البرنامج فوراً قبل التشغيل."
  },
  "cum3-q-1": {
    "correctOptionIndex": 0,
    "explanation": "تخزين البيانات في قواعد بيانات علائقية وتطبيق الخوارزميات المنطقية عليها يمثلان الركيزتين لأي نظام برمجي ناجح."
  },
  "cum3-q-2": {
    "correctOptionIndex": 0,
    "explanation": "المفتاح الأجنبي يمثل حلقة الوصل التي تنشئ العلاقة وتحافظ على النزاهة المرجعية بين الجداول."
  },
  "cum3-q-3": {
    "correctOptionIndex": 0,
    "explanation": "في أسوأ الحالات للبحث الخطي نمر على جميع العناصر واحداً تلو الآخر حتى النهاية."
  },
  "cum3-q-4": {
    "correctOptionIndex": 0,
    "explanation": "جملة UPDATE تُستخدم لتعديل وتحديث قيم الحقول في السجلات الموجودة مسبقاً."
  },
  "cum3-q-5": {
    "correctOptionIndex": 0,
    "explanation": "التشفير بالمفتاح السري المشترك (المتماثل) ذو تعقيد حسابي أقل بكثير مقارنة بزوج المفاتيح العام والخاص."
  },
  "cum4-q-1": {
    "correctOptionIndex": 0,
    "explanation": "هذا السيناريو يربط بين جميع وحدات المنهج: الشبكات والبروتوكولات (الوحدة 4)، قواعد البيانات (الوحدة 3)، الخوارزميات (الوحدة 2)، وأمن وسرية البيانات (الوحدة 1)."
  },
  "cum4-q-2": {
    "correctOptionIndex": 0,
    "explanation": "صُمم IPv6 لمعالجة نفاد مساحة عناوين IPv4 المحدودة بـ 32 بت."
  },
  "cum4-q-3": {
    "correctOptionIndex": 0,
    "explanation": "الذكاء الاصطناعي التوليدي قادر على توليد نصوص وشروحات وشفرات برمجية ذكية تتفاعل مع احتياجات المتعلم."
  },
  "cum4-q-4": {
    "correctOptionIndex": 0,
    "explanation": "الترتيب الفقاعي يمر مراراً على القائمة ويقارن الأزواج المتجاورة حتى تطفو العناصر الأكبر إلى النهاية كفقاعات الهواء."
  },
  "cum4-q-5": {
    "correctOptionIndex": 0,
    "explanation": "سجلات المعالج الداخلية هي الأسرع على الإطلاق تليها ذاكرة Cache ثم RAM وأخيراً وسائط التخزين الثانوية SSD/HDD."
  },
  "q-py-1-1": {
    "correctOptionIndex": 1,
    "explanation": "الأرقام ذات الفواصل العشرية تتبع الفئة float في Python."
  },
  "q-py-1-2": {
    "correctOptionIndex": 1,
    "explanation": "علامة الجمع بين النصوص تقوم بدمج السلسلتين (Concatenation) فيصبح الناتج \"1020\"."
  },
  "q-py-1-3": {
    "correctOptionIndex": 2,
    "explanation": "لا يجوز لاسم المتغير أن يبدأ برقم، لذلك 2nd_exam غير صالح ويسبب خطأ نحوياً."
  },
  "cum-py-1-1": {
    "correctOptionIndex": 1,
    "explanation": "معامل القسمة المزدوج // يقوم بالقسمة الصحيحة وحذف الكسور (Floor Division)، فالناتج هو 3."
  },
  "cum-py-1-2": {
    "correctOptionIndex": 1,
    "explanation": "ضرب النص في رقم صحيح يؤدي إلى تكرار النص، فـ \"50\" مكررة 3 مرات تنتج \"505050\"."
  },
  "q-py-2-1": {
    "correctOptionIndex": 1,
    "explanation": "في Python تُستخدم كلمة elif المدمجة بديلاً عن else if."
  },
  "q-py-2-2": {
    "correctOptionIndex": 0,
    "explanation": "الشرط الأول 5 > 2 صحيح (True). الشرط الثاني 3 == 4 خطأ، ونفيه not ينتج True. وبما أن الطرفين True مع and، فالناتج النهائي True."
  },
  "cum-py-2-1": {
    "correctOptionIndex": 0,
    "explanation": "تحويل النص إلى عدد عبر int(\"100\") يعطي 100، وهو أكبر من 50، فيتحقق الشرط ويطبع \"أكبر\"."
  },
  "cum-py-2-2": {
    "correctOptionIndex": 0,
    "explanation": "المقارنة الشرطية تتطلب معامل المساواة ==، بينما = هو معامل إسناد قيمة."
  },
  "q-py-3-1": {
    "correctOptionIndex": 1,
    "explanation": "دالة range(1, 6) تبدأ من 1 وتتوقف قبل 6، فتمر على (1, 2, 3, 4, 5) أي 5 دورات."
  },
  "q-py-3-2": {
    "correctOptionIndex": 1,
    "explanation": "إذا ظل الشرط True دائماً، يستمر التكرار بلا نهاية ويستهلك موارد المعالج حتى يتم إيقافه يدوياً."
  },
  "cum-py-3-1": {
    "correctOptionIndex": 1,
    "explanation": "العناصر الأكبر من 15 هي 20 و 30 (عنصران)، فيزداد العداد مرتين وتصبح قيمته 2."
  },
  "cum-py-3-2": {
    "correctOptionIndex": 1,
    "explanation": "أمر break مصمم لقطع التكرار فوراً والخروج من الحلقة."
  },
  "q-py-4-1": {
    "correctOptionIndex": 1,
    "explanation": "تُعرَّف الدوال في Python باستخدام الكلمة المفتاحية def."
  },
  "q-py-4-2": {
    "correctOptionIndex": 2,
    "explanation": "إذا لم ترجع الدالة قيمة بـ return، فإنها تُرجع القيمة الخاصة None ضمنياً."
  },
  "cum-py-4-1": {
    "correctOptionIndex": 1,
    "explanation": "باقي قسمة 7 على 2 هو 1 (لا يساوي صفر)، فيتجاوز شرط if وينفذ return \"فردي\"."
  },
  "cum-py-4-2": {
    "correctOptionIndex": 0,
    "explanation": "تراكم القيم يتم بجمع القيمة الحالية إلى الإجمالي باستخدام total += i."
  },
  "q-py-5-1": {
    "correctOptionIndex": 1,
    "explanation": "الفهرس 0 هو العنصر الأول (10)، بينما الفهرس 1 هو العنصر الثاني (20)."
  },
  "q-py-5-2": {
    "correctOptionIndex": 1,
    "explanation": "تُستخدم دالة append() لإلحاق العناصر بنهاية القوائم في Python."
  },
  "cum-py-5-1": {
    "correctOptionIndex": 2,
    "explanation": "هذه خوارزمية البحث عن القيمة الكبرى (Maximum Value) وتُرجع 95."
  },
  "cum-py-5-2": {
    "correctOptionIndex": 0,
    "explanation": "في القواميس، يتم الوصول والتعديل عبر الأقواس المربعة والمفتاح: student[\"phone\"] = \"0111\"."
  },
  "q-js-1-1": {
    "correctOptionIndex": 1,
    "explanation": "الكلمة المفتاحية const تنشئ ثابتاً غير قابل لإعادة الإسناد."
  },
  "cum-js-1-1": {
    "correctOptionIndex": 0,
    "explanation": "أي قيمة محاطة بعلامات تنصيص تكون من نوع string."
  },
  "q-js-2-1": {
    "correctOptionIndex": 1,
    "explanation": "المعامل === يفحص القيمة والنوع معاً؛ وبما أن أحدهما رقم والآخر نص، فالناتج false."
  },
  "cum-js-2-1": {
    "correctOptionIndex": 0,
    "explanation": "كلا الشرطين صحيحان، لذا ينفذ أمر الطباعة ويظهر \"نعم\"."
  },
  "q-js-3-1": {
    "correctOptionIndex": 0,
    "explanation": "الصيغة (x) => x * x هي الصياغة الصحيحة للدالة السهمية مع الإرجاع الضمني."
  },
  "cum-js-3-1": {
    "correctOptionIndex": 0,
    "explanation": "بما أن 45 أصغر من 50، فالشرط ينتج false."
  }
};

export function evaluateQuizSubmission(
  answers: Record<string, number>,
  allowedQuestionIds?: string[],
  passingScorePercentage: number = 60
): {
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  passingScorePercentage: number;
  explanations: Record<string, { correctOptionIndex?: number; explanation?: string; isCorrect: boolean }>;
} {
  const targetQuestionIds =
    allowedQuestionIds && allowedQuestionIds.length > 0
      ? allowedQuestionIds
      : Object.keys(answers);
  const totalQuestions = targetQuestionIds.length;
  let score = 0;
  const explanations: Record<string, { correctOptionIndex?: number; explanation?: string; isCorrect: boolean }> = {};

  for (const qId of targetQuestionIds) {
    const master = MASTER_QUIZ_BANK[qId];
    const studentChoice = answers[qId];
    if (studentChoice === undefined) {
      // Never reveal correct answers or explanations for unanswered questions.
      continue;
    }
    if (master) {
      const isCorrect = studentChoice === master.correctOptionIndex;
      if (isCorrect) score += 1;
      explanations[qId] = {
        correctOptionIndex: master.correctOptionIndex,
        explanation: master.explanation,
        isCorrect,
      };
    } else {
      explanations[qId] = {
        isCorrect: false,
      };
    }
  }

  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const passed = percentage >= passingScorePercentage;

  return {
    score,
    totalQuestions,
    percentage,
    passed,
    passingScorePercentage,
    explanations,
  };
}
