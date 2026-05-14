import { useUserSync } from '@/hooks/useUserSync'
import { useAuth } from '@clerk/expo'
import { Redirect, Slot } from 'expo-router'

export default function RootLayout() {
  const { isSignedIn, isLoaded } = useAuth()


  //sync Clerk user > Supabase
  useUserSync();

  if (!isLoaded)  return null

  // Protected route group: only accessible when signed in
  if (!isSignedIn) return <Redirect href={'/sign-in'} />

  return <Slot />
}