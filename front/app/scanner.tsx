import StyledButton from "@/components/StyledButton";
import { COMMON_PADDING } from "@/constants/ui";
import { getOrderResult, isScanResponseCorrect } from "@/helpers/utils";
import { AssignNewIdentToOrderPanel } from "@/layout/AssignNewIdentToOrderPanel";
import { HeaderPanel } from "@/layout/HeaderPanel";
import { HomePanel } from "@/layout/HomePanel";
import { ManualPanel } from "@/layout/ManualPanel";
import ErrorModal from "@/layout/Modals/ErrorModal";
import { ScanHomeBody, ScanResult } from "../../shared/commonTypes";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import { sendScanHome } from "@/actions/sendScanHome";

const ScannerScreen = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const [isManual, setIsManual] = useState<boolean>(false);

  const [firstScanResult, setFirstScanResult] = useState<ScanResult | null>(
    null,
  );
  const [scanLastData, setScanLastData] = useState<string>("");

  const [errorMessage, setErrorMessage] = useState<string>("");

  if (!permission) {
    return <Text>Checking permissions…</Text>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Camera permission is required</Text>
        <Button title="Grant Permission" onPress={requestPermission} />
      </View>
    );
  }

  const isHome = !firstScanResult && !isManual;

  const handleScan = async ({ data }: any) => {
    setScanned(true);
    setIsScanning(false);
    console.log("isHome", isHome, data);

    if (isHome) {
      const trimData: string = (data ?? "").toString().trim();

      if (trimData.startsWith("order") || trimData.startsWith("ident") ){
        const scaBody: ScanHomeBody = {
          data,
        };

        console.log("scaBody", scaBody);
        const responseScanData: ScanResult | null = await sendScanHome({
          scaBody,
          setErrorMessage,
        });

        console.log("-----responseScanData", responseScanData)

        if (isScanResponseCorrect(responseScanData, setErrorMessage)) {
          setFirstScanResult(responseScanData);
        } else {
          setErrorMessage("Incorrect scan data - isScanResponseCorrect - not")
        }
      } 
      else {
        setErrorMessage("Incorrect scan data in home")
      }
    } else if (!!firstScanResult) {
      setScanLastData(data);
    }
  };

  const goHome = () => {
    setFirstScanResult(null);
    setIsManual(false);
    setScanLastData("");
    setErrorMessage("");
  };

  const firstOrderResult = getOrderResult(firstScanResult);

  let headerText = isManual ? "Manual" : "";
  if (firstScanResult) {
    headerText = firstOrderResult ? "Order" : "KTR IDENT";
  }

  const handleCloseError = () => {
    setErrorMessage("");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "gray", padding: 0 }}>
      {isScanning && !scanned ? (
        <View style={{ padding: 20, flex: 1 }}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleScan}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
          />
        </View>
      ) : (
        <View style={styles.main}>
          <HeaderPanel isArrow={!isHome} text={headerText} onPress={goHome} />
          {!!firstScanResult ? (
            <AssignNewIdentToOrderPanel
              firstScanResult={firstScanResult}
              scanLastData={scanLastData}
              setErrorMessage={setErrorMessage} //
              setFirstScanResult={setFirstScanResult}
              goHome={goHome}
              clearScanLastData={() => setScanLastData("")}
            />
          ) : null}

          {isHome ? <HomePanel setIsManual={setIsManual} /> : null}

          {isManual ? <ManualPanel /> : null}

          <View style={styles.bottom}>
            <StyledButton
              label="Scan"
              onPress={() => {
                setScanned(false);
                setIsScanning(true);
              }}
              size="large"
            />
          </View>
        </View>
      )}
      <ErrorModal
        isOpen={!!errorMessage}
        errorMessage={errorMessage}
        onClose={handleCloseError}
      />
    </View>
  );
};

export default ScannerScreen;

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  main: {
    padding: 0,
    flex: 1,
    justifyContent: "space-between",
    marginBottom: 20,
    paddingBottom: 10,
    gap: COMMON_PADDING,
  },
  bottom: {
    backgroundColor: "rgb(250, 250, 250)",
    padding: COMMON_PADDING,
    marginHorizontal: COMMON_PADDING,
    gap: COMMON_PADDING,
  },
});
