import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ExerciseShell } from './ExerciseShell'

describe('ExerciseShell', () => {
  it('renders the shell with exercises', () => {
    render(<ExerciseShell />)
    expect(screen.getByText('Frontend Interview Dojo')).toBeInTheDocument()
    // Use getAllByText since "Async Autocomplete" appears in nav and page header
    expect(screen.getAllByText('Async Autocomplete').length).toBeGreaterThan(0)
    expect(screen.getByText('Todo (Basics)')).toBeInTheDocument()
  })
})

