import { View,Image, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native'
import React, { useCallback, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, Tabs, useFocusEffect, useRouter } from 'expo-router';
import { Property } from '@/types';
import { supabase } from '@/lib/supabase';
import { useUser } from '@clerk/expo';
import search from './search';
import Ionicons from '@expo/vector-icons/Ionicons';
import FeaturedCard from '@/components/FeaturedCard';
import PropertyCard from '@/components/PropertyCard';



export default function HomeScreen() {

  const { user } = useUser();
  const router = useRouter();

  const [featured, setFeatured] = useState<Property[]>([])
  const [recommended, setRecommended] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  console.log(featured, recommended)

  const fetchProperties = async () => {
    setLoading(true);

    const {data: featuredData } = await supabase
    .from('properties')
    .select('*')
    .eq('is_featured', true)
    .order('created_at', { ascending: false });
    
    const {data: recommendedData } = await supabase
      .from('properties')
      .select('*')
      .eq('is_featured', false)
      .order('created_at', { ascending: false });

    setFeatured(featuredData ?? [])
    setRecommended(recommendedData ?? [])
    setLoading(false);
  }

  useFocusEffect(
    useCallback(() => {
      fetchProperties();
    },[])
  )
  //useEffect → runs once on first load
  // useFocusEffect → runs every time screen is focused 
  
  return (
    <SafeAreaView className='flex-1 bg-gray-50'>
      <FlatList
        data={recommended}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100}}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* HEADER */}
              <View className='flex-row items-center justify-between
                  px-5 pt-4 pb-5'>
                <Image 
                  source={require("../../../assets/images/logo.jpg")}
                  style={{ width: 90, height: 36}}
                  resizeMode='contain'
                 />
                 <View className='items-end'>
                    <Text>Good Morning</Text>
                    <Text className='text-gray-900 text-base font-bold'>
                      {user?.firstName ?? "User"}
                    </Text>
                  </View>
              </View>
            {/* Search Bar  */}
            <TouchableOpacity
              className='mx-5 mb-6 flex-row items-center bg-white rounded-2xl px-4
              py-3 gap-3'
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height:1},
                shadowOpacity: 0.06,
                shadowRadius: 6,
                elevation: 2,
              }}
              onPress={() => router.push('/(root)/(tabs)/search')}
            >
              <Ionicons name='search-outline' size={18} color='#9CA3AF' />
              <Text className='text-gray-400 text-sm flex-1'>
                Search properties,cities  
              </Text>

              <TouchableOpacity
                onPress={() => router.push('/(root)/(tabs)/search')}
                className='w-8 h-8 bg-blue-600 rounded-xl items-center'
              >
                <Ionicons name='options-outline' size={15} color='white' />
              </TouchableOpacity>
               
            </TouchableOpacity>

            {/* Featured Section  */}
            <View className='mb-6'>
              <Text className='text-gray-900 text-lg font-bold px-5 mb-4'>
                featured
              </Text>

              {loading ? (
                <ActivityIndicator size='small'
                color='#2563EB'
                className='py-10'
                />
              ) : (
              <FlatList
                data={featured}
                keyExtractor={item=> item.id}
                renderItem={({item}) => <FeaturedCard property={item} />}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20 }}
              /> 
              )}
            </View>

            {/* Recommended Header  */}
          </View>
        }

        renderItem={( {item}) => (
          <View className='px-5'>
            <PropertyCard property={item}/>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View className='items-center py-10'>
              <Text className='text-gray-400'>No Properties Were Found</Text>
            </View>
          ) : null
        } 

        />
    </SafeAreaView>
  )
}
