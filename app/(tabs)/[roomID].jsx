import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { View, Text, Button } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import DailyComponent from '../../components/daily/daily'

async function api(roomID) {
  const url = `https://api-react-vyna.vercel.app/video-call/${roomID}`
  console.log('url', url)
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  })

  const data = await response.json()
  console.log('data', data.url)
  return data.url
}
export default function Meeting() {
  const { roomID } = useLocalSearchParams()
  const [url, setUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const getUrl = async () => {
      const url = await api(roomID)
      if (!url) {
        return router.back()
      }
      setUrl(url)
      setLoading(false)
    }
    getUrl()
  }, [])

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-foreground mb-3">Loading...</Text>
      </View>
    )
  }

  return <DailyComponent url={url} />
}
