import { addToQueue } from "@/workers/retryManager";
import AsyncStorage from "@react-native-async-storage/async-storage";


export const setScanDataToASyncStorage = async (data: string) => {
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