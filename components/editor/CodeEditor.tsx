'use client';

// Worker type definitions for autocomplete
const WORKER_TYPES = `
declare const __worker: {
  move(nodeId: string): Promise<void>;
  harvest(): void;
  deposit(): void;
  findPath(from: string, to: string): string[];
  scan(): Array<{ id: string; type: string; resources: number }>;
  repair(nodeId: string): void;
  log(msg: string): void;
  getResources(): { energy: number; ore: number; data: number };
};
`;

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleEditorDidMount(editor: any, monaco: any) {
  try {
    // Monaco editor v5+ changed some API paths — try both
    const tsDefaults =
      monaco?.languages?.typescript?.javascriptDefaults ??
      monaco?.languages?.typescript?.typescriptDefaults;

    if (tsDefaults?.addExtraLib) {
      tsDefaults.addExtraLib(WORKER_TYPES, 'ts:worker-types.d.ts');
    }
  } catch {
    // Best effort — ignore
  }
  void editor;
}

export function CodeEditor({ value, onChange, height = '200px' }: CodeEditorProps) {
  if (typeof window === 'undefined') {
    return (
      <div
        style={{ height, background: 'var(--color-surface)', borderRadius: 8 }}
        className="flex items-center justify-center"
      >
        <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
          Loading editor...
        </span>
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const MonacoEditor = require('@monaco-editor/react').default;

  return (
    <MonacoEditor
      height={height}
      defaultLanguage="javascript"
      value={value}
      onChange={(v: string | undefined) => onChange(v ?? '')}
      onMount={handleEditorDidMount}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontLigatures: true,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        wordWrap: 'on',
        padding: { top: 12, bottom: 12 },
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        scrollbar: {
          verticalScrollbarSize: 6,
          horizontalScrollbarSize: 6,
        },
      }}
    />
  );
}
