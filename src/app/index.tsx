import { Redirect } from 'expo-router';

export default function Index() {
  // Przekierowanie do logowania - główna logika autoryzacji odbywa się w _layout.tsx
  // Ale ten plik jest wymagany by zniknął domyślny ekran startowy Expo
  return <Redirect href="/(auth)/login" />;
}
