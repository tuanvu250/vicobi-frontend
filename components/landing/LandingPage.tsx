'use client'

import Hero from './Hero'
import Features from './Features'
import CTA from './CTA'

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <Hero />
        <Features />
        <CTA />
      </main>
    </div>
  )
}
