import { URL } from "@/constants/common";
import {
  IdentAssignBody,
  ScanResult,
} from "../../shared/commonTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { isScanResponseCorrect } from "@/helpers/utils";

export const sendIdentAssign = async ({
  identAssignBody,
  setErrorMessage,
}: {
  identAssignBody: IdentAssignBody;
  setErrorMessage: (error: string) => void;
}): Promise<ScanResult | null> => {
  try {
    const token = await AsyncStorage.getItem("token");

    const responseScan = await axios.post(`${URL}/scan/assign`, identAssignBody, {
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
    //setScanDataToASyncStorage(scaBody.data);
    return null;
  }
};
