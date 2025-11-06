import { Text, View, TextInput, Pressable, Alert, Platform, PermissionsAndroid } from 'react-native'
import { useRef, useState } from 'react'
import { router } from 'expo-router'
import { mediaDevices } from '@daily-co/react-native-webrtc'
import RoomsList from '../../components/RoomsList'
import { fetchRoomJoinUrl } from '../../lib/api'

export default function Index() {
  const [roomId, setRoomId] = useState('')
  const roomsRef = useRef(null)

  const requestPermissions = async () => {
    try {
      if (Platform.OS === 'android') {
        // Request permissions individually for Android
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          PermissionsAndroid.PERMISSIONS.CAMERA
        ])

        const audioGranted =
          granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] ===
          PermissionsAndroid.RESULTS.GRANTED
        const cameraGranted =
          granted[PermissionsAndroid.PERMISSIONS.CAMERA] === PermissionsAndroid.RESULTS.GRANTED

        if (!audioGranted && !cameraGranted) {
          Alert.alert('Permission error', 'Both camera and microphone permissions are required.')
          return
        }
        if (!audioGranted) {
          Alert.alert('Permission error', 'Microphone permission is required.')
          return
        }
        if (!cameraGranted) {
          Alert.alert('Permission error', 'Camera permission is required.')
          return
        }
      }
      // Try to access the devices, triggers iOS permission prompt & verifies Android granted
      const stream = await mediaDevices.getUserMedia({ audio: true, video: true })
      stream.getTracks().forEach((track) => track.stop())
      Alert.alert('Permissions granted', 'Camera and microphone permissions have been granted.')
    } catch (error) {
      Alert.alert('Permission error', String(error?.message ?? error))
    }
  }

  return (
    <View className="flex-1 items-center justify-start bg-background px-6 py-10">
      <Text className="mb-4 text-2xl font-bold text-foreground">Join a Daily call</Text>
      <View className="w-full">
        <Text className="mb-2 text-foreground">room ID</Text>
        <TextInput
          value={roomId}
          onChangeText={setRoomId}
          placeholder="example-room"
          placeholderTextColor="#888"
          className="w-full rounded-md bg-card text-foreground px-3 py-2"
          style={{ borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' }}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View className="h-3" />

        <Pressable
          onPress={async () => {
            if (!roomId) return
            try {
              const url = await fetchRoomJoinUrl(roomId)
              if (url && roomsRef.current?.addRoom) {
                roomsRef.current.addRoom({ name: roomId, url })
              }
              router.push(`/${roomId}`)
            } catch (_e) {
              router.push(`/${roomId}`)
            }
          }}
          className="text-foreground bg-blue-500 px-3 py-2 rounded-md text-center test-lg">
          <Text className="text-foreground font-medium text-center">Join call</Text>
        </Pressable>
      </View>
      <Pressable
        onPress={requestPermissions}
        className="mt-2 w-full rounded-md  px-3 py-2 items-center bg-gray-50"
        style={{ borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' }}>
        <Text className="text-foreground font-medium">
          Request camera and microphone permissions
        </Text>
      </Pressable>
      <View className="w-full mt-8">
        <Text className="mb-3 text-xl font-semibold text-foreground">Rooms</Text>
        <RoomsList ref={roomsRef} />
      </View>
    </View>
  )
}
