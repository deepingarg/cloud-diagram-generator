import React, { useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'

// Simple DSL tokenizer for Monaco language registration
const DSL_LANGUAGE_ID = 'cloudarch-dsl'

function registerDSLLanguage(monaco) {
  // Don't re-register
  if (monaco.languages.getLanguages().some(l => l.id === DSL_LANGUAGE_ID)) return

  monaco.languages.register({ id: DSL_LANGUAGE_ID })

  monaco.languages.setMonarchTokensProvider(DSL_LANGUAGE_ID, {
    keywords: ['group'],
    providers: ['aws', 'gcp', 'azure', 'generic'],
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/->/, 'keyword.operator'],
        [/\[.*?\]/, 'type'],
        [/"[^"]*"/, 'string'],
        [/\{|\}/, 'delimiter.curly'],
        [/\b(group)\b/, 'keyword'],
        [/\b(aws|gcp|azure|generic)\b/, 'type.identifier'],
        [/\b[a-zA-Z_][a-zA-Z0-9_-]*\b/, 'identifier'],
      ],
    },
  })

  monaco.languages.setLanguageConfiguration(DSL_LANGUAGE_ID, {
    comments: { lineComment: '//' },
    brackets: [['{', '}']],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '"', close: '"' },
    ],
    folding: {
      markers: { start: /\{/, end: /\}/ },
    },
  })

  // Completions
  monaco.languages.registerCompletionItemProvider(DSL_LANGUAGE_ID, {
    provideCompletionItems(model, position) {
      const word = model.getWordUntilPosition(position)
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      }
      const suggestions = [
        // Keywords
        { label: 'group', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'group ${1:id} "${2:Label}" {\n\t$0\n}', insertTextRules: 4, range },
        // Providers
        ...['ec2','lambda','s3','rds','dynamodb','elasticache','sqs','sns','alb','cloudfront','route53','eks','ecs','apigateway','kinesis','glue','redshift'].map(s => ({
          label: `aws.${s}`, kind: monaco.languages.CompletionItemKind.Function,
          insertText: `aws.${s} \${1:id} "\${2:${s}}"`, insertTextRules: 4, range,
        })),
        ...['gke','cloudrun','functions','cloudsql','firestore','bigquery','pubsub','dataflow','storage','vertexai'].map(s => ({
          label: `gcp.${s}`, kind: monaco.languages.CompletionItemKind.Function,
          insertText: `gcp.${s} \${1:id} "\${2:${s}}"`, insertTextRules: 4, range,
        })),
        ...['aks','functions','appservice','sqldb','cosmos','blob','servicebus','eventhub','frontdoor','apim','keyvault'].map(s => ({
          label: `azure.${s}`, kind: monaco.languages.CompletionItemKind.Function,
          insertText: `azure.${s} \${1:id} "\${2:${s}}"`, insertTextRules: 4, range,
        })),
        ...['server','database','cache','queue','api','cdn','dns','user','mobile','gateway','container','k8s','function','monitor','auth','ml'].map(s => ({
          label: `generic.${s}`, kind: monaco.languages.CompletionItemKind.Function,
          insertText: `generic.${s} \${1:id} "\${2:${s}}"`, insertTextRules: 4, range,
        })),
      ]
      return { suggestions }
    },
  })
}

const MONACO_THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '4b5563', fontStyle: 'italic' },
    { token: 'keyword', foreground: '818cf8', fontStyle: 'bold' },
    { token: 'keyword.operator', foreground: '6366f1' },
    { token: 'type', foreground: 'f59e0b' },
    { token: 'type.identifier', foreground: '34d399', fontStyle: 'bold' },
    { token: 'string', foreground: 'a3e635' },
    { token: 'identifier', foreground: 'e2e8f0' },
    { token: 'delimiter.curly', foreground: '64748b' },
  ],
  colors: {
    'editor.background': '#0f1117',
    'editor.foreground': '#e2e8f0',
    'editorLineNumber.foreground': '#374151',
    'editorLineNumber.activeForeground': '#6b7280',
    'editor.lineHighlightBackground': '#1a1d2780',
    'editorCursor.foreground': '#6366f1',
    'editor.selectionBackground': '#6366f130',
    'editor.inactiveSelectionBackground': '#6366f118',
    'editorBracketMatch.background': '#6366f120',
    'editorBracketMatch.border': '#6366f180',
    'editorWidget.background': '#1a1d27',
    'editorWidget.border': '#363a50',
    'editorSuggestWidget.background': '#1a1d27',
    'editorSuggestWidget.border': '#363a50',
    'editorSuggestWidget.selectedBackground': '#252836',
    'scrollbarSlider.background': '#363a5060',
    'scrollbarSlider.hoverBackground': '#454a6560',
  },
}

export default function DSLEditor({ value, onChange }) {
  const editorRef = useRef(null)

  function handleEditorWillMount(monaco) {
    monaco.editor.defineTheme('cloudarch-dark', MONACO_THEME)
    registerDSLLanguage(monaco)
  }

  function handleEditorDidMount(editor) {
    editorRef.current = editor
  }

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Editor
        height="100%"
        language={DSL_LANGUAGE_ID}
        theme="cloudarch-dark"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        beforeMount={handleEditorWillMount}
        onMount={handleEditorDidMount}
        options={{
          fontSize: 13,
          lineHeight: 22,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, monospace",
          fontLigatures: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          suggestOnTriggerCharacters: true,
          quickSuggestions: { other: true, comments: false, strings: false },
          lineNumbers: 'on',
          glyphMargin: false,
          folding: true,
          renderLineHighlight: 'line',
          scrollbar: { vertical: 'auto', horizontal: 'auto' },
          padding: { top: 12, bottom: 12 },
          bracketPairColorization: { enabled: true },
        }}
      />
    </div>
  )
}
