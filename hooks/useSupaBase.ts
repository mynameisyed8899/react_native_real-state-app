import { useAuth } from "@clerk/expo"; // gets auth tools from Clerk 👮
import { useMemo } from "react"; // remembers values so they are not recreated 🧠
import { createClerkSupabase } from "../lib/supabase"; // imports function that creates Supabase client 🏢

export function useSupabase() { // custom hook to get ready Supabase client

  const { getToken } = useAuth(); // getToken = function that fetches user token 🪪

  const client = useMemo( // remember the Supabase client
    () => createClerkSupabase(() => getToken()), // create Supabase client connected with Clerk token
    [getToken] // rebuild only if auth/session changes 👀
  )

  return client; // give the ready Supabase client back 📦
}