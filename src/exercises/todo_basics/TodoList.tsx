import { useId, useState } from 'react'
import { TodoItem, type Todo } from './TodoItem'

const INITIAL_TODOS: Todo[] = [
  { id: crypto.randomUUID(), title: 'Buy groceries', completed: false },
  { id: crypto.randomUUID(), title: 'Clean house', completed: false },
  { id: crypto.randomUUID(), title: 'Wash car', completed: false },
]

export function TodoList() {
  const inputId = useId()
  const [todos, setTodos] = useState<Todo[]>(INITIAL_TODOS)
  const [newTodo, setNewTodo] = useState('')

  const handleToggle = (id: string) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)),
    )
  }

  const handleAddTodo = () => {
    const title = newTodo.trim()
    if (!title) return

    setTodos((prevTodos) => [
      ...prevTodos,
      { id: crypto.randomUUID(), title, completed: false },
    ])
    setNewTodo('')
  }

  const handleDeleteTodo = (id: string) => {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold">Todo List</h3>
        <div className="flex items-center gap-2">
          <label htmlFor={inputId} className="sr-only">
            Add a todo
          </label>
          <input
            id={inputId}
            type="text"
            placeholder="Add a todo"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTodo()
            }}
            className="dojo-input w-full"
          />
          <button
            type="button"
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            onClick={handleAddTodo}
            disabled={!newTodo.trim()}
          >
            Add
          </button>
        </div>
      </div>

      <ul className="space-y-2">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDeleteTodo}
          />
        ))}
      </ul>
    </div>
  )
}


