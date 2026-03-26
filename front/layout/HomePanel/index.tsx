import { COMMON_PADDING } from "@/constants/ui";
import { StyleSheet, View } from "react-native";
import { ActionMenuItem } from "../AssignNewIdentToOrderPanel/Components/ActionMenuItem";

export type Props = {
  setIsManual: (data: boolean) => void;
};

export const HomePanel = ({ setIsManual }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.home} />
      <View style={styles.homeMiddle}>
        <ActionMenuItem
          header="Code invalid ?"
          text="Manual input"
          onPress={() => setIsManual(true)}
          iconEntypo="hand"
          inRect
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: COMMON_PADDING,
  },
  home: {
    backgroundColor: "rgb(250, 250, 250)",
    padding: COMMON_PADDING,
    marginHorizontal: COMMON_PADDING,
    gap: COMMON_PADDING,
    justifyContent: "center",
    flex: 1,
  },
  homeMiddle: {
    backgroundColor: "rgb(250, 250, 250)",
    marginHorizontal: COMMON_PADDING,
    gap: COMMON_PADDING,
    justifyContent: "center",
  },
});
