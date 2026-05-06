import {
  View,
  Text,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useAuth, useSignIn } from "@clerk/expo";
import { Link, Redirect, useRouter } from "expo-router";

//Signup → OTP → finalize() → Session created → isSignedIn = true → redirect 🚀
export default function SignUp() {
  const { signIn, errors, fetchStatus } = useSignIn();

  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const isLoading = fetchStatus === "fetching";

  const onSignInPress = async () => {
    const { error } = await signIn.password({
      emailAddress: email,
      password,
    });

    if (error) {
      alert(error.message);
    }

    //👉 “If login is complete → create session → check extra tasks → if none → go to home”
    // 🧒 Simple analogy
    // password() → you showed ID at door 🪪
    // status === complete → guard says “you’re valid” ✅
    // finalize() → guard gives you access card 🎫
    if (signIn.status === "complete") {
      // ✅ Login successful (password correct)
      await signIn.finalize({
        // 🔐 Create session (user is now logged in)
        navigate: ({ session, decorateUrl }) => {
          // 📦 Clerk gives session + helper
          if (session?.currentTask) {
            // ⚠️ Check if user must complete extra step
            console.log(session?.currentTask); // 🪵 Log task (MFA, profile, etc.)
            return; // 🛑 Stop navigation until task is done
          }
          const url = decorateUrl("/"); // 🔗 Prepare safe home URL
          router.replace(url as any); // 🚀 Redirect user to home screen
        },
      });
    } else if (signIn.status === "needs_second_factor") {
      // 🔐 MFA required (2FA)
      await signIn.mfa.sendPhoneCode(); // 📩 Send OTP to user's phone
    } else if (signIn.status === "needs_client_trust") {
      // 🛡️ Device not trusted
      const emailCodeFactor = signIn.supportedSecondFactors.find(
        // 🔍 Find email OTP option
        (factor) => factor.strategy === "email_code",
        //[
        //   { strategy: "phone_code" },
        //   { strategy: "email_code" }
        // ]
        //👉 It loops through each item in the array
        // first item → factor = { strategy: "phone_code" }
        // second item → factor = { strategy: "email_code" }
      );
      if (emailCodeFactor) {
        // ✅ If email OTP is available
        await signIn.mfa.sendEmailCode(); // 📧 Send OTP to email
      }
    } else {
      // ❌ Any other unexpected state
      console.log("Sign-in attempt not complete:", signIn); // 🪵 Debug info
    }
  };
  const onVerifyPress = async () => {
    await signIn.mfa.verifyEmailCode({
      code,
    });

    if (signIn.status === "complete") {
      //Checks: signup + OTP fully done ✅
      await signIn.finalize({
        //Calls finalize() → creates session (logs user in) 🔐
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }
          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    }
  };

  // 🎯 Combined meaning
  // 👉 All together means:
  // “User filled all info, but email is not verified yet”
  if (signIn.status === "needs_client_trust") {
    return (
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("@/assets/images/logo.jpg")}
          className="w-32 h-16 mb-8"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Verify Account Here
        </Text>

        <Text className="text-gray-500 mb-8">
          We send an email to this {email}
        </Text>

        <View className="flex-row gap-3 mb-4">
          <TextInput
            className="flex-1 border border-gray-300 rounded-xl px-5 py-3"
            placeholder="Enter Verifaction Code"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            value={code}
            onChangeText={setCode}
          />
          {errors.fields.code && (
            <Text className="text-red-500 mb-4">
              {errors.fields.code.message}
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={onVerifyPress}
          //disabled={isLoading} prevents double clicking while request runs
          disabled={isLoading}
          className="w-full
        bg-blue-600 py-4 rounded-xl items-center mb-4"
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">Verify</Text>
          )}
        </TouchableOpacity>

        {/* I Need a new Code */}
        <TouchableOpacity
          onPress={() => signIn.mfa.sendEmailCode()}
          className="py-2"
        >
          <Text className="text-blue-600">I need a new code</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      className="bg-white"
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("@/assets/images/logo.jpg")}
          className="w-32 h-16 mb-8"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Welcome Back
        </Text>

        <Text className="text-gray-500 mb-8">Pls Sign In Your Account</Text>

        <TextInput
          className="w-full border border-gray-300 
        rounded-xl px-5 py-3 mb-4"
          placeholder="Email Address"
          placeholderTextColor="#9CA3AF"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="words"
        />
        {errors.fields.identifier && (
          <Text className="text-red-500 mb-4">
            {errors.fields.identifier.message}
          </Text>
        )}

        <TextInput
          className="w-full border border-gray-300 
        rounded-xl px-5 py-3 mb-4"
          placeholder="Password"
          placeholderTextColor="#9CA3AF"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="words"
        />
        {errors.fields.password && (
          <Text className="text-red-500 mb-4">
            {errors.fields.password.message}
          </Text>
        )}

        <TouchableOpacity
          onPress={onSignInPress}
          disabled={isLoading}
          className="w-full
      bg-blue-600 py-4 rounded-xl items-center mb-4"
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base"> Sign In</Text>
          )}
        </TouchableOpacity>

        <View className="flex-row justify-center">
          <Text className="text-gray-500">Dont have an account?</Text>

          <Link href="/sign-up">
            <Text className="text-blue-600 font-semibold">Sign Up</Text>
          </Link>
        </View>

        <View nativeID="clerk-captcha" />
      </View>
    </ScrollView>
  );
}


