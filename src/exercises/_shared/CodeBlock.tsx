import { useMemo, useState } from 'react'
import Prism from 'prismjs'

// Prism core only ships a few languages by default.
// Import the ones we use in this dojo.
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-bash'

type Props = {
  code: string
  language?: string
}

function normalizeLanguage(lang?: string): string {
  const l = (lang ?? '').toLowerCase()
  if (!l) return 'tsx'
  if (l === 'ts') return 'typescript'
  if (l === 'js') return 'javascript'
  if (l === 'shell') return 'bash'
  return l
}

async function copyToClipboard(text: string): Promise<void> {
  // Prefer async clipboard API when available
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  // Fallback
  const el = document.createElement('textarea')
  el.value = text
  el.setAttribute('readonly', '')
  el.style.position = 'fixed'
  el.style.opacity = '0'
  document.body.appendChild(el)
  el.select()
  document.execCommand('copy')
  document.body.removeChild(el)
}

export function CodeBlock({ code, language }: Props) {
  const [copied, setCopied] = useState(false)
  const lang = normalizeLanguage(language)

  const html = useMemo(() => {
    const grammar =
      (Prism.languages as Record<string, Prism.Grammar | undefined>)[lang] ?? Prism.languages.markup
    return Prism.highlight(code, grammar, lang)
  }, [code, lang])

  return (
    <div className="rounded-md border border-zinc-200 bg-[#0f172a]">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <div className="text-xs text-white/70">{language ?? 'text'}</div>
        <button
          type="button"
          className="rounded px-2 py-1 text-xs text-white/80 hover:bg-white/10"
          onClick={async () => {
            await copyToClipboard(code)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 900)
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <pre className="vscode-codeblock overflow-auto p-3 text-xs">
        <code
          className={`language-${lang}`}
          // Prism returns HTML with spans. Code comes from our codebase strings, not user input.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
    </div>
  )
}


