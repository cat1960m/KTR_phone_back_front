import {  StyleSheet, View } from "react-native";
import { MenuItem } from "./MenuItem";

export const Menu = () => {
  return (
    <View style={styles.items}>
      <MenuItem href="/login" name="Login"/>
      <MenuItem href="/scanner" name="Scanner" />
      <MenuItem href="/history" name="History" />
    </View>
  );
};

const styles = StyleSheet.create({
items: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    height: 30,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "lightgray",
    marginTop: 40,
    paddingHorizontal: 20,
  }});
