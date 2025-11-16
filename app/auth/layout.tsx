import Image from 'next/image'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-svh">
      <Image
        //src="/Vicobi_Background.jpg"
        src="/bg-auth-full.png"
        fill
        alt="Image"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />
      <div className="absolute left-1/4 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 pl-10">
        {children}
      </div>
    </div>
  )
}
