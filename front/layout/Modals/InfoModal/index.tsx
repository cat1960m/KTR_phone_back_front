import StyledButton from "@/components/StyledButton";
import StyledModal from "@/components/StyledModal";
import StyledText from "@/components/StyledText";
import { StyleSheet, View } from "react-native";

type Props = {
  isOpen: boolean;
  onClose?: () => void;
  info?: string;
  header?: string;
};

const InfoModal: React.FC<Props> = ({
  isOpen,
  onClose,
  info,
  header
}) => {
  return (
    <StyledModal isOpen={isOpen} onClose={onClose}>
      <View style={styles.main}>
        <View style={styles.modalContentContainer}>
          {!!header &&<StyledText variant="heading">{header}</StyledText>}
          {!!info && <StyledText variant="subTitle">{info}</StyledText>}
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
    backgroundColor: "#609471",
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

export default InfoModal;
