import StyledButton from "@/components/StyledButton";
import { StyleSheet, Text, View } from "react-native";

export type Props = {
    isArrow: boolean;
    onPress: () =>void;
    text: string;
}

export const HeaderPanel = ({isArrow, onPress, text}: Props) => {
  return (
    <View style={styles.headerContainer}>
      <StyledButton
        icon={isArrow ? "arrow-left" : "menu"}
        onPress={onPress}
      />
      <View style={styles.headerTextContainer}>
        <Text style={styles.header}>{text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    color: "black",
    fontSize: 20,
    fontWeight: 700,
  },
  headerContainer: {
    flexDirection: "row",
    gap: 20,
    backgroundColor: "orange",
    padding: 10,
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    flex: 1,
  },
});
