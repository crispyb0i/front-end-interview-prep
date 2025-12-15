import { useEffect, useId, useRef, useState } from 'react'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'

import pageSource from './ModalWizardPage.tsx?raw'

type Step = 1 | 2 | 3

function useEscapeToClose(onClose: () => void, open: boolean) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, open])
}

export function ModalWizardPage() {
  const titleId = useId()
  const descId = useId()

  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>(1)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [newsletter, setNewsletter] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEscapeToClose(() => setOpen(false), open)

  useEffect(() => {
    if (!open) return
    // Minimal focus management: focus first focusable element inside
    const first = dialogRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    first?.focus()
  }, [open])

  useEffect(() => {
    if (open) return
    // Return focus to trigger
    triggerRef.current?.focus()
  }, [open])

  const reset = () => {
    setStep(1)
    setName('')
    setEmail('')
    setNewsletter(false)
  }

  const close = () => {
    setOpen(false)
    reset()
  }

  const nextDisabled =
    (step === 1 && name.trim().length < 2) || (step === 2 && !email.includes('@'))

  const model: ExerciseGuideModel = {
    title: 'Modal Wizard Flow',
    subtitle:
      'A modal wizard is a common senior interview template: accessibility, focus management, state modeling, and platform pitfalls.',
    prompt: (
      <div className="space-y-2">
        <p>Implement a 3-step onboarding wizard inside a modal dialog.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Validation per step</li>
          <li>Close on Escape and optional backdrop click</li>
          <li>Focus management: trap focus and return focus to trigger on close</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Background should not be interactive while modal is open</li>
            <li>Focus should never escape the dialog (trap)</li>
            <li>State transitions should be explicit (avoid boolean soup)</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Tab/Shift+Tab cycling</li>
            <li>Scroll lock and iOS quirks (discuss)</li>
            <li>Async validation / submit failures (discuss)</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Dialog semantics (role + aria)',
        language: 'tsx',
        explanation: (
          <div className="space-y-2">
            <p>
              This is the minimum viable a11y contract for a dialog. If you can’t explain these
              attributes, you’ll struggle in senior UI interviews.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">role=&quot;dialog&quot;:</span> announces a dialog
                region.
              </li>
              <li>
                <span className="font-medium">aria-modal=&quot;true&quot;:</span> indicates modality
                (the rest of the page is inert).
              </li>
              <li>
                <span className="font-medium">aria-labelledby / describedby:</span> gives the dialog
                an accessible name and description (screen reader context).
              </li>
            </ul>
          </div>
        ),
        code: `<div
  role="dialog"
  aria-modal="true"
  aria-labelledby={titleId}
  aria-describedby={descId}
>
  <h3 id={titleId}>Onboarding wizard</h3>
  <p id={descId}>Step {step} of 3</p>
</div>`,
      },
      {
        title: 'Escape to close + focus restoration',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              Baseline dialog behavior that interviewers look for: Escape closes, and focus returns
              to the trigger so keyboard users don’t “lose” their place.
            </p>
            <p className="text-zinc-600">
              Senior follow-up: implement a true focus trap (Tab/Shift+Tab cycling) and background
              scroll locking.
            </p>
          </div>
        ),
        code: `useEffect(() => {
  if (!open) return
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}, [open])

useEffect(() => {
  if (open) return
  triggerRef.current?.focus()
}, [open])`,
      },
      {
        title: 'Senior upgrade: reducer-driven state machine (sketch)',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              The reason reducers/state machines win here is that wizard flows naturally have
              explicit transitions. If you model them as booleans, you will create impossible states.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Discriminated union state:</span> only valid step shapes
                exist.
              </li>
              <li>
                <span className="font-medium">Events:</span> NEXT/BACK/CLOSE make transitions explicit
                and testable.
              </li>
            </ul>
          </div>
        ),
        code: `type State =
  | { step: 1; name: string }
  | { step: 2; name: string; email: string }
  | { step: 3; name: string; email: string; newsletter: boolean }

type Event =
  | { type: 'NEXT' }
  | { type: 'BACK' }
  | { type: 'SET_NAME'; value: string }
  | { type: 'SET_EMAIL'; value: string }
  | { type: 'TOGGLE_NEWSLETTER'; value: boolean }
  | { type: 'CLOSE' }`,
      },
    ],
    sourceFiles: [
      {
        title: 'Wizard implementation (current baseline) — ModalWizardPage.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This is the full current implementation. It is intentionally a baseline (not a perfect
              focus trap yet). When mastering this exercise, focus on:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Dialog semantics (role/aria) correctness</li>
              <li>Focus entry + focus return behavior</li>
              <li>Where to implement a true focus trap + scroll lock</li>
              <li>How you’d refactor state into a reducer/state machine</li>
            </ul>
          </div>
        ),
        code: pageSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Core concepts:</span> dialog semantics, focus trapping, focus
          restoration, scroll locking, and modeling multi-step flows as a reducer/state machine.
        </p>
        <p>
          <span className="font-medium">Pitfalls:</span> focus escaping, screen readers not knowing
          context, background scroll, and step state leaking across opens.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <span className="font-medium">Start with semantics:</span> role dialog, aria-modal,
            aria-labelledby/aria-describedby.
          </li>
          <li>
            <span className="font-medium">Focus management:</span> focus first element on open, trap
            Tab/Shift+Tab, return focus to trigger on close.
          </li>
          <li>
            <span className="font-medium">Model state:</span> use a reducer with events (NEXT, BACK,
            CLOSE, SUBMIT_SUCCESS/FAIL) so transitions are explicit.
          </li>
          <li>
            <span className="font-medium">Platform hardening:</span> lock background scroll, handle
            backdrop click, and prevent accidental closes if needed.
          </li>
          <li>
            <span className="font-medium">Testing story:</span> keyboard-only flow, focus never
            escapes, Escape closes, validation blocks Next.
          </li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer (what great sounds like)</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “I’ll treat this as a dialog + state machine problem. First, I want to clarify: do we
              need a full focus trap and background scroll lock, and do we need deep linking to a step
              via URL? Those details affect architecture.”
            </p>
            <p>
              “From an accessibility standpoint, I’ll implement role=dialog with aria-modal, ensure
              the dialog is named via aria-labelledby and described via aria-describedby, and then
              manage focus: move focus into the modal on open, trap Tab/Shift+Tab inside, close on
              Escape, and restore focus to the trigger on close.”
            </p>
            <p>
              “For state, I’ll avoid boolean soup. I’ll use a reducer with a discriminated union for
              steps so invalid states are unrepresentable. Events like NEXT/BACK/CLOSE and SET_NAME
              keep transitions explicit and easy to test.”
            </p>
            <p>
              “On platform behavior, I’ll lock background scroll, prevent interacting with the page
              behind the modal, and decide whether backdrop click closes based on product
              requirements. For async validation, I’d handle loading and error states per step, and
              ensure stale validations don’t update UI after step changes.”
            </p>
            <p>
              “Testing: I’d write integration tests that tab through the modal, verify focus never
              escapes, Escape closes and returns focus, and Next is blocked when validation fails.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: (
      <div className="space-y-4">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
        >
          Open wizard
        </button>

        {open ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              aria-label="Close modal"
              onClick={close}
            />

            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descId}
              className="relative w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 id={titleId} className="text-lg font-semibold">
                    Onboarding wizard
                  </h3>
                  <p id={descId} className="mt-1 text-sm text-zinc-600">
                    Step {step} of 3
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="rounded-md px-2 py-1 text-sm text-zinc-700 hover:bg-zinc-100"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {step === 1 ? (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">
                      Name
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="dojo-input mt-1 w-full"
                        placeholder="Ada Lovelace"
                      />
                    </label>
                    <p className="text-xs text-zinc-500">Must be at least 2 characters.</p>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">
                      Email
                      <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="dojo-input mt-1 w-full"
                        placeholder="ada@example.com"
                      />
                    </label>
                    <p className="text-xs text-zinc-500">Must include “@”.</p>
                  </div>
                ) : null}

                {step === 3 ? (
                  <label className="flex items-center gap-2 text-sm text-zinc-700">
                    <input
                      type="checkbox"
                      checked={newsletter}
                      onChange={(e) => setNewsletter(e.target.checked)}
                    />
                    Subscribe to newsletter
                  </label>
                ) : null}
              </div>

              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50 disabled:opacity-50"
                  onClick={() => setStep((s) => (s === 1 ? 1 : ((s - 1) as Step)))}
                  disabled={step === 1}
                >
                  Back
                </button>

                <div className="flex gap-2">
                  {step < 3 ? (
                    <button
                      type="button"
                      className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800 disabled:opacity-50"
                      onClick={() => setStep((s) => ((s + 1) as Step))}
                      disabled={nextDisabled}
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="rounded-md bg-emerald-600 px-3 py-2 text-sm text-white hover:bg-emerald-700"
                      onClick={close}
                    >
                      Finish
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    ),
  }

  return <ExerciseGuide model={model} />
}


