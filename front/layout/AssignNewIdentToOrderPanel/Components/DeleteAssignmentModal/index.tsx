import StyledModal from "@/components/StyledModal";
import { COMMON_PADDING } from "@/constants/ui";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  isOpen: boolean;
  onYes: () => void;
  onNo: () => void
};

const DeleteAssignmentModal = ({ isOpen, onYes, onNo }: Props) => {
  return (
    <StyledModal isOpen={isOpen} onClose={onNo}>
      <View style={styles.main}>
        <Text>Are you sure ?</Text>
        <TouchableOpacity style={styles.yes} onPress={onYes}>
          <Text>DELETE ASSIGNMENT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.no} onPress={onNo}>
          <Text>CANCEL</Text>
        </TouchableOpacity>
      </View>
    </StyledModal>
  );
};

const styles = StyleSheet.create({
  main: {
    backgroundColor: "white",
    padding: 10,
    gap: COMMON_PADDING,
  },
  yes: {
    backgroundColor: "lightgreen",
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  no: {
    backgroundColor: "red",
    height: 80,
    justifyContent: "center",
    alignItems: "center",
  },
});
export default DeleteAssignmentModal;
