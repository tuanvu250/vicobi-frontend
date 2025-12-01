'use client'

import LandingFooter from '@/components/landing/LandingFooter'
import LandingHeader from '@/components/landing/LandingHeader'
import LandingPage from '@/components/landing/LandingPage'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingHeader />
      <LandingPage />
      <LandingFooter />
    </div>
  )
}
