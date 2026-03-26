import { URL } from "@/constants/common";
import { ScanBody, ScanResult } from "../../shared/commonTypes";
import { addToQueue } from "@/workers/retryManager";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { isScanResponseCorrect } from "@/helpers/utils";

export const sendScan = async ({
  scaBody,
  setErrorMessage,
}: {
  scaBody: ScanBody;
  setErrorMessage: (error: string) => void;
}): Promise<ScanResult | null> => {
  const setScanDataToASyncStorage = async (data: string) => {
    let items = [];
    const saved = await AsyncStorage.getItem("scans");

    try {
      items = saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.log("Error", error?.toString());
    }

    items.push(data);

    await AsyncStorage.setItem("scans", JSON.stringify(items));

    addToQueue(data);
  };
  try {
    const token = await AsyncStorage.getItem("token");

    const responseScan = await axios.post(`${URL}/scan`, scaBody, {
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
    setScanDataToASyncStorage(scaBody.data);
    return null;
  }
};
