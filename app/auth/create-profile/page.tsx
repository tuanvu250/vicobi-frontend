import CreateProfile from '@/components/auth/createProfile'
import AuthGuard from '@/lib/providers/AuthGuard'

export default function CreateProfilePage() {
  return (
    <AuthGuard>
      <CreateProfile />
    </AuthGuard>
  )
}
