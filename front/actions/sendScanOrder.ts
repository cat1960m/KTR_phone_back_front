import { URL } from "@/constants/common";
import { ScanOrderBody, ScanResult } from "../../shared/commonTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { isScanResponseCorrect } from "@/helpers/utils";
import { setScanDataToASyncStorage } from "./setScanDataToASyncStorage";

export const sendScanOrder = async ({
  scanOrderBody,
  setErrorMessage,
}: {
  scanOrderBody: ScanOrderBody;
  setErrorMessage: (error: string) => void;
}): Promise<ScanResult | null> => {
  

  try {
    const token = await AsyncStorage.getItem("token");

    const responseScan = await axios.post(`${URL}/scan/order`, scanOrderBody, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("---responseScan order", responseScan);

    isScanResponseCorrect(responseScan.data, setErrorMessage);

    // await AsyncStorage.removeItem("scans");
    return responseScan.data;
  } catch (error) {
    console.log("---scannerSCreen error", error);
    setErrorMessage(
      error instanceof Error ? error.message : (error?.toString() ?? ""),
    );
    setScanDataToASyncStorage(scanOrderBody.data);
    return null;
  }
};
