import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";
import { useAuth} from '@clerk/expo';


export default function profile() {
  const router = useRouter()
  const {signOut} = useAuth();

  const handleSignOut = async () => {
    try {
    await signOut();
    router.replace("/sign-in")

    } catch(error) {
      console.log("Error signing out:", error)
    }
  }
  

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      
        <Text>Profile</Text>
      <TouchableOpacity onPress={handleSignOut}>
        <Text>
           Signout 
        </Text>
       
      </TouchableOpacity>
    </SafeAreaView>
  );
}
