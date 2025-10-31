import { Text, View, TextInput } from 'react-native'
import { useState } from 'react'
import { Link } from 'expo-router'

export default function Index() {
  const [roomId, setRoomId] = useState('')

  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <Text className="mb-4 text-2xl font-bold text-foreground">Join a Daily call</Text>
      <View className="w-full">
        <Text className="mb-2 text-foreground">Daily room ID</Text>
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
        <Link href={`/(tabs)/${roomId}`}>Join call</Link>
      </View>
    </View>
  )
}
