import React, { useState, useCallback, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { logDailyEvent } from './utils'
import { useCallObject } from './useCallObject'
import theme from './theme'
import { router } from 'expo-router'
import TrayButton from './TrayButton'
import { useOrientation, Orientation } from './useOrientation'

/**
 * Gets [isCameraMuted, isMicMuted].
 * This function is declared outside Tray() so it's not recreated every render
 * (which would require us to declare it as a useEffect dependency).
 */
function getStreamStates(callObject) {
  let isCameraMuted = false,
    isMicMuted = false,
    isShareScreenOff = false
  if (callObject && callObject.participants() && callObject.participants().local) {
    const localParticipant = callObject.participants().local
    isCameraMuted = !callObject.localVideo()
    isMicMuted = !callObject.localAudio()
    isShareScreenOff = ['blocked', 'off'].includes(localParticipant.tracks.screenVideo.state)
  }
  return [isCameraMuted, isMicMuted, isShareScreenOff]
}

// type Props = {
//   onClickLeaveCall: () => void;
//   disabled: boolean;
// };

export const TRAY_HEIGHT = 90

export default function Tray() {
  const callObject = useCallObject()
  const [isCameraMuted, setCameraMuted] = useState(false)
  const [isMicMuted, setMicMuted] = useState(false)
  const [isShareScreenOff, setShareScreenOff] = useState(false)
  const orientation = useOrientation()

  const toggleCamera = useCallback(() => {
    callObject?.setLocalVideo(isCameraMuted)
  }, [callObject, isCameraMuted])

  const toggleMic = useCallback(() => {
    callObject?.setLocalAudio(isMicMuted)
  }, [callObject, isMicMuted])

  /**
   * Start listening for participant changes when callObject is set (i.e. when the component mounts).
   * This event will capture any changes to your audio/video mute state.
   */
  useEffect(() => {
    if (!callObject) {
      return
    }

    const handleNewParticipantsState = (event) => {
      event && logDailyEvent(event)
      const [cameraMuted, micMuted, shareScreenOff] = getStreamStates(callObject)
      setCameraMuted(cameraMuted)
      setMicMuted(micMuted)
      setShareScreenOff(shareScreenOff)
    }

    // Use initial state
    handleNewParticipantsState()

    // Listen for changes in state
    callObject.on('participant-updated', handleNewParticipantsState)

    // Stop listening for changes in state
    return function cleanup() {
      callObject.off('participant-updated', handleNewParticipantsState)
    }
  }, [callObject])

  return (
    <View
      style={[
        styles.containerBase,
        orientation === Orientation.Portrait ? styles.containerPortrait : styles.containerLandscape
      ]}>
      <View
        style={
          orientation === Orientation.Portrait ? styles.controlsPortrait : styles.controlsLandscape
        }>
        <TrayButton
          disabled={false}
          onPress={toggleMic}
          muted={isMicMuted}
          text={isMicMuted ? 'Unmute' : 'Mute'}
          type="mic"
        />
        <TrayButton
          disabled={false}
          onPress={toggleCamera}
          muted={isCameraMuted}
          text={isCameraMuted ? 'Turn on' : 'Turn off'}
          type="camera"
        />
      </View>
      <TrayButton disabled={false} onPress={() => router.back()} text="Leave" type="leave" />
    </View>
  )
}

const styles = StyleSheet.create({
  containerBase: {
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.greyLight,
    borderTopColor: theme.colors.grey,
    zIndex: 1000
  },
  containerPortrait: {
    width: '100%',
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 12
  },
  containerLandscape: {
    height: '100%',
    position: 'absolute',
    right: 0,
    flexDirection: 'column-reverse',
    borderLeftWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 16
  },
  controlsPortrait: {
    flexDirection: 'row'
  },
  controlsLandscape: {
    flexDirection: 'column-reverse'
  }
})
