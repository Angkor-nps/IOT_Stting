import axios from "axios";
import { IMFG } from "../model/IMFG";
import { Bounce, toast, ToastOptions } from 'react-toastify';
import { ILoadConfig } from "../model/ILoadConfig";

const API_URL = import.meta.env.VITE_API_URL,
    API_KEY = import.meta.env.VITE_API_KEY,
    API_VAl = import.meta.env.VITE_API_VALUE;
    export const API = axios.create({
        baseURL: API_URL + "IP",
        headers: {
            [API_KEY]: [API_VAl]
        }
    })


    export const toastOpt = {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
        transition: Bounce,
    } as ToastOptions

    const LoadStation = () => {
        return API.get("LoadStation").then(res => {
            if (res.statusText === "OK" && res.data.result) {
                return res.data.data
            }
            else {
                return []
            }
        }).catch(ex => {
            console.error(ex)
            return []
        })
    }

    const LoadType = (station: string) => {
        return API.get(`LoadType?station=${station}`).then(res => {
            if (res.statusText === "OK" && res.data.result) {
                return res.data.data
            }
            else {
                return []
            }
        }).catch(ex => {
            console.error(ex)
            return []
        })
    }


    const LoadExtension = (station: string, type: string) => {
        return API.get(`LoadExtension?station=${station}&types=${type}`).then(res => {
            console.log(res)
            if (res.statusText === "OK" && res.data.result) {
                return res.data.data
            }
            else {
                return []
            }
        }).catch(ex => {
            console.error(ex)
            return []
        })
    }

    const LoadPath = (data: IMFG) => {
        return API.get(`LoadPath?factory=${data.factory}&line=${data.line}&production=${data.production}`).then(res => {
            console.log(res)
            if (res.statusText === "OK" && res.data.result) {
                return res.data.data
            }
            else {
                return []
            }
        }).catch(ex => {
            console.error(ex)
            return []
        })
    }

    const InsertPath = (data: ILoadConfig) => {
        console.log(data)
        return API.post(`InsertPath`, data).then(res => {
            console.log(res)
            if (res.statusText === "OK" && res.data.result) {
                toast.success("Success", toastOpt)
                return true
            }
            else {
                toast.error(res.data.note, toastOpt)
                return false
            }
        }).catch(ex => {
            toast.error('Went something wrong (2)', toastOpt)
            console.error(ex)
            return false
        })
    }

    const UpdatePath = (data: ILoadConfig) => {
        console.log(data)
        return API.put(`UpdatePath`, data).then(res => {
            if (res.statusText === "OK" && res.data.result) {
                toast.success("Success", toastOpt)
                return true
            }
            else {
                toast.error(res.data.note, toastOpt)
                return false
            }
        }).catch(ex => {
            toast.error('Went something wrong (2)', toastOpt)
            console.error(ex)
            return false
        })
    }

    const DeletePath = (data: { id: string, emp: string }) => {
        console.log(data)
        return API.delete(`DeletePath`, { data: data }).then(res => {
            if (res.statusText === "OK" && res.data.result) {
                toast.success("Success", toastOpt)
                return true
            }
            else {
                toast.error(res.data.note, toastOpt)
                return false
            }
        }).catch(ex => {
            toast.error('Went something wrong (2)', toastOpt)
            console.error(ex)
            return false
        })
    }

    export default {
        LoadType,
        LoadExtension,
        LoadStation,
        LoadPath,
        InsertPath,
        UpdatePath,
        DeletePath
    }