import { ClerkProvider } from '@clerk/expo'
import { tokenCache } from '@clerk/expo/token-cache'
import { Slot } from 'expo-router'
import '@/global.css'

// 🎯 Put together (simple story)
// 👮 ClerkProvider = controls login
// 🔑 tokenCache = remembers you
// 🪟 Slot = shows the current screen
//👉 “Clerk handles users, tokenCache remembers them, and Slot shows the screen.”
const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!

if (!publishableKey) {
  throw new Error('Add your Clerk Publishable Key to the .env file')
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <Slot />
    </ClerkProvider>
  )
}