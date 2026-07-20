import { useSavedProperty } from "@/hooks/useSaveProperty";
import { formatPrice } from "@/lib/utils";
import { Property } from "@/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function PropertyCard({
  property,
  onUnsave,
  showSave = false,
}: {
  property: Property;
  onUnsave?: () => void;
  showSave?: boolean;
}) {
  const router = useRouter();

  const { isSaved, savedLoading, toggleSave } = useSavedProperty(
    property.id,
    onUnsave,
  );
  return (
    <View
      className="flex-row w-72 mr-2 rounded-2xl overflow-hidden bg-white"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        opacity: property.is_sold ? 0.5 : 1,
      }}
    >
      <TouchableOpacity
        className="flex-row flex-1 "
        activeOpacity={0.8}
        onPress={() => router.push(`/(root)/property/${property.id}`)}
      >
        <Image
          source={{
            uri:
              property.images.length > 0
                ? property.images[0]
                : require("@/assets/images/logo.jpg"),
          }}
          className="w-28 h-28"
          resizeMode="cover"
        />

        <View className="flex-1 p-3 justify-between">
          <View>
            <Text
              className="text-sm font-bold text-gray-800 mb-1"
              numberOfLines={1}
            >
              {property.title}
            </Text>

            <View className="flex-row items-center gap-1">
              <Ionicons name="location-outline" size={11} color="#6B7280" />
              <Text className="text-xs text-gray-500" numberOfLines={1}>
                {property.city}
              </Text>
            </View>
          </View>

          <View className="flex-row items-cneter justify-between">
            <Text className="text-blue-600 font-bold text-sm">
              {formatPrice(property.price)}
            </Text>

            {!property.is_sold && (
              <View className="bg-red-50 px-2 py-0.5 rounded-full">
                <Text className="text-red-500 text-sm font-semibold">Sold</Text>
              </View>
            )}

            <View className="flex-row gap-3">
              <View className="flex-row items-center gap-1">
                <Ionicons name="bed-outline" size={11} color="#6B7280" />
                <Text className="text-xs text-gray-500">
                  {property.bedrooms} bd
                </Text>
              </View>

              <View className="flex-row items-center gap-1">
                <Ionicons name="expand-outline" size={11} color="#6B7280" />
                <Text className="text-xs text-gray-500">
                  {property.area_sqft} ft2
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={toggleSave}
        disabled={savedLoading}
        className="w-10 items-center pt-3"
      >
        <Ionicons
          name={isSaved ? "heart" : "heart-outline"}
          size={18}
          color={isSaved ? "#EF4444" : "#9CA3AF"}
        />
      </TouchableOpacity>
    </View>
  );
}
