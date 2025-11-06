import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import theme from './theme'
import { useOrientation, Orientation } from './useOrientation'
import { robotID } from './utils'
import ScreenShareIcon from './Icon'

// type Props = {
//   disabled?: boolean;
//   onPress: () => void;
//   muted?: boolean;
//   robotId?: string;
//   text: string;
//   type: 'mic' | 'camera' | 'leave' | 'screenShare';
// };

export default function TrayButton({
  disabled = false,
  onPressButton,
  muted = false,
  robotId = 'robots-leave-button',
  text,
  type
}) {
  const orientation = useOrientation()
  const isLeaveButton = type === 'leave'
  const isScreenShareButton = type === 'screenShare'
  const iconStyle = [
    styles.iconBase,
    orientation === Orientation.Portrait ? styles.iconPortrait : styles.iconLandscape,
    disabled && styles.disabled,
    isLeaveButton && styles.iconLeave
  ]
  if (!isLeaveButton) {
    robotId = `robots-btn-${type.slice(0, 3)}-${muted ? 'mute' : 'unmute'}`
  }

  const getSource = () => {
    switch (type) {
      case 'camera':
        return muted
          ? require('../../assets/daily/camera-off.png')
          : require('../../assets/daily/camera.png')
      case 'mic':
        return muted
          ? require('../../assets/daily/mic-off.png')
          : require('../../assets/daily/mic.png')
      case 'leave':
        return require('../../assets/daily/leave.png')
    }
  }

  const getButtonIcon = () => {
    if (isScreenShareButton) {
      return <ScreenShareIcon style={iconStyle} fill={muted ? 'red' : 'black'} />
    }
    const source = getSource() //TODO convert in the future everything to SVG
    const imageIcon = <Image style={iconStyle} source={source} />
    return imageIcon
  }

  return (
    <Pressable
      onPress={() => onPressButton(!muted)}
      disabled={disabled}
      {...robotID(robotId)}
      style={{ zIndex: 1231231000 }}
      asChild>
      {({ pressed }) => (
        <View style={[styles.controlContainer, { opacity: pressed ? 0.8 : 1 }]}>
          {getButtonIcon()}
          <Text style={[styles.controlText, (muted || isLeaveButton) && styles.offText]}>
            {text}
          </Text>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  iconBase: {
    height: 32,
    width: 32,
    backgroundColor: theme.colors.greyLight
  },
  iconPortrait: {
    marginHorizontal: 16
  },
  iconLandscape: {
    marginTop: 16
  },
  iconLeave: {
    height: 28,
    width: 36
  },
  disabled: {
    opacity: 0.6
  },
  controlContainer: {
    alignItems: 'center'
  },
  controlText: {
    fontWeight: '500',
    paddingTop: 4,
    color: theme.colors.blueDark
  },
  offText: {
    color: theme.colors.red
  }
})
