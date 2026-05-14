import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY!;


export const supabase = createClient(supabaseUrl, supabaseAnonKey)
//making a connectin to talk to supaba

// accessToken = Supabase hook/option 🪝
// getToken() = Clerk function that gives token 🪪
// async = waits for token ⏳

export function createClerkSupabase(
  getToken: () => Promise<string | null>,
) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    async accessToken() {//🏢 Supabase security guard asks: 
      //“ “How do I get the current user token?”
      return getToken();
    }
  })
}


