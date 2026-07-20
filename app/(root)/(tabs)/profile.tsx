import { View, Text,Image, TouchableOpacity, ActivityIndicator, Alert, Linking } from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";
import { useAuth, useUser} from '@clerk/expo';
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";


export default function profile() {
  const {user, isLoaded} = useUser();
  const router = useRouter()
  const {signOut} = useAuth();
  const [isUpdating, setIsUpdating] = useState(false)

  const handleSignOut = async () => {
    try {
    await signOut();
    router.replace("/sign-in")

    } catch(error) {
      console.log("Error signing out:", error)
    }
  }

  const handleUpdateProfileImage = async () => {
    try {
      const permissionResult = 
      await ImagePicker.requestMediaLibraryPermissionsAsync()
      if(!permissionResult.granted){
        Alert.alert(
          "Permission Required",
          "Please Allow access to your photo library to update your profile picture"
        );
        return
      }

      const result  = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [1,1],
        quality: 0.8,
        base64: true
      })

      if(result.canceled) return
        //otherwise
        setIsUpdating(true)

        const base64Image = result.assets[0].base64;
        const uri = result.assets[0].uri;
        const filename = uri.split("/").pop() || 'profile.jpg'

        const match = /\.(\w+)$/.exec(filename)
        const mimeStype = match ? `image/${match[1]}` : "image/jpeg";
        const dateUrl = `data:${mimeStype};base64,${base64Image}`

        await user?.setProfileImage( { file: dateUrl})
        Alert.alert("Success", "profile picture updated successfully")
    } catch (error) {
      console.error("Error updating profile image:", error)
      Alert.alert(
        'Error',
        "Failed to update profile picture try again"
      )
    } finally {
      setIsUpdating(false);
    }
  }

  //isLoaded tells you whether Clerk has finished loading the user data.
  if(!isLoaded || !user) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center
      justify-center">
        <ActivityIndicator size='large' color='#3B82F6' />  
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="items-center py-8">
        <View className="relative">
          <Image
            source={{ uri: user.imageUrl}}
            className="w-24 h-24 rounded-full mb-4"
          />
          <TouchableOpacity className="absolute bottom-3 right-0
          bg-blue-600 rounded-full p-2"
          disabled={isUpdating}
          onPress={handleUpdateProfileImage}>
            {isUpdating ? (
              <ActivityIndicator size='small' color='white' />
            ) : (
              <Ionicons name='camera' size={16} color='white' />
            )}
          </TouchableOpacity>
        </View>

        <Text className="text-xl font-bold text-gray-800">
          {user.firstName} {user.lastName}
        </Text>
        <Text className="text-gray-500 mt-1">
          {user.emailAddresses[0].emailAddress}
        </Text>
      </View>

      <View>
          <MenuItem
            icon='heart-outline'
            label='Saved Properties'
            onPress={() => router.push("/(root)/(tabs)/saved")}
           />

             <MenuItem
            icon='notifications-outline'
            label='Notifications'
            onPress={() => Alert.alert("Coming Soon", "Settings comming soon!")}
           />

            <MenuItem
            icon='settings-outline'
            label='settings'
            onPress={() => Alert.alert("Coming Soon", "Settings comming soon!")}
           />

             <MenuItem
            icon='help-circle-outline'
            label='Help & Support'
            onPress={() => 
              Linking.openURL(
                "mailto:syedfawad094@gmail.com?subject=Help%20%26%20Support%20-%20Kribb%20App"
              )
            }
           />

           
      </View>

      <View className="px-6 mt-auto mb-8">
        <TouchableOpacity
        onPress={handleSignOut}
        className="flex-row items-center justify-center
        gap-2 g-red-50 py-4 rounded-2xl border boder-red-100"
        >

          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text className="text-red-500 font-semibold text-base">
            Sign Out
          </Text>
        </TouchableOpacity>

      </View>
      

    </SafeAreaView>
  );
}



//function add(a, b) {
  // return a + b;
// }

function MenuItem({
  icon,
  label,
  onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
    onPress={onPress}
    className="flex-row items-center gap-4 bg-gray-50
    px-6 py-4 rounded-2xl"
    >
      <Ionicons name={icon} size={22} color='#D1D5DB'/>
      <Text>
        {label}
      </Text>

      <View className="ml-auto">
        <Ionicons
          name="chevron-forward"
          size={18}
          color="#D1D5DB"
        />
      </View>
    </TouchableOpacity>
  )
}