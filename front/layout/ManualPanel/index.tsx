import { COMMON_PADDING } from "@/constants/ui";
import { Text } from "@react-navigation/elements"
import { StyleSheet, View } from "react-native"

export const ManualPanel = () => {
    return (
        <View style={styles.container}>
            <Text >Manual </Text>
        </View>
    )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgb(21, 21, 21)",
    padding: COMMON_PADDING,
    gap: 20,
    flex: 1
  },
});
