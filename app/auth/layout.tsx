'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AuthLayoutSkeleton } from './auth-layout-skeleton'
import { cn } from '@/lib/utils'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [loadedCount, setLoadedCount] = useState(0)
  const totalImages = 9
  const isLoaded = loadedCount >= totalImages

  const handleImageLoad = () => {
    setLoadedCount((prev) => prev + 1)
  }

  return (
    <div className="relative min-h-svh overflow-hidden">
      {/* Skeleton Overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 z-50 bg-background">
          <AuthLayoutSkeleton />
        </div>
      )}

      {/* Real Content */}
      <div
        className={cn(
          'h-full w-full transition-opacity duration-700',
          isLoaded ? 'opacity-100' : 'opacity-0',
        )}
      >
        <Image
          //src="/Vicobi_Background.jpg"
          src="/bg-auth-full-noicons.webp"
          fill
          priority
          quality={85}
          alt="Image"
          className="absolute inset-0 z-0 h-full w-full object-cover"
          onLoad={handleImageLoad}
          onError={handleImageLoad}
        />
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/4 md:pl-10">
          {children}
        </div>
        {/* Todo list */}
        <div className="absolute bottom-[-100px] right-[320px] rotate-[12deg] transform animate-float">
          <Image
            src="/to_do_list.webp"
            alt="Todo List"
            width={350}
            height={350}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Clock */}
        <div className="absolute right-[400px] top-[-90px] -rotate-[5deg] transform animate-float-slow">
          <Image
            src="/Clock.webp"
            alt="Clock"
            width={320}
            height={320}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Money */}
        <div className="absolute right-[450px] top-[250px] -rotate-[2deg] transform animate-float-delay">
          <Image
            src="/Money.webp"
            alt="Money"
            width={150}
            height={150}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Yellow Star */}
        <div className="absolute -top-10 right-[-100px] -rotate-[2deg] transform animate-float-delay-2">
          <Image
            src="/Yello_star.webp"
            alt="Yellow Star"
            width={200}
            height={200}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Blue Star */}
        <div className="absolute bottom-14 right-[170px] rotate-[10deg] transform animate-float-slow">
          <Image
            src="/Blue_star.webp"
            alt="Blue Star"
            width={120}
            height={120}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Wallet */}
        <div className="absolute right-0 top-[150px] rotate-[20deg] transform animate-float-delay-3">
          <Image
            src="/Wallet.webp"
            alt="Wallet"
            width={350}
            height={350}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Coin */}
        <div className="absolute -top-20 right-48 -rotate-[5deg] transform animate-float">
          <Image
            src="/Coin.webp"
            alt="Coin"
            width={170}
            height={170}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
        {/* Lo so */}
        <div className="absolute -bottom-10 -right-24 -rotate-[20deg] transform animate-float-delay">
          <Image
            src="/Lo_xo.webp"
            alt="Lo so"
            width={270}
            height={270}
            priority
            quality={75}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
          />
        </div>
      </div>
    </div>
  )
}
