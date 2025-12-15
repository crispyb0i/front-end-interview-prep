import type { ReactNode } from 'react'

export type ExerciseCodeSnippet = {
  title: string
  language?: string
  code: string
  explanation?: ReactNode
}

export type ExerciseSourceFile = {
  title: string
  description: ReactNode
  language?: string
  code: string
}

export type ExerciseGuideModel = {
  title: string
  subtitle?: string

  prompt: ReactNode
  requirements?: ReactNode

  demo?: ReactNode

  codeSnippets?: ExerciseCodeSnippet[]
  sourceFiles?: ExerciseSourceFile[]
  concepts?: ReactNode
  approach?: ReactNode
}


