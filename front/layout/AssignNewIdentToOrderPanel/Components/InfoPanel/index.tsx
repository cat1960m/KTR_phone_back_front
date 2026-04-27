import { COMMON_PADDING } from "@/constants/ui";
import {
  getNewIdentResult,
  getOrderResult,
  getSerialNumberResult,
} from "@/helpers/utils";
import {
  IdentResultN,
  NewIdentResult,
  OrderResultN,
  ScanResult,
} from "../../../../../shared/commonTypes";
//import { DEFAULT_POSITION } from "../../../../../shared/constants";
import { StyleSheet, Text, View } from "react-native";
import { ItemsToShow } from "@/types/todo";
const DEFAULT_POSITION = 10;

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
  selectedPosition: number | null;
};

export const InfoPanel = ({ responseScanData, selectedPosition }: Props) => {
  const newIdentResult: NewIdentResult | null =
    getNewIdentResult(responseScanData);
  const serialNumberResult: IdentResultN | null =
    getSerialNumberResult(responseScanData);
  const orderResult: OrderResultN | null = getOrderResult(responseScanData);

  const itemsToShow = { ...DEFAULT_ITEMS_TO_SHOW };
  let isPositionNeeded = false;

  if (newIdentResult) {
    itemsToShow.numberItem = newIdentResult.newIdentNumber;
    itemsToShow.status = "New";
    itemsToShow.materials = "unknown";
  }

  if (orderResult) {
    isPositionNeeded = orderResult.orderComponentInfoList.length > 1;
    const position = selectedPosition || DEFAULT_POSITION;
    const selectedComponentInfo = orderResult.orderComponentInfoList.find(
      (item) => item.position === position,
    );

    itemsToShow.numberItem = orderResult.orderData.orderNumber;

    itemsToShow.countAssignedSerialNumbers = selectedComponentInfo
      ? orderResult.assignedSerialNumbers.filter(
          (item) => item.materialId === selectedComponentInfo.materialId,
        ).length
      : 0;
    itemsToShow.materials = `${selectedComponentInfo?.materialNumber ?? ""}`;
    itemsToShow.status = "In progress";
    const needed = `${selectedComponentInfo?.countItems}`;
    itemsToShow.description = selectedComponentInfo?.materialDetails ?? "";
    itemsToShow.assigned = `${itemsToShow.countAssignedSerialNumbers}/${needed}`;
  }

  if (serialNumberResult) {
    itemsToShow.numberItem = serialNumberResult.serialNumber.sn;
    itemsToShow.info = itemsToShow.numberItem;

    // itemsToShow.countAssignedSerialNumbers =
    //   serialNumberResult.orderResult.serialNumbers.length;
    itemsToShow.materials = `${serialNumberResult.serialNumber.materialNumber}`;
    itemsToShow.status = "In progress";
    // itemsToShow.assigned = `${itemsToShow.countAssignedSerialNumbers}/${serialNumberResult.resultOrder.countItems}`;
    itemsToShow.description = serialNumberResult.serialNumber.materialDetails;
    itemsToShow.order = serialNumberResult.orderResult.orderData.orderNumber;
  }

  return (
    <View style={styles.top}>
      <View style={styles.numberContainer}>
        <Text style={styles.text}>{itemsToShow.numberItem}</Text>
        {isPositionNeeded ? (
          <Text style={styles.text}>
            {selectedPosition ?? DEFAULT_POSITION}{" "}
          </Text>
        ) : null}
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
