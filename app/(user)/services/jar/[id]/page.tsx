import JarDetailsClient from './jar-details-client'

export function generateStaticParams() {
  return [{ id: '1' }]
}

export default function JarDetailsPage() {
  return <JarDetailsClient />
}
