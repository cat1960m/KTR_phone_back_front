import { URL } from "@/constants/common";
import { ScanHomeBody, ScanResult } from "../../shared/commonTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { isScanResponseCorrect } from "@/helpers/utils";
import { setScanDataToASyncStorage } from "./setScanDataToASyncStorage";

export const sendScanHome = async ({
  scaBody,
  setErrorMessage,
}: {
  scaBody: ScanHomeBody;
  setErrorMessage: (error: string) => void;
}): Promise<ScanResult | null> => {
  
  try {
    const token = await AsyncStorage.getItem("token");

    console.log("sendScanHome");
    const responseScan = await axios.post(`${URL}/scan/home`, scaBody, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("---responseScan", responseScan.data);

    isScanResponseCorrect(responseScan.data, setErrorMessage);

    // await AsyncStorage.removeItem("scans");
    return responseScan.data;
  } catch (error) {
    console.log("---scannerSCreen error", error);
    setErrorMessage(
      error instanceof Error ? error.message : (error?.toString() ?? ""),
    );
    setScanDataToASyncStorage(scaBody.data);
    return null;
  }
};
