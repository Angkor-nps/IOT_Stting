import axios from "axios";
import { IMFG } from "../model/IMFG";
import { Bounce, toast, ToastOptions } from 'react-toastify';
import { ILoadTarget } from "../model/ILoadTarget";
const API_URL = import.meta.env.VITE_API_URL,
    API_KEY = import.meta.env.VITE_API_KEY,
    API_VAl = import.meta.env.VITE_API_VALUE;
export const API = axios.create({
    baseURL: API_URL + "Setting",
    headers: {
        [API_KEY]: [API_VAl]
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

const LoadSetting = (data: IMFG) => {
    return API.get(`LoadSetting?factory=${data.factory}&production=${data.production}&line=${data.line}`).then(res => {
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
const InsertSetting = (data: ILoadTarget) => {
    console.log(data)
    return API.post(`InsertSetting`, data).then(res => {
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
const UpdateSetting = (data: ILoadTarget) => {
    console.log(data)
    return API.put(`UpdateSetting`, data).then(res => {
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
const DeleteSetting_Id = (data: { id: string, emp: string }) => {
    console.log(data)
    return API.delete(`DeleteSetting_Id`, { data: data }).then(res => {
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
    LoadSetting,
    InsertSetting,
    UpdateSetting,
    DeleteSetting_Id
}