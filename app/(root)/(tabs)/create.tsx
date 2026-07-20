import { useSupabase } from "@/hooks/useSupaBase";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

//📦 const TYPES = "I have one box. I won't swap this box for another box."
//🔒 as const = "The toys inside the box are glued in place. They can't change."
const TYPES = ["apartment", "house", "villa", "studio"] as const;
type PropertyType = (typeof TYPES)[number];

const MINPRICE = 1;
const MAX_PRICE = 999_999_999;

//Reusable class strings - avoids repeating long classname strings
const inputClass =
  "bg-white border border-gray-200 rounded-2xl px-4 py-3 text-gray-800";
const labelClass = "text-sm font-semibold text-gray-700 mb-1.5";
const sectionClass = "mb-5";

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  images: string[]; //it will coming from supabase
  is_featured: boolean;
  is_sold: boolean;
  created_at: string;
  localImages: string[]; //Devices URLs > shown in preview only
}

type FormState = {
  images: string[];
  localImages: string[];
  title: string;
  description: string;
  price: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  areaSqft: string;
  address: string;
  city: string;
  latitude: string;
  longitude: string;
  isFeatured: boolean;
};

const INITIAL_FORM: FormState = {
  images: [],
  localImages: [],
  title: "",
  description: "",
  price: "",
  type: "apartment",
  bedrooms: 1,
  bathrooms: 1,
  areaSqft: "",
  address: "",
  city: "",
  latitude: "",
  longitude: "",
  isFeatured: false,
};
export default function Create() {
  const router = useRouter();
  const authSupabase = useSupabase();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  //this one to store images and its links

  // Loading state
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);

  const updateForm = (fields: Partial<FormState>) =>
    setForm((prev) => ({ ...prev, ...fields }));

  const handlePickImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo Library",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsMultipleSelection: true,
      quality: 0.7,
      base64: true,
      selectionLimit: 6,
    });

    if (result.canceled) return;

    setUploadingImages(true);

    const uploadedUrls: string[] = [];
    const previewUris: string[] = [];

    for (const asset of result.assets) {
      // THIS IS TRY BLOCK FOR UPLOADING IMAGES TO SUPAASE
      try {
        // Create a unique filename so every image gets a different name
        const filename = `property_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2)}.jpg`;

        // Get the image data in Base64 format
        const base64 = asset.base64!;
        // (123).toString(10); // "123"
        // (123).toString(16); // "7b"
        // (123).toString(36); // "3f"

        // Convert Base64 text into binary data that Supabase can upload
        const buffer = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

        // Upload the image to the "property-images" bucket in Supabase Storage
        const { error } = await authSupabase.storage
          .from("property-images")
          .upload(filename, buffer, {
            contentType: "image/jpeg", // Tell Supabase this file is a JPEG image
            upsert: false, // Don't overwrite if a file with the same name already exists
          });

        // If upload failed, stop here and jump to catch block
        if (error) throw error;

        // Get the public URL for the uploaded image
        const { data: urlData } = authSupabase.storage
          .from("property-images")
          .getPublicUrl(filename);

        // Save the public image URL into an array
        uploadedUrls.push(urlData.publicUrl);

        // Save the local image URI for previewing on the screen
        previewUris.push(asset.uri);
      } catch (err) {
        // Print the error in the console for debugging
        console.error("Upload error:", err);

        // Show an alert to the user if upload fails
        Alert.alert("Upload Failed", "One or more images failed to upload");
      }
    }

    updateForm({
      images: [...form.images, ...uploadedUrls],
      localImages: [...form.localImages, ...previewUris],
    });

    setUploadingImages(false);
  };

  const handleRemoveImage = (index: number) => {
    updateForm({
      images: form.images.filter((_, i) => i !== index),
      localImages: form.localImages.filter((_, i) => i !== index),
      // It keeps all images except the one at index (the one you want to remove).
    });
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to detect your coordinates.",
        );
        return;
      }

      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Alert.alert(
          "Location Services Off",
          "Please enable GPS/location services on your device and try again.",
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      updateForm({
        latitude: String(location.coords.latitude),
        longitude: String(location.coords.longitude),
      });
    } catch (error) {
      Alert.alert(
        "Error",
        "Could not detect location. Please enter it manually.",
      );
    } finally {
      setDetectingLocation(false);
    }
  };

  // const handleSubmit = async () = {};
  const handleSubmit = async () => {
    if (!form.title.trim())
      return Alert.alert("Validation", "Title is required");

    if (!form.price.trim())
      return Alert.alert("Validation", "Price is required");

    const priceNum = Number(form.price);
    if (isNaN(priceNum) || priceNum < MINPRICE)
      return Alert.alert("Validation", "Price must be greater than $0.");
    if (priceNum > MAX_PRICE)
      return Alert.alert(
        "Validation",
        `Price connot exceed ${MAX_PRICE.toLocaleString("en-IN")}`,
      );

    if (!form.address.trim())
      return Alert.alert("Validation", "city i required");
    if (!form.city.trim()) return Alert.alert("Validation", "City i required");
    if (form.images.length === 0)
      return Alert.alert("Validation", "Please upload at leats one image.");

    setSubmitting(true);
    const { error } = await authSupabase.from("properties").insert({
      title: form.title.trim(),
      description: form.description.trim(),
      price: priceNum,
      type: form.type,
      bedrooms: form.bedrooms,
      bathrooms: form.bathrooms,
      area_sqft: form.areaSqft ? Number(form.areaSqft) : null,
      city: form.city.trim(),
      latitude: form.latitude ? Number(form.latitude) : null,
      longitude: form.longitude ? Number(form.longitude) : null,
      images: form.images,
      is_featured: form.isFeatured,
      is_sold: false,
    });

    setSubmitting(false);

    if (error) {
      Alert.alert("Error", "Failed to create property. Please try again");
      console.log(error);
      return;
    } else {
      setForm(INITIAL_FORM);
      Alert.alert("Success", "Property Listed successfully", [
        { text: "OK", onPress: () => router.replace("/(root)/(tabs)") },
      ]);
      router.push("/profile");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      >
        {/* HEADER */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: "#111827",
              flex: 1,
            }}
          >
            Add Property
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#374151",
                marginBottom: 6,
              }}
            >
              Photo{" "}
              <Text style={{ color: "#9CA3AF", fontWeight: "400" }}>
                (up to 6)
              </Text>
            </Text>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {form.localImages.map((uri, index) => (
                <View key={index} style={{ position: "relative" }}>
                  <Image
                    source={{ uri }}
                    style={{ width: 96, height: 96, borderRadius: 16 }}
                    resizeMode="cover"
                  />

                  {index === 0 && (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        backgroundColor: "#2563EB",
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 9999,
                      }}
                    >
                      <Text
                        style={{
                          color: "white",
                          fontSize: 9,
                          fontWeight: "bold",
                        }}
                      >
                        Cover
                      </Text>
                    </View>
                  )}

                  {/* Remove Image Button */}
                  <TouchableOpacity
                    onPress={() => handleRemoveImage(index)}
                    style={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      width: 20,
                      height: 20,
                      backgroundColor: "#EF4444",
                      borderRadius: 10,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="close" size={11} color="white" />
                  </TouchableOpacity>
                </View>
              ))}

              {form.localImages.length < 6 && (
                <TouchableOpacity
                  onPress={handlePickImages}
                  disabled={uploadingImages}
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 16,
                    backgroundColor: "white",
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: "#D1D5DB",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: uploadingImages ? 0.6 : 1,
                  }}
                >
                  {uploadingImages ? (
                    <ActivityIndicator size="small" color="#2563EB" />
                  ) : (
                    <>
                      <Ionicons
                        name="camera-outline"
                        size={22}
                        color="#9CA3AF"
                      />
                      <Text
                        style={{ color: "#9CA3AF", fontSize: 12, marginTop: 4 }}
                      >
                        Add
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* BASIC INFO  */}
          <View className={sectionClass}>
            <Text className={labelClass}>Title</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g. Modern 38HK bandra"
              placeholderTextColor="#9CA3AF"
              value={form.title}
              onChangeText={(v) => updateForm({ title: v })}
            />
          </View>

          <View>
            <Text>Description</Text>
            <TextInput
              className={`${inputClass} h-24`}
              placeholder="Describe the Property..."
              placeholderTextColor="#9CA3AF"
              value={form.description}
              onChangeText={(v) => updateForm({ description: v })}
              multiline
              textAlignVertical="top"
            />
            <Text className="text-xs text-gray-400 mt-1.5 ml-1">
              Valid range: $1 ${MAX_PRICE.toLocaleString("us-USD")}
            </Text>
          </View>

          <View>
            <Text>Price</Text>
            <TextInput
              className={`${inputClass} h-24`}
              placeholder="e.g 500000"
              placeholderTextColor="#9CA3AF"
              value={form.price}
              onChangeText={(v) => updateForm({ price: v })}
              keyboardType="numeric"
            />
            <Text className="text-xs text-gray-400 mt-1.5 ml-1">
              Valid range: $1 ${MAX_PRICE.toLocaleString("us-USD")}
            </Text>
          </View>

          {/* Property Type  */}
          <View className={sectionClass}>
            <Text></Text>
            <View className="flex-row flex-wrap gap-2">
              {TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => updateForm({ type: t })}
                  className={`px-4 py-2 rounded-full border ${
                    form.type === t
                      ? "bg-blue-600 border-blue-600"
                      : "bg-white boder-gray-200"
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold capitalize ${
                      form.type === t ? "text-white" : "text-gray-600"
                    }`}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {/* BEDROOM / BATHROOM  */}
          <View className="flex-row gap-4 mb-5">
            <Counter
              label="Bedrooms"
              value={form.bedrooms}
              onChange={(v) => updateForm({ bedrooms: v })}
            />

            <Counter
              label="Bathroom"
              value={form.bathrooms}
              onChange={(v) => updateForm({ bathrooms: v })}
            />
          </View>

          {/* AREA SQUARE FEET  */}
          <View className={sectionClass}>
            <Text className={labelClass}>Area (sq ft)</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g 1200"
              placeholderTextColor="#9CA3AF"
              value={form.areaSqft}
              onChangeText={(v) => updateForm({ areaSqft: v })}
              keyboardType="numeric"
            />
          </View>

          <View className={sectionClass}>
            <Text className={labelClass}>address</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g Address"
              placeholderTextColor="#9CA3AF"
              value={form.address}
              onChangeText={(v) => updateForm({ address: v })}
            />
          </View>

          <View className={sectionClass}>
            <Text className={labelClass}>city</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g New York"
              placeholderTextColor="#9CA3AF"
              value={form.city}
              onChangeText={(v) => updateForm({ city: v })}
            />
          </View>

          {/* Coordinates  */}
          <View className={sectionClass}>
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className={labelClass}>Coordinates</Text>
              <TouchableOpacity
                onPress={handleDetectLocation}
                disabled={detectingLocation}
                className="flex-row items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-full"
              >
                {detectingLocation ? (
                  <ActivityIndicator size="small" color="#2563EB" />
                ) : (
                  <Ionicons name="locate-outline" size={13} color="#2563EB" />
                )}
                <Text className="text-blue-600 text-xs font-semibold">
                  {detectingLocation ? "Detecting..." : "Detect Location"}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-3">
              <View>
                <TextInput
                  className={inputClass}
                  placeholder="Latitude"
                  placeholderTextColor="#9CA3AF"
                  value={form.latitude}
                  onChangeText={(v) => updateForm({ latitude: v })}
                  keyboardType="numeric"
                />
              </View>

              <View>
                <TextInput
                  className={inputClass}
                  placeholder="Longitude"
                  placeholderTextColor="#9CA3AF"
                  value={form.longitude}
                  onChangeText={(v) => updateForm({ longitude: v })}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <View className="gap-3 mb-5">
            <Toggle
              label="Featured Property"
              description="Show this in the Featured section on home"
              value={form.isFeatured}
              onChange={(v) => updateForm({ isFeatured: v })}
            />
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting || uploadingImages}
            className="bg-blue-600 rounded-2xl px-4 py-5 items-center"
            style={{
              shadowColor: "#2563EB",
              shadowOffset: {
                width: 0,
                height: 4,
              },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 4,
              opacity: submitting || uploadingImages ? 0.7 : 1,
            }}
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-base">
                List Property
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const Counter = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) => (
  <View className="flex-1">
    <Text className={labelClass}> {label} </Text>
    <View
      className="flex-row items-center bg-white border border-gray-200
        rounded-2xl overflow-hidden"
    >
      <TouchableOpacity
        onPress={() => onChange(Math.max(1, value - 1))}
        className="w-11 h-11 items-center justify-center"
      >
        <Ionicons name="remove" size={18} color="#374151" />
      </TouchableOpacity>

      <Text
        className="flex-1 text-center text-gray-800 font-bold
          text-base"
      >
        {value}
      </Text>

      <TouchableOpacity
        onPress={() => onChange(value + 1)}
        className="w-11 h-11 items-center justify-center"
      >
        <Ionicons name="remove" size={18} color="#374151" />
      </TouchableOpacity>
    </View>
  </View>
);

const Toggle = ({
  label,
  value,
  onChange,
  description,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  description: string;
}) => (
  <TouchableOpacity
    onPress={() => onChange(!value)}
    activeOpacity={0.8}
    className={`flex-row items-center justify-between p-4 rounded-2xl border ${
      value ? "bg-blue-50 border-blue-200" : "bg-white border-gray-300"
    }`}
  >
    <View className="flex-1 mr-3">
      <Text
        className={`font-semibold ${value ? "text-blue-700" : "text-gray-700"}`}
      >
        {label}
      </Text>

      {description && (
        <Text className="text-xs text-gray-400 mt-0.5">{description}</Text>
      )}
    </View>

    <View
      className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
        value ? "bg-blue-600 border-blue-600" : "border-gray-300"
      }`}
    >
      {value && <Ionicons name="checkmark" size={14} color="white" />}
    </View>
  </TouchableOpacity>
);
