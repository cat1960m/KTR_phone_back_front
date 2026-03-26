import { AntDesign, Entypo, MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type AntDesignIconName = React.ComponentProps<typeof AntDesign>["name"];
type EntypoIconName = React.ComponentProps<typeof Entypo>["name"];
type MaterialIconName = React.ComponentProps<typeof MaterialIcons>["name"];


export type Props = {
  onPress: () => void;
  text: string;
  header?: string;
  iconAnt?: AntDesignIconName;
  iconEntypo?: EntypoIconName;
  iconMaterial?: MaterialIconName
  inCircle?: boolean;
  inRect?: boolean;
  isSelected?: boolean;
  isBorder?: boolean;
};
//account-tree

export const ActionMenuItem = ({
  onPress,
  text,
  header,
  iconAnt,
  inCircle,
  iconEntypo,
  iconMaterial,
  inRect,
  isSelected,
  isBorder
}: Props) => {
  let size = inCircle ? 16 : 20;
  size = inRect ? 30 : size;
  return (
    <TouchableOpacity onPress={onPress}>
      <View style={[styles.container, isSelected && styles.selected, isBorder && styles.bordered]}>
        <View style={[inCircle && styles.inCircle, inRect && styles.inRect]}>
          {!!iconAnt && (
            <AntDesign
              name={iconAnt}
              color={inCircle ? "white" : "black"}
              size={size}
            />
          )}
          {!!iconEntypo && (
            <Entypo
              name={iconEntypo}
              color={inCircle ? "white" : "black"}
              size={size}
            />
          )}
          {!!iconMaterial && (
            <MaterialIcons
              name={iconMaterial}
              color={inCircle ? "white" : "black"}
              size={size}
            />
          )}
        </View>
        <View style={styles.texts}>
          {!!header && <Text style={styles.top}>{header}</Text>}
          <Text style={styles.back}>{text}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 10,
    minHeight: 40
  },
  selected: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#cc6666",
    paddingHorizontal: 5,
  },
  bordered: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "lightgray",
     paddingHorizontal: 5,
  },
  texts: {
    flex: 1,
    gap: 0,
  },
  top: {
    fontSize: 20,
  },
  back: {
    fontSize: 18,
  },
  inCircle: {
    backgroundColor: "gray",
    borderRadius: 10,
    height: 20,
    width: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  inRect: {
    backgroundColor: "lightgray",
    height: 60,
    width: 60,
    justifyContent: "center",
    alignItems: "center",
  },
});
