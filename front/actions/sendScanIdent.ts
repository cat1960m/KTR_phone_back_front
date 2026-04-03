import { URL } from "@/constants/common";
import { ScanIdentBody, ScanResult } from "../../shared/commonTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { isScanResponseCorrect } from "@/helpers/utils";
import { setScanDataToASyncStorage } from "./setScanDataToASyncStorage";

export const sendScanIdent = async ({
  scanIdentBody,
  setErrorMessage,
}: {
  scanIdentBody: ScanIdentBody;
  setErrorMessage: (error: string) => void;
}): Promise<ScanResult | null> => {
  
  try {
    const token = await AsyncStorage.getItem("token");

    const responseScan = await axios.post(`${URL}/scan/ident`, scanIdentBody, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("---responseScan", responseScan);

    isScanResponseCorrect(responseScan.data, setErrorMessage);

    // await AsyncStorage.removeItem("scans");
    return responseScan.data;
  } catch (error) {
    console.log("---scannerSCreen error", error);
    setErrorMessage(
      error instanceof Error ? error.message : (error?.toString() ?? ""),
    );
    setScanDataToASyncStorage(scanIdentBody.data);
    return null;
  }
};
