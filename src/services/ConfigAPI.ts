import axios from "axios";
import { IMFG } from "../model/IMFG";
import { Bounce, toast, ToastOptions } from 'react-toastify';
import { ILoadConfig } from "../model/ILoadConfig";

const API_URL_LOG = import.meta.env.VITE_API_URL_LOG,
    API_KEY_LOG = import.meta.env.VITE_API_KEY_LOG,
    API_VAl_LOG = import.meta.env.VITE_API_VALUE_LOG;
    export const API = axios.create({
        baseURL: API_URL_LOG + "IP",
        headers: {
            [API_KEY_LOG]: [API_VAl_LOG]
        }
    })


    export const toastOpt = {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
        transition: Bounce,
    } as ToastOptions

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
        LoadPath,
        InsertPath,
        UpdatePath,
        DeletePath
    }