import { useReducer } from 'react';
import { Lesson, Unit } from '@/shared/types';

export interface DeleteTarget {
  type: 'unit' | 'lesson';
  id: string;
  title: string;
}

interface DialogsState {
  unitModalOpen: boolean;
  editingUnit: Unit | null;
  lessonModalOpen: boolean;
  editingLesson: Lesson | null;
  targetUnitForLesson: Unit | null;
  deleteConfirm: DeleteTarget | null;
}

type DialogsAction =
  | { type: 'open-add-unit' }
  | { type: 'open-edit-unit'; unit: Unit }
  | { type: 'close-unit-modal' }
  | { type: 'unit-saved' }
  | { type: 'open-add-lesson'; unit: Unit }
  | { type: 'open-edit-lesson'; unit: Unit; lesson: Lesson }
  | { type: 'close-lesson-modal' }
  | { type: 'lesson-saved' }
  | { type: 'ask-delete'; target: DeleteTarget }
  | { type: 'close-delete' }
  | { type: 'delete-confirmed' };

const initialState: DialogsState = {
  unitModalOpen: false,
  editingUnit: null,
  lessonModalOpen: false,
  editingLesson: null,
  targetUnitForLesson: null,
  deleteConfirm: null,
};

/**
 * Single state machine for the theoretical-curriculum admin dialogs.
 * Replaces six scattered useState calls; the modals close themselves via
 * onClose after save, so the `*-saved` actions only clear the editing
 * target — exactly like the previous setters did.
 */
function dialogsReducer(state: DialogsState, action: DialogsAction): DialogsState {
  switch (action.type) {
    case 'open-add-unit':
      return { ...state, unitModalOpen: true, editingUnit: null };
    case 'open-edit-unit':
      return { ...state, unitModalOpen: true, editingUnit: action.unit };
    case 'close-unit-modal':
      return { ...state, unitModalOpen: false, editingUnit: null };
    case 'unit-saved':
      return { ...state, editingUnit: null };
    case 'open-add-lesson':
      return {
        ...state,
        lessonModalOpen: true,
        editingLesson: null,
        targetUnitForLesson: action.unit,
      };
    case 'open-edit-lesson':
      return {
        ...state,
        lessonModalOpen: true,
        editingLesson: action.lesson,
        targetUnitForLesson: action.unit,
      };
    case 'close-lesson-modal':
      return {
        ...state,
        lessonModalOpen: false,
        editingLesson: null,
        targetUnitForLesson: null,
      };
    case 'lesson-saved':
      return { ...state, editingLesson: null, targetUnitForLesson: null };
    case 'ask-delete':
      return { ...state, deleteConfirm: action.target };
    case 'close-delete':
      return { ...state, deleteConfirm: null };
    case 'delete-confirmed':
      return { ...state, deleteConfirm: null };
    default:
      return state;
  }
}

export function useAdminTheoreticalDialogs() {
  const [state, dispatch] = useReducer(dialogsReducer, initialState);
  return { ...state, dispatch };
}
