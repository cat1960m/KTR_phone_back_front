import StyledButton from "@/components/StyledButton";
import StyledModal from "@/components/StyledModal";
import { FlatList, StyleSheet, View } from "react-native";

type ErrorModalProps = {
  isOpen: boolean;
  positions: number[];
  onSelect: (position: number) => void;
};

const SelectPositionModal: React.FC<ErrorModalProps> = ({
  isOpen,
  positions,
  onSelect,
}) => {
  return (
    <StyledModal isOpen={isOpen} >
      <View style={styles.main}>
        <View style={styles.modalContentContainer}>
          <FlatList
            data={positions.map((position) => ({ pos: position }))}
            keyExtractor={(position) => position.pos.toString()}
            renderItem={({ item }) => (
              <StyledButton
                label={`${item.pos} Position`}
                onPress={() => onSelect(item.pos)}
                key={item.pos}
              />
            )}
          />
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
    maxHeight: 200,
    overflowY: "scroll",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
  },
  items: {
    gap: 5,
  },
});

export default SelectPositionModal;
