import { applySelectedPosition } from "@/actions/applySelectedPosition";
import { COMMON_PADDING } from "@/constants/ui";
import {
  getNewIdentResult,
  getOrderResult,
  getSerialNumberResult,
  isOrderResultFull,
} from "@/helpers/utils";
import { ScanResult } from "../../../shared/commonTypes";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { scanLastDataWork } from "../../actions/scanLastDataWork";
import InfoModal from "../Modals/InfoModal";
import { ActionMenuItem } from "./Components/ActionMenuItem";
import { DeleteAssignmentConfirmModals } from "./Components/DeleteAssignmentConfirmModals";
import { InfoPanel } from "./Components/InfoPanel";
import SelectPositionModal from "./Components/SelectPositionModal";

export type Props = {
  firstScanResult: ScanResult;
  scanLastData: string;
  setErrorMessage: (text: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  goHome: () => void;
  clearScanLastData: () => void;
};

export const AssignNewIdentToOrderPanel = ({
  firstScanResult,
  scanLastData,
  setErrorMessage,
  setFirstScanResult,
  goHome,
  clearScanLastData,
}: Props) => {
  const [lastScanResult, setLastScanResult] = useState<ScanResult | null>(null);

  const [notAssignedPositions, setNotAssignedPositions] = useState<number[]>(
    [],
  );
  const [identAssignedNumber, setIdentAssignedNumber] = useState("");

  useEffect(() => {
    if (scanLastData) {
      console.log("----scanData", scanLastData);
      scanLastDataWork({
        scanLastData,
        firstScanResult,
        setErrorMessage,
        setLastScanResult,
        setNotAssignedPositions,
        setIdentAssignedNumber,
        setFirstScanResult,
      });
    }
  }, [scanLastData]);

  const firstNewIdentResult = getNewIdentResult(firstScanResult);
  const firstOrderResult = getOrderResult(firstScanResult);
  const firstSerialNumberResult = getSerialNumberResult(firstScanResult);

  const isNotFullOrder =
    firstOrderResult && !isOrderResultFull(firstOrderResult);

  const handleSelectPosition = async (position: number) => {
    applySelectedPosition({
      position,
      setErrorMessage,
      clearNotAssignedPositions: () => setNotAssignedPositions([]),
      setIdentAssignedNumber,
      setFirstScanResult,
      firstScanResult,
      lastScanResult,
    });
  };

  const handleCloseInfo = () => {
    setIdentAssignedNumber("");
    setLastScanResult(null);
    setErrorMessage("");
    clearScanLastData();

    const isFirstOrderFull =
      firstOrderResult && isOrderResultFull(firstOrderResult);
    const isACtionFinished = firstNewIdentResult || isFirstOrderFull;

    if (isACtionFinished) {
      goHome();
    }
  };

  return (
    <View style={{ flex: 1, gap: 10 }}>
      <InfoPanel responseScanData={firstScanResult} />
      <View style={styles.middle}>
        <Text>Here yoy can ...</Text>
        {firstNewIdentResult && (
          <ActionMenuItem
            text={"Scan order/production order"}
            header="Assign"
            onPress={() => {}}
            iconAnt="thunderbolt"
            isSelected
          />
        )}
        {isNotFullOrder && (
          <ActionMenuItem
            text={"Scan KTR Ident"}
            header="Assign"
            onPress={() => {}}
            iconAnt="thunderbolt"
            isSelected
          />
        )}

        {!!firstOrderResult && (
          <ActionMenuItem
            text="Show order overview"
            onPress={() => {}}
            iconAnt="info"
            inCircle
          />
        )}

        {!!firstSerialNumberResult && (
          <>
            <ActionMenuItem
              header="Prod.-accomp. insp."
              text="Dyn. WUch. >"
              onPress={() => {}}
              iconAnt="unordered-list"
              isBorder
            />
            <ActionMenuItem
              header="Register build-in"
              text="components / batch"
              onPress={() => {}}
              iconMaterial="account-tree"
              isBorder
            />
            <ActionMenuItem
              text="Add Client-/Supplier- SN"
              onPress={() => {}}
              iconAnt="table"
              isBorder
            />
            <DeleteAssignmentConfirmModals
              setErrorMessage={setErrorMessage}
              goHome={goHome}
              firstScanResult={firstScanResult}
            />
          </>
        )}
      </View>
      <SelectPositionModal
        isOpen={!!notAssignedPositions.length}
        onSelect={handleSelectPosition}
        positions={notAssignedPositions}
      />
      <InfoModal
        isOpen={!!identAssignedNumber}
        info={identAssignedNumber}
        header="KTR Ident assigned"
        onClose={handleCloseInfo}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  middle: {
    flex: 1,
    backgroundColor: "rgb(250, 250, 250)",
    padding: COMMON_PADDING,
    //borderRadius: 10,
    marginHorizontal: COMMON_PADDING,
    gap: 10,
  },
});
