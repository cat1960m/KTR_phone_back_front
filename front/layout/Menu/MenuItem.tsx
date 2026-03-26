import { Link, usePathname } from "expo-router";
import { StyleSheet, View } from "react-native";

export const MenuItem = ({
  name,
  href,
}: {
  name: "Login" | "Scanner" | "History";
  href?: any;
}) => {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href ?? "/login"}
      style={active ? styles.active : styles.itemText}
    >
      {name}
    </Link>
  );
};

const styles = StyleSheet.create({
  item: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  itemText: {
    color: "blue",
    textDecorationLine: "underline",
  },
  active: {
    color: "blue",
    fontWeight: "bold",
    fontSize: 20,
  },
});
