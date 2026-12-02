import type { ProgrammingLanguage } from '@/shared/types';
import { validateProgrammingData } from './schema';
import { allProgrammingTracks } from './tracks';

export const mockProgrammingLanguages: ProgrammingLanguage[] = allProgrammingTracks;

validateProgrammingData(mockProgrammingLanguages);
