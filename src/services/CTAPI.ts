import axios from "axios";
import { IMFG } from "../model/IMFG";
import { Bounce, toast, ToastOptions } from 'react-toastify';
import { IMachineAllByID } from "../model/IMachineAllByID";
const API_URL = import.meta.env.VITE_API_URL,
    API_KEY = import.meta.env.VITE_API_KEY,
    API_VAl = import.meta.env.VITE_API_VALUE;

export const API = axios.create({
    baseURL: API_URL+"CT",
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

const Loadline = () => {
    return API.get("Loadline").then(res => {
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
const LoadTarget = (data: IMFG) => {
    return API.get(`LoadTarget?factory=${data.factory}&production=${data.production}&line=${data.line}`).then(res => {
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
const InsertTarget = (data: IMachineAllByID) => {
    console.log(data)
    return API.post(`InsertTarget`, data).then(res => {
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
const UpdateTarget = (data: { id: string; emp: string; ct: number, mc: string; }) => {
    console.log(data)
    return API.put(`UpdateTarget`, data).then(res => {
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
const UpdateMC = (data: IMachineAllByID) => {
    console.log(data)
    return API.put(`UpdateMC`, data).then(res => {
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
const DeleteTarget_Id = (data: { id: string, emp: string }) => {
 
    return API.delete(`DeleteTarget_Id`, { data: data }).then(res => {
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
    Loadline,
    LoadTarget,
    UpdateTarget,
    InsertTarget,
    UpdateMC,
    DeleteTarget_Id

}