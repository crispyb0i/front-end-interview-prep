export type Todo = { id: string; title: string; completed: boolean }

export function TodoItem({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}) {
  const checkboxId = `todo-${todo.id}`
  return (
    <li className="flex items-center gap-2">
      <input
        id={checkboxId}
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />
      <label
        htmlFor={checkboxId}
        className={['select-none', todo.completed ? 'line-through text-zinc-500' : ''].join(
          ' ',
        )}
      >
        {todo.title}
      </label>
      <button
        type="button"
        onClick={() => onDelete(todo.id)}
        className="ml-2 rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50"
        aria-label={`Delete todo: ${todo.title}`}
      >
        Delete
      </button>
    </li>
  )
}


