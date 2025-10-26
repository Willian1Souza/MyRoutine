// app/_layout.tsx
import { Stack } from 'expo-router';
import { ThemeProvider } from './contexts/ThemeContext';

export default function RootLayout() {
  return (
    // Envolve todo o aplicativo com o provedor de tema
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* A tela de login é a tela inicial */}
        <Stack.Screen name="login" />
        {/* O grupo (tabs) contém a navegação principal após o login */}
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}