
import { useAuth } from '@clerk/expo'
import { Redirect } from 'expo-router'


//loaded means while cheching database this is proccess is called loaded

export default function index() {
  const { isSignedIn, isLoaded } = useAuth()//useAuth() 👮
  
  if(!isLoaded) return null;//untill checking is not finshed dont show anything

  if (isSignedIn) return <Redirect href="/(root)/(tabs)" />
  //if not sign in go to sign up page clean way of writing if else
  return <Redirect href="/sign-up" />
}

