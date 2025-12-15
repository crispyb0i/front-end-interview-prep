import type { ReactNode } from 'react'
import type { ExerciseCodeSnippet, ExerciseGuideModel, ExerciseSourceFile } from './types'
import { CodeBlock } from './CodeBlock'

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  return (
    <details
      className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-700"
      open={defaultOpen}
    >
      <summary className="cursor-pointer select-none font-medium">{title}</summary>
      <div className="mt-3 space-y-2">{children}</div>
    </details>
  )
}

function CodeSnippets({ items }: { items: ExerciseCodeSnippet[] }) {
  return (
    <div className="space-y-4">
      {items.map((s) => (
        <div key={s.title} className="space-y-2">
          <div className="flex items-baseline justify-between gap-3">
            <div className="font-medium text-zinc-800">{s.title}</div>
            {s.language ? <div className="text-xs text-zinc-500">{s.language}</div> : null}
          </div>
          {s.explanation ? <div className="text-sm text-zinc-700">{s.explanation}</div> : null}
          <CodeBlock code={s.code} language={s.language} />
        </div>
      ))}
    </div>
  )
}

function SourceFiles({ items }: { items: ExerciseSourceFile[] }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details
          key={f.title}
          className="rounded-md border border-zinc-200 bg-white"
        >
          <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium text-zinc-800">
            {f.title}
          </summary>
          <div className="space-y-3 px-3 pb-3">
            <div className="text-sm text-zinc-700">{f.description}</div>
            <CodeBlock code={f.code} language={f.language} />
          </div>
        </details>
      ))}
    </div>
  )
}

export function ExerciseGuide({
  model,
}: {
  model: ExerciseGuideModel
}) {
  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_700px]">
      <div className="min-w-0">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="space-y-6">
            <header className="space-y-2">
              <h2 className="text-2xl font-semibold">{model.title}</h2>
              {model.subtitle ? <p className="text-sm text-zinc-600">{model.subtitle}</p> : null}
            </header>

            <Section title="Prompt (45–90 min)" defaultOpen>
              {model.prompt}
            </Section>

            {model.requirements ? (
              <Section title="Requirements, constraints, edge cases">{model.requirements}</Section>
            ) : null}

            {model.codeSnippets?.length ? (
              <Section title="Relevant code">
                <CodeSnippets items={model.codeSnippets} />
              </Section>
            ) : null}

            {model.sourceFiles?.length ? (
              <Section title="Full source (relevant files)">
                <SourceFiles items={model.sourceFiles} />
              </Section>
            ) : null}

            {model.concepts ? (
              <Section title="Key concepts & pitfalls">{model.concepts}</Section>
            ) : null}

            {model.approach ? (
              <Section title="How to answer (senior talk track)">{model.approach}</Section>
            ) : null}
          </div>
        </div>
      </div>

      {model.demo ? (
        <aside>
          <div className="lg:sticky lg:top-6">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="text-sm font-medium text-zinc-800">Demo</div>
              <div className="mt-3 max-h-[calc(100vh-7rem)] overflow-auto">{model.demo}</div>
            </div>
          </div>
        </aside>
      ) : null}
    </section>
  )
}


