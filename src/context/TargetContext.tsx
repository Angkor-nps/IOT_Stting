import { createContext, useContext } from "react";
import { ILoadTarget } from "../model/ILoadTarget";

interface TargetContextProp {
    refreshTarget: () => void;
    setTargetDataSelect:(value :ILoadTarget)=>void;
    // setIsOpenModifyFrom: (value: boolean) => void;
     setIsOpenDelForm: (value: boolean) => void;
    // setDataByID: React.Dispatch<React.SetStateAction<IMachineAllByID | undefined>>
}
export const TargetContext = createContext<TargetContextProp | undefined>(undefined)
export const useTargetContext = () => {
    const context = useContext(TargetContext);
    if (!context) {
        throw new Error("TargetContext must be used within an CTMounterProvider");
    }
    return context;
}

