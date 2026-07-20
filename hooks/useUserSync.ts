import { useUserStore } from "@/store/userStore";
import { useUser } from "@clerk/expo";
import { useEffect } from "react";
import { useSupabase } from "./useSupaBase";

export const useUserSync = () => {
  // custom hook that syncs Clerk user with Supabase + admin state

  const { user } = useUser(); // gets current logged-in user from Clerk 👤

  const setIsAdmin = useUserStore((state) => state.setIsAdmin); // function to store admin status in global state 🧠

  const authSupabase = useSupabase(); // authenticated Supabase client (uses Clerk token) 🔐
  // 👉 This creates a Supabase connection that knows who the logged-in user is 👤

  const syncUser = async () => {
    // function that checks/creates user in Supabase
    if (!user) return;

    const { data } = await authSupabase // check if user already exists in database
      .from("users") // users table 📋
      .select("clerk_id, is_admin") // only get needed fields
      .eq("clerk_id", user.id) // match current user id 🪪
      .single(); // expect only one result

    if (data) {
      // if user already exists ✅
      console.log("User found in DB, isAdmin:", data.is_admin);
      setIsAdmin(data.is_admin ?? false); // store admin status in Zustand 🧠
      return; // stop here 🚪
    }
    // If user does NOT exist → create new user row in database with email, name, avatar, etc.
    const { data: newUser } = await authSupabase // if user does NOT exist, create one
      .from("users")
      .insert({
        // insert new user row 🆕
        clerk_id: user.id, // user id from Clerk 🪪
        email: user.emailAddresses[0].emailAddress, // email 📧
        first_name: user.firstName, // first name
        last_name: user.lastName, // last name
        avatar_url: user.imageUrl, // profile picture 🖼️
      })
      .select("is_admin") // return admin status after insert
      .single(); // single row result

    console.log("New user created, isAdmin:", newUser?.is_admin);
    setIsAdmin(newUser?.is_admin ?? false); // set admin status (default false if null)
  };

  useEffect(() => {
    if (user?.id) {
      syncUser();
    }
  }, [user?.id]);
};
