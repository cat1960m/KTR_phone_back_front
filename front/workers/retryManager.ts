// workers/retryManager.ts

import { sendScan } from "@/actions/sendScan";
import AsyncStorage from "@react-native-async-storage/async-storage";

let queue: string[] = [];
let token: string | null = null;
const RETRY_INTERVAL = 5000; // 5 seconds
let retryLoopStarted = false;
let inFunction = false;

export function setToken(t: string) {
  token = t;
}

export function addToQueue(scanData: string) {
  queue.push(scanData);
}

export function getQueue() {
  return queue;
}

export function startRetryLoop() {
  if (retryLoopStarted) return; // prevent multiple intervals
  retryLoopStarted = true;

  setInterval(async () => {
    if (!token || queue.length === 0 || inFunction) return;

    inFunction = true;

    const remaining: string[] = [];

    const startLength = queue.length;

    for (const item of queue) {
      const ok = await sendScan({
        scaBody: { data: item, position: 10 },
        setErrorMessage: () => {},
      });
      if (!ok) remaining.push(item);
    }

    queue = remaining;

    if (queue.length !== startLength) {
      await AsyncStorage.setItem("scans", JSON.stringify(queue));
    }
    inFunction = false;
  }, RETRY_INTERVAL);
}
