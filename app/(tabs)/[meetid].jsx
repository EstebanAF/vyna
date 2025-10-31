import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Button } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import Daily, { DailyMediaView } from '@daily-co/react-native-daily-js'

function isPlayable(trackState) {
  return trackState && trackState.state === 'playable'
}

export default function Meeting() {
  const { roomId } = useLocalSearchParams()
  const url = useMemo(() => {
    try {
      return `https://vyna.daily.co/${roomId}`
    } catch {
      return String(roomId || '')
    }
  }, [roomId])

  const callRef = useRef(null)
  const [callItems, setCallItems] = useState({})
  const [isCamOn, setIsCamOn] = useState(true)
  const [isMicOn, setIsMicOn] = useState(true)

  useEffect(() => {
    let isMounted = true
    const setup = async () => {
      if (!url || !/^https?:\/\//.test(url)) return
      const call = Daily.createCallObject()
      callRef.current = call

      const updateFromParticipants = () => {
        const participants = call.participants()
        if (!isMounted) return
        setCallItems(participants)
      }

      call.on('participant-joined', updateFromParticipants)
      call.on('participant-updated', updateFromParticipants)
      call.on('participant-left', updateFromParticipants)
      call.on('joined-meeting', updateFromParticipants)
      call.on('left-meeting', updateFromParticipants)

      try {
        await call.join({ url })
      } catch (e) {
        console.warn('Failed to join:', e)
      }
    }
    setup()

    return () => {
      isMounted = false
      const call = callRef.current
      if (call) {
        call.off('participant-joined')
        call.off('participant-updated')
        call.off('participant-left')
        call.off('joined-meeting')
        call.off('left-meeting')
        call.leave().finally(() => call.destroy())
      }
      callRef.current = null
    }
  }, [url])

  const tiles = useMemo(() => {
    const entries = Object.entries(callItems)
    return entries.map(([id, p]) => {
      const videoTrack = isPlayable(p.tracks?.video) ? p.tracks.video.track : null
      const audioTrack = isPlayable(p.tracks?.audio) ? p.tracks.audio.track : null
      const isLocal = p.local === true
      return (
        <View key={id} className={`rounded-md overflow-hidden ${isLocal ? 'w-32 h-48' : 'flex-1'}`}>
          <DailyMediaView
            videoTrack={videoTrack}
            audioTrack={audioTrack}
            mirror={isLocal}
            style={{ width: '100%', height: '100%' }}
            objectFit="cover"
          />
        </View>
      )
    })
  }, [callItems])

  const toggleCam = async () => {
    const call = callRef.current
    if (!call) return
    const next = !isCamOn
    setIsCamOn(next)
    await call.setLocalVideo(next)
  }

  const toggleMic = async () => {
    const call = callRef.current
    if (!call) return
    const next = !isMicOn
    setIsMicOn(next)
    await call.setLocalAudio(next)
  }

  const leave = async () => {
    const call = callRef.current
    if (call) {
      try {
        await call.leave()
      } finally {
        call.destroy()
        callRef.current = null
      }
    }
    router.back()
  }

  if (!url || !/^https?:\/\//.test(url)) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-foreground mb-3">Invalid or missing Daily room URL.</Text>
        <Button title="Back" onPress={() => router.back()} />
      </View>
    )
  }

  return (
    <View className="flex-1 bg-background">
      <View className="flex-1 flex-row flex-wrap gap-2 p-2">
        {tiles.length > 0 ? (
          tiles
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-foreground">Joining…</Text>
          </View>
        )}
      </View>
      <View
        className="flex-row items-center justify-around p-3 border-t"
        style={{ borderColor: 'rgba(0,0,0,0.1)', borderTopWidth: 1 }}>
        <Button title={isCamOn ? 'Camera On' : 'Camera Off'} onPress={toggleCam} />
        <Button title={isMicOn ? 'Mic On' : 'Mic Off'} onPress={toggleMic} />
        <Button title="Leave" color="#ef4444" onPress={leave} />
      </View>
    </View>
  )
}
