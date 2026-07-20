import { useAuth } from "@clerk/expo"
import { useSupabase } from "./useSupaBase"
import { useEffect, useId, useState } from "react";



// “Create a custom hook that needs a property ID and can 
// optionally run another function when property gets unsaved.”

export function useSavedProperty(propertyId: string, onUnSave?: () => void) {
    const { userId} = useAuth()

    const authSupabase = useSupabase();

    const [isSaved, setIsSaved] = useState(false);
    const [savedLoading, setSavedLoading] = useState(false);

  const checkIsSave = async () => {
    if(!userId) return  
    const {data} = await authSupabase
    .from('saved_properties')
    .eq('property_id', propertyId)
    .single()
  setIsSaved(!!data);
  }

  const toggleIsSaved = async () => {
    if(!userId || savedLoading) return;
    savedLoading(true)

    if(isSaved){
      await authSupabase
      .from('saved_properties')
      .select('id')
      .delete('property_id', propertyId)

    savedLoading(false)

    } else{
      const {data} = authSupabase
      .from('saved_properties')
      .insert({
        user_clerk_id, useId,
        property_id, propertyId
      })
    setIsSaved(!!data)
    }
    setSavedLoading(false )

  }
  return {isSaved, toggleIsSaved}

  // ENDING CURLY BRACES
}