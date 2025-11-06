import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import DailyComponent from '../../components/daily/daily'
import { fetchRoomJoinUrl } from '../../lib/api'

export default function Meeting() {
  const { roomID } = useLocalSearchParams()
  const [url, setUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const getUrl = async () => {
      const url = await fetchRoomJoinUrl(roomID)
      if (!url) {
        return router.back()
      }
      setUrl(url)
      setLoading(false)
    }
    getUrl()
  }, [roomID])

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-foreground mb-3">Loading...</Text>
      </View>
    )
  }

  return <DailyComponent url={url} />
}
