import { COLORS } from "@/constants/ui";
import { AntDesign } from "@expo/vector-icons";
import {
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";
import StyledText from "./StyledText";

type StyledButtonProps = TouchableOpacityProps & {
  label?: string;
  icon?: React.ComponentProps<typeof AntDesign>["name"];
  size?: "default" | "large" | "small";
  variant?: "primary" | "secondary" | "delete";
};

const StyledButton: React.FC<StyledButtonProps> = ({
  label,
  icon,
  size = "default",
  variant = "primary",
  disabled,
  ...props
}) => {
  const textVariant = (() => {
    if (size === "large") return "heading";
    return "small";
  })();
  return (
    <TouchableOpacity
      style={[
        styles.base,
        disabled ? styles.disabled : null,
        // Sizes
        size === "small" ? styles.small : null,
        size === "large" ? styles.large : null,
        // Variants
        variant === "secondary" ? styles.secondary : null,
        variant === "delete" ? styles.delete : null,
        !!label ? styles.label : null,
      ]}
      {...props}
      disabled={disabled}
    >
      {label && <StyledText variant={textVariant}>{label}</StyledText>}
      {icon && <AntDesign name={icon} size={20} color={"black"} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  label: {
    backgroundColor: COLORS.PRIMARY_ACTIVE_BUTTON,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
  },
  base: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    paddingVertical: 0,
    paddingHorizontal: 10,
  },
  disabled: {
    opacity: 0.5,
  },
  // Sizes
  small: {
    paddingHorizontal: 12,
  },
  large: {
    paddingHorizontal: 30,
  },
  // Variants
  secondary: {
    backgroundColor: COLORS.SECONDARY_BACKGROUND,
    borderColor: COLORS.PRIMARY_ACTIVE_BUTTON,
  },
  delete: {
    backgroundColor: COLORS.PRIMARY_RED,
  },
});

export default StyledButton;
