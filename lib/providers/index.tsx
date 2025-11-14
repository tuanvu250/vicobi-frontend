import { ReactNode } from 'react'
import { ThemeProvider } from './theme-provider'
import { Toaster } from 'sonner'
import { AuthProvider } from './authProvider'
import { QueryProvider } from './queryProvider'

interface ProvidersProps {
  children: ReactNode
}

export function Provider({ children }: ProvidersProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <QueryProvider>
        <AuthProvider>
          {children}
          <Toaster position="top-center" closeButton />
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  )
}
