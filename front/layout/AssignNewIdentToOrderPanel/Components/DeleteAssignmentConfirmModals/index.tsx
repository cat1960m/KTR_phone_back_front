import { URL } from "@/constants/common";
import { getSerialNumberResult } from "@/helpers/utils";
import { ScanResult } from "../../../../../shared/commonTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useState } from "react";
import InfoModal from "../../../Modals/InfoModal";
import { ActionMenuItem } from "../ActionMenuItem";
import DeleteAssignmentModal from "../DeleteAssignmentModal";

type Props = {
  setErrorMessage: (value: string) => void;
  goHome: () => void;
  firstScanResult: ScanResult | null;
};

export const DeleteAssignmentConfirmModals = ({
  setErrorMessage,
  goHome,
  firstScanResult,
}: Props) => {
  const [deleteAssignment, setDeleteAssignment] = useState<
    "deleteRequest" | "deleted" | null
  >(null);

  const handleDeleteAssignment = async () => {
    console.log("firstScanResult", firstScanResult);
    const firstSerialNumberResult = getSerialNumberResult(firstScanResult);

    const id = firstSerialNumberResult?.resultSerialNumber.id;

    console.log("handleDeleteAssignment id", id, `${URL}/sn/${id}`);

    const token = await AsyncStorage.getItem("token");
    try {
      await axios.delete(`${URL}/sn/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeleteAssignment("deleted");
    } catch (error) {
      console.log("scannerSCreen error", error);
      setErrorMessage(
        error instanceof Error ? error.message : (error?.toString() ?? ""),
      );
    }
  };

  return (
    <>
      <ActionMenuItem
        text="Delete assignment"
        onPress={() => setDeleteAssignment("deleteRequest")}
        iconAnt="delete"
        isBorder
      />
      <InfoModal
        isOpen={deleteAssignment === "deleted"}
        info={"Assignment deleted"}
        onClose={() => {
          goHome();
        }}
      />
      <DeleteAssignmentModal
        isOpen={deleteAssignment === "deleteRequest"}
        onYes={handleDeleteAssignment}
        onNo={() => setDeleteAssignment(null)}
      />
    </>
  );
};
