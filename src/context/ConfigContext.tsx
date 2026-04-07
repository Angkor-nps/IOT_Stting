import { createContext, useContext } from "react";
import { ILoadConfig } from "../model/ILoadConfig";

interface ConfigContextProp {
    refreshPath: () => void;
    setPathDataSelect:(value :ILoadConfig)=>void;
    // setIsOpenModifyFrom: (value: boolean) => void;
    setIsOpenDelForm: (value: boolean) => void;
    // setDataByID: React.Dispatch<React.SetStateAction<IMachineAllByID | undefined>>
}
export const ConfigContext = createContext<ConfigContextProp | undefined>(undefined)
export const useConfigContext = () => {
    const context = useContext(ConfigContext);
    if (!context) {
        throw new Error("TargetContext must be used within an CTMounterProvider");
    }
    return context;
}
