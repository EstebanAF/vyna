import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Button } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import DailyComponent from '../../components/daily/daily'

export default function Meeting() {
  const { roomID } = useLocalSearchParams()

  const url = useMemo(() => {
    const id = String(roomID || '').trim()
    if (!id) return ''
    if (/^https?:\/\//.test(id)) return id
    return `https://vyna.daily.co/${id}`
  }, [roomID])

  const [error, setError] = useState(null)

  useEffect(() => {
    if (!url) {
      setError('Missing room ID')
    }
    if (error) {
      setError(null)
    }
  }, [url, error])

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-foreground mb-3">{error}</Text>
        <Button title="Back" onPress={() => router.back()} />
      </View>
    )
  }

  return <DailyComponent url={url} />
}
