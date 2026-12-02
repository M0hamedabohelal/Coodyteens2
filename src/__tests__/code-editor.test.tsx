// @vitest-environment jsdom
import { UniversalCodeEditor } from '@/features/programming/components/editor/UniversalCodeEditor';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

afterEach(() => {
  cleanup();
});

describe('UniversalCodeEditor (code editor wrapper)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const editorTextarea = () =>
    screen.getByPlaceholderText(/Write .* code here\.\.\./) as HTMLTextAreaElement;

  it('renders the initial code for the initial language', () => {
    render(
      <UniversalCodeEditor
        initialLanguage="python"
        initialCode="print('hello')"
        storageKey="c3-renders"
      />,
    );

    expect(editorTextarea().value).toBe("print('hello')");
  });

  it('typing in the editor updates the code', () => {
    render(
      <UniversalCodeEditor
        initialLanguage="python"
        initialCode="print('hello')"
        storageKey="c3-typing"
      />,
    );

    fireEvent.change(editorTextarea(), { target: { value: "print('bye')" } });
    expect(editorTextarea().value).toBe("print('bye')");
  });

  it('switching languages keeps each language code separate', () => {
    render(
      <UniversalCodeEditor
        initialLanguage="python"
        initialCode="print('hello')"
        storageKey="c3-switch"
      />,
    );

    fireEvent.change(editorTextarea(), { target: { value: 'x = 1' } });
    fireEvent.click(screen.getByRole('button', { name: 'JavaScript' }));
    // JavaScript starts from its (empty) default code.
    expect(editorTextarea().value).toBe('');
    expect(editorTextarea().placeholder).toBe('Write JavaScript code here...');

    fireEvent.click(screen.getByRole('button', { name: 'Python' }));
    expect(editorTextarea().value).toBe('x = 1');
  });

  it('restores code previously saved in localStorage instead of the initial code', () => {
    localStorage.setItem('codyteens_editor_c3-restore_python', 'saved = True');
    render(
      <UniversalCodeEditor
        initialLanguage="python"
        initialCode="print('hello')"
        storageKey="c3-restore"
      />,
    );

    expect(editorTextarea().value).toBe('saved = True');
  });
});
