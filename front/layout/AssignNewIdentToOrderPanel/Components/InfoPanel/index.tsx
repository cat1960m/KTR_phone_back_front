import { COMMON_PADDING } from "@/constants/ui";
import {
  getNewIdentResult,
  getOrderResult,
  getSerialNumberResult,
} from "@/helpers/utils";
import {
  IdentResult,
  ItemsToShow,
  NewIdentResult,
  OrderResult,
  ScanResult,
} from "../../../../../shared/commonTypes";
import { StyleSheet, Text, View } from "react-native";

const DEFAULT_ITEMS_TO_SHOW: ItemsToShow = {
  numberItem: "",
  countAssignedSerialNumbers: 0,
  materials: null,
  status: null,
  assigned: null,
  description: null,
  info: "",
  order: null,
};

export type Props = {
  responseScanData: ScanResult | null;
};

export const InfoPanel = ({ responseScanData }: Props) => {
  const newIdentResult: NewIdentResult | null =
    getNewIdentResult(responseScanData);
  const serialNumberResult: IdentResult | null =
    getSerialNumberResult(responseScanData);
  const orderResult: OrderResult | null = getOrderResult(responseScanData);

  const itemsToShow = { ...DEFAULT_ITEMS_TO_SHOW };

  if (newIdentResult) {
    itemsToShow.numberItem = newIdentResult.newIdentNumber;
    itemsToShow.status = "New";
    itemsToShow.materials = "unknown";
  }

  if (orderResult) {
    itemsToShow.numberItem = orderResult.resultOrder.number;

    itemsToShow.countAssignedSerialNumbers =
      orderResult.assignedSerialNumberPositions.length;
    itemsToShow.materials = `${orderResult.resultOrder.materials}`;
    itemsToShow.status = "In progress";
    itemsToShow.assigned = `${itemsToShow.countAssignedSerialNumbers}/${orderResult.resultOrder.countItems}`;
    itemsToShow.description = orderResult.resultOrder.details ?? "";
  }

  if (serialNumberResult) {
    itemsToShow.numberItem = serialNumberResult.resultSerialNumber.sn;
    itemsToShow.info = itemsToShow.numberItem;

    itemsToShow.countAssignedSerialNumbers =
      serialNumberResult.assignedSerialNumberPositions.length;
    itemsToShow.materials = `${serialNumberResult.resultOrder.materials}`;
    itemsToShow.status = "In progress";
    // itemsToShow.assigned = `${itemsToShow.countAssignedSerialNumbers}/${serialNumberResult.resultOrder.countItems}`;
    itemsToShow.description = serialNumberResult.resultOrder.details ?? "";
    itemsToShow.order = serialNumberResult.resultOrder.number;
  }

  return (
    <View style={styles.top}>
      <View style={styles.numberContainer}>
        <Text style={styles.text}>{itemsToShow.numberItem}</Text>
      </View>

      {!!itemsToShow.description && (
        <Text style={styles.text}>{itemsToShow.description}</Text>
      )}

      <View style={styles.info}>
        <View>
          {!!itemsToShow.materials && (
            <Text style={styles.text}>Materials:</Text>
          )}
          {!!itemsToShow.status && <Text style={styles.text}>Status:</Text>}
          {!!itemsToShow.order && <Text style={styles.text}>Order: </Text>}
          {!!itemsToShow.assigned && <Text style={styles.text}>Assigned:</Text>}
        </View>
        <View style={styles.values}>
          {!!itemsToShow.materials && (
            <Text style={styles.text}>{itemsToShow.materials}</Text>
          )}
          {!!itemsToShow.status && (
            <Text style={styles.text}>{itemsToShow.status}</Text>
          )}
          {!!itemsToShow.order && (
            <Text style={styles.text}>{itemsToShow.order}</Text>
          )}
          {!!itemsToShow.assigned && (
            <Text style={styles.text}>{itemsToShow.assigned}</Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  top: {
    // alignSelf: "center",
    backgroundColor: "rgb(250, 250, 250)",
    padding: COMMON_PADDING,
    //borderRadius: 10,
    marginHorizontal: COMMON_PADDING,
    gap: 10,
    justifyContent: "flex-start",
  },

  text: {
    color: "#474242",
    fontSize: 18,
  },
  numberContainer: {
    alignItems: "center",
    paddingHorizontal: 0,
  },
  info: {
    flexDirection: "row",
    gap: 10,
  },
  values: {
    flex: 1,
  },
});
