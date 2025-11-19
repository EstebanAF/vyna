import React, { useCallback, useEffect, useState } from 'react'
import { View, StatusBar, StyleSheet } from 'react-native'
import Daily from '@daily-co/react-native-daily-js'
import CallPanel from './CallPanel'
import Tray from './Tray'
import CallObjectContext from './CallObjectContext'
import { logDailyEvent } from './utils'
import { useOrientation, Orientation } from './useOrientation'

// Internal state values as JS constant
const InternalState = {
  Idle: 'Idle',
  Joining: 'Joining',
  Joined: 'Joined',
  Leaving: 'Leaving',
  Error: 'Error'
}

export default function DailyComponent({ url }) {
  const [state, setState] = useState(InternalState.Idle)
  const [callObject, setCallObject] = useState(null)
  const orientation = useOrientation()

  useEffect(() => {
    if (!url) return
    const newCallObject = Daily.createCallObject()
    setCallObject(newCallObject)
    return () => {
      // Best-effort cleanup if component unmounts
      if (newCallObject && typeof newCallObject.destroy === 'function') {
        newCallObject.destroy().catch(() => {})
      }
    }
  }, [url])

  useEffect(() => {
    if (!callObject) return

    const events = ['joined-meeting', 'left-meeting', 'error']

    const handleMeetingEvent = (event) => {
      logDailyEvent(event)
      switch (callObject.meetingState()) {
        case 'joined-meeting':
          setState(InternalState.Joined)
          break
        case 'left-meeting':
          callObject.destroy().then(() => {
            setState(InternalState.Idle)
            setCallObject(null)
          })
          break
        case 'error':
          setState(InternalState.Error)
          break
        default:
          break
      }
    }

    // Initialize once
    handleMeetingEvent()
    events.forEach((ev) => callObject.on(ev, handleMeetingEvent))
    return () => {
      events.forEach((ev) => callObject.off(ev, handleMeetingEvent))
    }
  }, [callObject])

  useEffect(() => {
    if (!callObject) return
    const handleAppMessage = (event) => {
      if (event) {
        logDailyEvent(event)
        if (event.fromId) {
          console.log(`received app message from ${event.fromId}: `, event.data)
        }
      }
    }
    callObject.on('app-message', handleAppMessage)
    return () => callObject.off('app-message', handleAppMessage)
  }, [callObject])

  useEffect(() => {
    if (!callObject || !url) return
    callObject
      .join({ url })
      .then(() => setState(InternalState.Joining))
      .catch(() => {
        // fatal join errors are surfaced via 'error' handler
      })
  }, [callObject, url])

  const leaveCall = useCallback(() => {
    if (!callObject) return
    if (state === InternalState.Error) {
      callObject.destroy().then(() => {
        setCallObject(null)
        setState(InternalState.Idle)
      })
    } else {
      setState(InternalState.Leaving)
      callObject.leave()
    }
  }, [callObject, state])

  const showCallPanel = [InternalState.Joining, InternalState.Joined, InternalState.Error].includes(
    state
  )
  const enableCallButtons = [InternalState.Joined, InternalState.Error].includes(state)

  return (
    <CallObjectContext.Provider value={callObject}>
      <StatusBar barStyle="dark-content" />
      <View
        style={[
          styles.callContainerBase,
          orientation === Orientation.Landscape ? styles.callContainerLandscape : null
        ]}>
        {showCallPanel && <CallPanel roomUrl={url} />}
        <Tray
          onClickLeaveCall={leaveCall}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1000 }}
        />
      </View>
    </CallObjectContext.Provider>
  )
}

const styles = StyleSheet.create({
  callContainerBase: {
    position: 'absolute',
    width: '100%',
    height: '100%'
  },
  callContainerLandscape: {
    flexDirection: 'row'
  }
})
