import type { Metadata } from 'next'
import './globals.css'
import { Provider } from '@/lib/providers'
import { Manrope, Roboto_Slab, Fira_Code } from 'next/font/google'

// Import fonts từ Google Fonts theo theme TweakCN
const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const robotoSlab = Roboto_Slab({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Vicobi',
  description: 'Manage your budget effectively with Vicobi',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${manrope.variable} ${robotoSlab.variable} ${firaCode.variable}`}
    >
      <body className="font-sans antialiased">
        <Provider>
          <div className="min-h-screen">{children}</div>
        </Provider>
      </body>
    </html>
  )
}
