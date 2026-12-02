import type { ProgrammingLanguage } from "@/shared/types";
import { pythonTopic1 } from "./topic-1";
import { pythonTopic2 } from "./topic-2";
import { pythonTopic3 } from "./topic-3";
import { pythonTopic4 } from "./topic-4";
import { pythonTopic5 } from "./topic-5";

export const pythonTrack: ProgrammingLanguage = {
    id: 'python',
    name: 'Python',
    nameAr: 'Python',
    description: 'لغة برمجة عصرية، سهلة التعلم وواسعة الانتشار في علوم البيانات، الذكاء الاصطناعي، وبناء التطبيقات المتقدمة.',
    gradeId: 'grade-2',
    termId: 'all',
    topics: [pythonTopic1, pythonTopic2, pythonTopic3, pythonTopic4, pythonTopic5],
  };
