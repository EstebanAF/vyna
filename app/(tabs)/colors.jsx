import { useColorScheme } from 'nativewind'

import { View, Text, Button, ScrollView } from 'react-native'

export default function Colors() {
  const { colorScheme, setColorScheme, toggleColorScheme } = useColorScheme()

  // list all theme vars in order from global.css
  const vars = [
    { name: 'background', className: 'bg-background' },
    { name: 'foreground', className: 'bg-foreground' },
    { name: 'primary', className: 'bg-primary' },
    { name: 'primary-foreground', className: 'bg-primary-foreground' },
    { name: 'accent', className: 'bg-accent' },
    { name: 'accent-foreground', className: 'bg-accent-foreground' },
    { name: 'muted', className: 'bg-muted' },
    { name: 'muted-foreground', className: 'bg-muted-foreground' },
    { name: 'border', className: 'bg-border' },
    { name: 'card', className: 'bg-card' },
    { name: 'card-foreground', className: 'bg-card-foreground' },
    { name: 'ring', className: 'bg-ring' },
    { name: 'input', className: 'bg-input' }
  ]

  function handleToggleTheme() {
    toggleColorScheme()
  }
  function handleDarkTheme() {
    setColorScheme('dark')
  }
  function handleLightTheme() {
    setColorScheme('light')
  }

  return (
    <ScrollView className="flex-1 bg-background">
      <View className="items-center justify-center py-12">
        <Text className="mb-4 text-2xl font-bold text-foreground">Colors</Text>
        <Text className="mb-2 text-foreground">Theme: {colorScheme}</Text>
        <View className="flex-row gap-3 mb-6">
          <Button onPress={handleToggleTheme} title="Toggle theme" />
          <Button onPress={handleDarkTheme} title="Dark" />
          <Button onPress={handleLightTheme} title="Light" />
        </View>
        {vars.map((v) => (
          <View
            key={v.name}
            className={`w-60 h-10 rounded-md flex-row items-center px-3 mb-3 ${v.className}`}
            style={{
              borderWidth: 1,
              borderColor: 'rgba(0,0,0,0.1)'
            }}>
            <Text className="text-base font-medium text-foreground mr-2" style={{ width: 110 }}>
              {v.name}
            </Text>
            <View className={`flex-1 h-6 rounded ${v.className}`} />
          </View>
        ))}
      </View>
    </ScrollView>
  )
}
