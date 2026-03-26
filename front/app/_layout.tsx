import { Menu } from "@/layout/Menu";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ header: () => <Menu /> }} />
    </>
  );
}
