import StyledButton from "@/components/StyledButton";
import StyledModal from "@/components/StyledModal";
import StyledText from "@/components/StyledText";
import { StyleSheet, View } from "react-native";

type ErrorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  errorMessage: string;
};

const ErrorModal: React.FC<ErrorModalProps> = ({
  isOpen,
  onClose,
  errorMessage,
}) => {
  return (
    <StyledModal isOpen={isOpen} onClose={onClose}>
      <View style={styles.main}>
        <View style={styles.modalContentContainer}>
          <StyledText variant="heading">Warning</StyledText>
          <StyledText variant="subTitle">{errorMessage}</StyledText>
        </View>
        <View style={styles.buttonsContainer}>
          <StyledButton label="Cancel" onPress={onClose} variant="secondary" />
        </View>
      </View>
    </StyledModal>
  );
};

const styles = StyleSheet.create({
  main: {
    backgroundColor: "#b46b6b",
  },
  modalContentContainer: {
    gap: 20,
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 15,
    marginTop: 20,
  },
});

export default ErrorModal;
