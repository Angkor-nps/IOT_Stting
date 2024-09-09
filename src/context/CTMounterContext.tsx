import { createContext, useContext } from "react";
import { ILoadCT } from "../model/ILoadCT";
import { IMachineAllByID } from "../model/IMachineAllByID";

interface CTMounterContextProp {
    targetData: ILoadCT[];
    refreshTarget: () => void;
    setDataByID: (value: IMachineAllByID) => void;
    setIsOpenModifyFrom: (value: boolean) => void;
    setIsOpenDelForm: (value: boolean) => void;
    // setDataByID: React.Dispatch<React.SetStateAction<IMachineAllByID | undefined>>
}
export const CTMounterContext = createContext<CTMounterContextProp | undefined>(undefined)
export const useCTMounterContext = () => {
    const context = useContext(CTMounterContext);
    if (!context) {
        throw new Error("CTMounterContext must be used within an CTMounterProvider");
    }
    return context;
}

