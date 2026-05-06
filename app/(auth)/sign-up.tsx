import { View, Text, ScrollView, Image, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSignUp, useAuth, useSignIn,  } from '@clerk/expo';
import { Link, Redirect, useRouter } from 'expo-router';

//Signup → OTP → finalize() → Session created → isSignedIn = true → redirect 🚀
export default function SignUp() {

  const {signUp, errors, fetchStatus} = useSignUp()
  const {isSignedIn} = useAuth();

  const router  = useRouter();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  
  const isLoading = fetchStatus === 'fetching';

  useEffect(() => {
    if (signUp.status === 'complete' || isSignedIn) {//|| → “either works”
      //👉 || = “at least ONE condition must be true”
      router.replace('/(root)/(tabs)')
    }
  }, [isSignedIn, router, signUp.status])

  const onSignUpPress = async () => {
    const { error } = await signUp.password({
      emailAddress: email,
      password,
      firstName,
      lastName,
    })

    if (error){
      alert(error.message)
    }
    if (!error) await signUp.verifications.sendEmailCode();
  }


  // 🏡 Kid version
  // You type the secret code 📩
  // App asks Clerk: “Is this code correct?”
  // If correct ✅
  // Clerk says: “You’re verified!” 🎉
  // App logs you in
  // App takes you to home 🏠
  const onVerifyPress = async () => {
    await signUp.verifications.verifyEmailCode({
      code,
    })

    if(signUp.status === 'complete') {//Checks: signup + OTP fully done ✅
      await signUp.finalize({//Calls finalize() → creates session (logs user in) 🔐
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          router.replace(url as any);
        }
      })
    }
  }

  // 🎯 Combined meaning
  // 👉 All together means:
  // “User filled all info, but email is not verified yet”
  if (
    signUp.status === "missing_requirements" &&//👉 “Signup is not fully done yet”
    signUp.unverifiedFields.includes("email_address") && //👉 “Email is NOT verified yet” 📧
    signUp.missingFields.length === 0 //👉 “No fields are missing User already filled everything: email ✅ password ✅ name ✅
  ) {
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
           onPress={() => signUp.verifications.sendEmailCode()}
           className="py-2"
         >
           <Text className="text-blue-600">I need a new code</Text>
         </TouchableOpacity>
       </View>
     );
  }



  return (
   <ScrollView contentContainerStyle={{ flexGrow: 1}}
   className='bg-white'
   keyboardShouldPersistTaps="handled"
   >

    <View className='flex-1 justify-center px-6 py-12'>
      <Image 
        source={require('@/assets/images/logo.jpg')}
        className='w-32 h-16 mb-8'
        resizeMode='contain'
      />
      <Text className='text-3xl font-bold text-gray-800 mb-2'>
        Create Account
      </Text>

      <Text className='text-gray-500 mb-8'>
        Find your dream home today
      </Text>

      <View className='flex-row gap-3 mb-4'>
        <TextInput className='flex-1 border border-gray-300 rounded-xl px-5 py-3'
        placeholder='First Name'
        placeholderTextColor="#9CA3AF"
        value={firstName}
        onChangeText={setFirstName}
        autoCapitalize='words' />

        <TextInput className='flex-1 border border-gray-300 rounded-xl px-5 py-3'
        placeholder='Last Name'
        placeholderTextColor="#9CA3AF"
        value={lastName}
        onChangeText={setLastName}
        autoCapitalize='words' />
      </View>

      <TextInput className='w-full border border-gray-300 
        rounded-xl px-5 py-3 mb-4'

        placeholder='Email Address'
        placeholderTextColor="#9CA3AF"
        value={email}
        onChangeText={setEmail}
        keyboardType='email-address'
        autoCapitalize='words' />
        {errors.fields.emailAddress && (
          <Text className='text-red-500 mb-4'>
            {errors.fields.emailAddress.message}
          </Text>
        )}

        
      <TextInput className='w-full border border-gray-300 
        rounded-xl px-5 py-3 mb-4'

        placeholder='Password'
        placeholderTextColor="#9CA3AF"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize='words' />
         {errors.fields.password && (
          <Text className='text-red-500 mb-4'>
            {errors.fields.password.message}
          </Text>
        )}

      <TouchableOpacity
      onPress={onSignUpPress}
      disabled={isLoading} className='w-full
      bg-blue-600 py-4 rounded-xl items-center mb-4'>
        
        {isLoading ? (
          <ActivityIndicator color='white' />
        ) : (
          <Text className='text-white font-bold text-base'> Sign Up</Text>
        )}

      </TouchableOpacity>
      
      <View className='flex-row justify-center'>
          <Text className='text-gray-500'>Already have an account?</Text>

        <Link href='/sign-in'>
           <Text className='text-blue-600 font-semibold'>Sign In</Text>
        </Link>
      </View>

      <View nativeID='clerk-captcha'/>
    </View>
    
   </ScrollView>
  )
}