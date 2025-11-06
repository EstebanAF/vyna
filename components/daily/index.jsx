import React, { useEffect, useRef, useState, useCallback } from 'react'
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native'
import Daily, { DailyMediaView } from '@daily-co/react-native-daily-js'

export default function DailyComponent({ url }) {
  const callRef = useRef(null)
  const [joined, setJoined] = useState(false)
  const [videoTrack, setVideoTrack] = useState(null)
  const [audioTrack, setAudioTrack] = useState(null)
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)

  useEffect(() => {
    const call = Daily.createCallObject()
    callRef.current = call

    call.join({ url }).then(() => {
      setJoined(true)
      setVideoTrack(call.localVideoTrack)
      setAudioTrack(call.localAudioTrack)
    })

    // Listen for local track updates
    function updateTracks() {
      setVideoTrack(call.localVideoTrack)
      setAudioTrack(call.localAudioTrack)
    }
    call.on('local-video', updateTracks)
    call.on('local-audio', updateTracks)

    return () => {
      call.leave().finally(() => call.destroy())
      callRef.current = null
    }
  }, [url])

  const toggleMic = useCallback(() => {
    const call = callRef.current
    if (!call) return
    if (micOn) {
      call.setLocalAudio(false)
      setMicOn(false)
    } else {
      call.setLocalAudio(true)
      setMicOn(true)
    }
  }, [micOn])

  const toggleCamera = useCallback(() => {
    const call = callRef.current
    if (!call) return
    if (cameraOn) {
      call.setLocalVideo(false)
      setCameraOn(false)
    } else {
      call.setLocalVideo(true)
      setCameraOn(true)
    }
  }, [cameraOn])

  const leaveCall = useCallback(() => {
    const call = callRef.current
    if (call) {
      call.leave().finally(() => {
        call.destroy()
        callRef.current = null
        setJoined(false)
        setVideoTrack(null)
        setAudioTrack(null)
      })
    }
  }, [])

  return (
    <View style={{ flex: 1 }}>
      <DailyMediaView
        videoTrack={cameraOn ? videoTrack : null}
        audioTrack={micOn ? audioTrack : null}
        mirror
        style={{ width: '100%', height: '100%', position: 'absolute' }}
        objectFit="cover"
      />
      <View style={styles.controlsContainer}>
        <TouchableOpacity onPress={toggleMic} style={styles.controlButton}>
          <Text style={{ color: micOn ? '#222' : '#d32f2f' }}>{micOn ? 'Mic On' : 'Mic Off'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={toggleCamera} style={styles.controlButton}>
          <Text style={{ color: cameraOn ? '#222' : '#d32f2f' }}>
            {cameraOn ? 'Camera On' : 'Camera Off'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={leaveCall}
          style={[styles.controlButton, { backgroundColor: '#d32f2f' }]}>
          <Text style={{ color: '#fff' }}>Leave Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  controlsContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 40,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    gap: 24,
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  controlButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: 8,
    borderRadius: 28,
    alignItems: 'center',
    elevation: 3
  }
})
