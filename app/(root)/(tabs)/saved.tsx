import { View, Text } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export default function saved() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View>
        <Text>Saved</Text>
      </View>
    </SafeAreaView>
  );
}
