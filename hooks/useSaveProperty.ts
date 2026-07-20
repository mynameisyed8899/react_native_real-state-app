import { useAuth } from "@clerk/expo";
import { useEffect, useState } from "react";
import { useSupabase } from "./useSupaBase";

// “Create a custom hook that needs a property ID and can
// optionally run another function when property gets unsaved.”

// It is checking the database to see if the property is already saved by the user when the screen loads
export function useSavedProperty(propertyId: string, onUnsave?: () => void) {
  const { userId } = useAuth();

  const authSupabase = useSupabase();

  const [isSaved, setIsSaved] = useState(false);
  const [savedLoading, setSavedLoading] = useState(false);

  //“Does this property already exist in the user’s saved list?” 🏠
  const checkIfSaved = async () => {
    if (!userId) return;

    const { data, error } = await authSupabase
      .from("saved_properties")
      .select("id")
      .eq("property_id", propertyId)
      .eq("user_clerk_id", userId)
      .maybeSingle();
    if (error && error.code !== "PGRST116") {
      /* handle unexpected error */
    }

    setIsSaved(!!data);
    // !!data converts the result into true or false and stores it in isSaved.
  };
  useEffect(() => {
    checkIfSaved();
  }, [propertyId, userId]);

  const toggleSave = async () => {
    // Create async function to save/unsave property
    if (!userId || savedLoading) return;
    setSavedLoading(true);
    try {
      if (isSaved) {
        const { error } = await authSupabase
          .from("saved_properties")
          .delete()
          .eq("user_clerk_id", userId)
          .eq("property_id", propertyId);

        if (error) {
          console.warn("useSavedProperty.toggleSave delete error:", error);
        } else {
          setIsSaved(false);
          onUnsave?.();
        }
      } else {
        const { data, error } = await authSupabase
          .from("saved_properties")
          .insert({
            user_clerk_id: userId,
            property_id: propertyId,
          });

        if (error) {
          console.warn("useSavedProperty.toggleSave insert error:", error);
        } else if (data) {
          setIsSaved(true);
        }
      }
    } finally {
      setSavedLoading(false);
    }
  };
  return { isSaved, savedLoading, toggleSave };
}
