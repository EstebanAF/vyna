import React, { useCallback, useEffect, useImperativeHandle, useState, forwardRef } from 'react'
import {
  View,
  Text,
  Pressable,
  FlatList,
  RefreshControl,
  Alert,
  ActivityIndicator
} from 'react-native'
import { router } from 'expo-router'
import { deleteRoomByName, deriveRoomNameFromUrl, fetchRoomsUrls } from '../lib/api'

const RoomsList = forwardRef(function RoomsList({ limit }, ref) {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadRooms = useCallback(
    async (isRefresh = false) => {
      try {
        if (!isRefresh) setLoading(true)
        const urls = await fetchRoomsUrls(typeof limit === 'number' ? limit : undefined)
        const mapped = urls.map((url) => ({ url, name: deriveRoomNameFromUrl(url) }))
        setRooms(mapped)
      } catch (e) {
        Alert.alert('Error', String(e?.message ?? e))
      } finally {
        if (!isRefresh) setLoading(false)
      }
    },
    [limit]
  )

  useEffect(() => {
    loadRooms(false)
  }, [loadRooms])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await loadRooms(true)
    setRefreshing(false)
  }, [loadRooms])

  useImperativeHandle(
    ref,
    () => ({
      addRoom: ({ name, url }) => {
        setRooms((prev) => {
          const filtered = prev.filter((r) => (r.name || '') !== name)
          return [{ name, url: url || '' }, ...filtered]
        })
      },
      refresh: () => {
        return loadRooms(true)
      }
    }),
    [loadRooms]
  )

  const handleJoin = useCallback((roomName) => {
    if (!roomName) return
    router.push(`/${roomName}`)
  }, [])

  const handleDelete = useCallback(async (roomName) => {
    try {
      const res = await deleteRoomByName(roomName)
      if (res?.deleted) {
        setRooms((prev) => prev.filter((r) => r.name !== roomName))
      } else {
        Alert.alert('Delete failed', `Room could not be deleted: ${roomName}`)
      }
    } catch (e) {
      Alert.alert('Error', String(e?.message ?? e))
    }
  }, [])

  const renderItem = useCallback(
    ({ item }) => {
      return (
        <View
          className="flex-row items-center justify-between rounded-md px-3 py-3 mb-2 bg-card"
          style={{ borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' }}>
          <View className="flex-1 pr-3">
            <Text numberOfLines={1} className="text-foreground font-medium">
              {item.name || 'unknown'}
            </Text>
            <Text numberOfLines={1} className="text-muted-foreground text-xs">
              {item.url}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => handleJoin(item.name)}
              className="bg-blue-500 rounded-md px-3 py-2 mr-2">
              <Text className="text-white font-medium">Join</Text>
            </Pressable>
            <Pressable
              onPress={() => handleDelete(item.name)}
              className="bg-red-500 rounded-md px-3 py-2">
              <Text className="text-white font-medium">Delete</Text>
            </Pressable>
          </View>
        </View>
      )
    },
    [handleDelete, handleJoin]
  )

  if (loading) {
    return (
      <View className="w-full items-center justify-center py-6">
        <ActivityIndicator />
        <Text className="mt-2 text-foreground">Loading rooms…</Text>
      </View>
    )
  }

  if (!rooms.length) {
    return (
      <View className="w-full items-center justify-center py-6">
        <Text className="text-foreground">No rooms available</Text>
        <Pressable
          onPress={onRefresh}
          className="mt-3 bg-gray-100 rounded-md px-3 py-2"
          style={{ borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' }}>
          <Text className="text-foreground">Reload</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <FlatList
      data={rooms}
      keyExtractor={(item) => item.url || item.name}
      renderItem={renderItem}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={{ paddingTop: 8 }}
    />
  )
})

export default RoomsList
