import Image from "next/image"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {children}
      <div className="relative hidden bg-muted lg:block">
        <Image
          //src="/Vicobi_Background.jpg"
          src="/bg-auth.png"
          fill
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  )
}
