import Image from 'next/image'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-svh overflow-hidden">
      <Image
        //src="/Vicobi_Background.jpg"
        src="/bg-auth-full-noicons.png"
        fill
        alt="Image"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />
      <div className="absolute left-1/4 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 pl-10">
        {children}
      </div>
      {/* Todo list */}
      <div className="animate-float absolute bottom-[-100px] right-[320px] rotate-[12deg] transform">
        <Image src="/to_do_list.png" alt="Todo List" width={350} height={350} />
      </div>
      {/* Clock */}
      <div className="animate-float-slow absolute right-[400px] top-[-90px] -rotate-[5deg] transform">
        <Image src="/Clock.png" alt="Clock" width={320} height={320} />
      </div>
      {/* Money */}
      <div className="animate-float-delay absolute right-[450px] top-[250px] -rotate-[2deg] transform">
        <Image src="/Money.png" alt="Money" width={150} height={150} />
      </div>
      {/* Yellow Star */}
      <div className="animate-float-delay-2 absolute -top-10 right-[-100px] -rotate-[2deg] transform">
        <Image
          src="/Yello_star.png"
          alt="Yellow Star"
          width={200}
          height={200}
        />
      </div>
      {/* Blue Star */}
      <div className="animate-float-slow absolute bottom-14 right-[170px] rotate-[10deg] transform">
        <Image src="/Blue_star.png" alt="Blue Star" width={120} height={120} />
      </div>
      {/* Wallet */}
      <div className="animate-float-delay-3 absolute right-0 top-[150px] rotate-[20deg] transform">
        <Image src="/Wallet.png" alt="Wallet" width={350} height={350} />
      </div>
      {/* Coin */}
      <div className="animate-float absolute -top-20 right-48 -rotate-[5deg] transform">
        <Image src="/Coin.png" alt="Coin" width={170} height={170} />
      </div>
      {/* Lo so */}
      <div className="animate-float-delay absolute -bottom-10 -right-24 -rotate-[20deg] transform">
        <Image src="/Lo_xo.png" alt="Lo so" width={270} height={270} />
      </div>
    </div>
  )
}
