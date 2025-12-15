import { lazy } from 'react'
import type { ComponentType } from 'react'

const AsyncFundamentalsPage = lazy(() =>
  import('./async_fundamentals/AsyncFundamentalsPage').then((m) => ({
    default: m.AsyncFundamentalsPage,
  })),
)
const AsyncAutocompletePage = lazy(() =>
  import('./async_autocomplete/AsyncAutocompletePage').then((m) => ({
    default: m.AsyncAutocompletePage,
  })),
)
const ModalWizardPage = lazy(() =>
  import('./modal_wizard/ModalWizardPage').then((m) => ({
    default: m.ModalWizardPage,
  })),
)
const VirtualizedListPage = lazy(() =>
  import('./virtualized_list/VirtualizedListPage').then((m) => ({
    default: m.VirtualizedListPage,
  })),
)
const TodoBasicsPage = lazy(() =>
  import('./todo_basics/TodoBasicsPage').then((m) => ({
    default: m.TodoBasicsPage,
  })),
)
const FileUploadManagerPage = lazy(() =>
  import('./file_upload_manager/FileUploadManagerPage').then((m) => ({
    default: m.FileUploadManagerPage,
  })),
)
const DataTablePage = lazy(() =>
  import('./data_table/DataTablePage').then((m) => ({
    default: m.DataTablePage,
  })),
)
const ToastSystemPage = lazy(() =>
  import('./toast_system/ToastSystemPage').then((m) => ({
    default: m.ToastSystemPage,
  })),
)

export type ExerciseDef = {
  id: string
  title: string
  description?: string
  Component: ComponentType
}

export const exercises: ExerciseDef[] = [
  {
    id: 'file_upload_manager',
    title: 'File Upload Manager',
    description: 'Queue, concurrency, progress, retry, abort.',
    Component: FileUploadManagerPage,
  },
  {
    id: 'async_fundamentals',
    title: 'Async Fundamentals Lab',
    description: 'Sync vs async, promises, microtasks, cancellation, API patterns.',
    Component: AsyncFundamentalsPage,
  },
  {
    id: 'data_table',
    title: 'Data Table',
    description: 'Sorting, filtering, pagination, selection semantics.',
    Component: DataTablePage,
  },
  {
    id: 'async_autocomplete',
    title: 'Async Autocomplete',
    description: 'Debounce, abort, cache, a11y combobox, tests.',
    Component: AsyncAutocompletePage,
  },
  {
    id: 'toast_system',
    title: 'Toast System',
    description: 'Portals, a11y, global UI systems, lifecycle.',
    Component: ToastSystemPage,
  },
  {
    id: 'modal_wizard',
    title: 'Modal Wizard Flow',
    description: 'A11y, focus, state machines, complex modal behavior.',
    Component: ModalWizardPage,
  },
  {
    id: 'virtualized_list',
    title: 'Virtualized List',
    description: 'Perf, virtualization, memoization, scroll stability.',
    Component: VirtualizedListPage,
  },
  {
    id: 'todo_basics',
    title: 'Todo (Basics)',
    description: 'Warm-up: local state + list rendering.',
    Component: TodoBasicsPage,
  },
]


