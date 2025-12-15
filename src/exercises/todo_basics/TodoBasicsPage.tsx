import { TodoList } from './TodoList'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'

import pageSource from './TodoBasicsPage.tsx?raw'
import listSource from './TodoList.tsx?raw'
import itemSource from './TodoItem.tsx?raw'

export function TodoBasicsPage() {
  const model: ExerciseGuideModel = {
    title: 'Todo (Basics)',
    subtitle:
      'A small exercise to practice clean state updates, a11y basics, and how to evolve a toy feature into production patterns.',
    prompt: (
      <div className="space-y-2">
        <p>
          Implement a basic todo list: add, toggle complete, and delete. Then explain what you would
          change to make it production-ready.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Add a todo (Enter key + button)</li>
          <li>Toggle completion</li>
          <li>Delete an item</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Prevent empty todos</li>
            <li>Stable keys and predictable updates</li>
            <li>Basic accessibility (labels, button names)</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Whitespace input</li>
            <li>Very long titles (layout, truncation)</li>
            <li>Focus behavior after add/delete</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Input validation + Enter-to-add',
        language: 'tsx',
        explanation: (
          <div className="space-y-2">
            <p>
              This is deceptively important: input validation and keyboard flow are “table stakes”
              for senior roles.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Trim + validate:</span> prevent empty/whitespace todos.
              </li>
              <li>
                <span className="font-medium">Controlled input:</span> value comes from state.
              </li>
              <li>
                <span className="font-medium">Keyboard-first:</span> Enter submits without requiring
                mouse interaction.
              </li>
            </ul>
          </div>
        ),
        code: `const title = newTodo.trim()
if (!title) return

setTodos(prev => [...prev, { id: crypto.randomUUID(), title, completed: false }])
setNewTodo('')

<input
  value={newTodo}
  onChange={(e) => setNewTodo(e.target.value)}
  onKeyDown={(e) => { if (e.key === 'Enter') handleAddTodo() }}
/>`,
      },
      {
        title: 'Checkbox a11y (label association)',
        language: 'tsx',
        explanation: (
          <div className="space-y-2">
            <p>
              Accessibility for form controls is non-negotiable. A checkbox without an associated
              label is difficult for screen readers and harder to click.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Prefer <span className="font-mono">onChange</span> (not onClick) for form inputs.
              </li>
              <li>
                Use <span className="font-mono">id</span> +{' '}
                <span className="font-mono">htmlFor</span> to bind label and input.
              </li>
              <li>
                Ensure destructive buttons have accessible names (e.g. aria-label with the todo
                title).
              </li>
            </ul>
          </div>
        ),
        code: `const checkboxId = \`todo-\${todo.id}\`

<input id={checkboxId} type="checkbox" checked={todo.completed} onChange={...} />
<label htmlFor={checkboxId}>{todo.title}</label>`,
      },
    ],
    sourceFiles: [
      {
        title: 'Exercise wrapper (guide + demo) — TodoBasicsPage.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This is the exercise wrapper that defines the learning content and renders the demo.
              Useful for understanding how exercises are structured in this dojo.
            </p>
          </div>
        ),
        code: pageSource,
      },
      {
        title: 'Todo list logic — TodoList.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This file contains the baseline local state approach: add/toggle/delete, plus basic
              input handling. Read it and be ready to explain:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Why immutable updates are used</li>
              <li>How input validation works and why trimming matters</li>
              <li>How you would evolve this to reducer/store/persistence</li>
            </ul>
          </div>
        ),
        code: listSource,
      },
      {
        title: 'Todo item UI + a11y — TodoItem.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This file focuses on per-item UI and accessibility. Make sure you understand label
              association, checkbox onChange, and accessible delete naming.
            </p>
          </div>
        ),
        code: itemSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Core concepts:</span> immutable updates, controlled inputs,
          stable IDs, and basic a11y.
        </p>
        <p>
          <span className="font-medium">Senior evolution:</span> when to move to reducers/stores,
          persistence, optimistic updates, and testing behavior instead of implementation.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <span className="font-medium">Deliver correctness first:</span> validate input, clear
            field, stable IDs, predictable toggling/deleting.
          </li>
          <li>
            <span className="font-medium">Add UX/a11y:</span> labels, Enter-to-submit, focus stays in
            input, descriptive delete button.
          </li>
          <li>
            <span className="font-medium">Discuss scaling:</span> introduce reducer when actions grow
            (edit, filter, async). Add persistence (localStorage) with schema/versioning.
          </li>
          <li>
            <span className="font-medium">Testing story:</span> test user flows (add/toggle/delete)
            and keyboard interactions.
          </li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer (what great sounds like)</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “I’ll start with correctness: the list must have stable IDs and immutable updates so
              React can reconcile efficiently. I’ll prevent empty todos by trimming input, clear the
              input after add, and support Enter-to-add for keyboard users.”
            </p>
            <p>
              “Next I’ll cover accessibility: the input should be labeled, the checkbox should use
              onChange, and the delete button should have an accessible name like ‘Delete todo:
              Buy groceries’. I’d also think about focus management — after add, focus should stay
              in the input; after delete, focus shouldn’t jump unexpectedly.”
            </p>
            <p>
              “Then I’ll discuss how this scales. As soon as we add editing, filtering, persistence,
              or async sync, local useState can become messy. I’d migrate to a reducer or a small
              store with explicit actions to keep transitions clear. For persistence I’d use
              localStorage with schema versioning and a migration path.”
            </p>
            <p>
              “Testing: I’d write integration tests that add a todo, toggle it, delete it, and cover
              keyboard interactions. If we add persistence, I’d test loading/saving behavior and
              migrations.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: <TodoList />,
  }

  return <ExerciseGuide model={model} />
}


