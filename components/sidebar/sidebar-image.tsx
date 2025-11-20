import Image from 'next/image'
import React from 'react'
import { Button } from '../ui/button'
import Link from 'next/link'

const SidebarImage = () => {
  return (
    <Link className="flex items-center justify-center" href="/">
      {/* Image */}
      <Image
        //src="/Vicobi_Background.jpg"
        src="/Vicobi_Background_full.png"
        width={150}
        height={60}
        alt="Image"
      />
    </Link>
  )
}

export default SidebarImage
