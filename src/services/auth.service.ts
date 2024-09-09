import axios from "axios";
import { toast } from "react-toastify";
import { decode, encode } from "../tools/encodeDecode";
// import SwalDialog from "../components/SwalDialog";
export const API_URL = import.meta.env.VITE_API_URL,
    API_KEY = import.meta.env.VITE_API_KEY,
    API_VAl = import.meta.env.VITE_API_VALUE;
export const API = axios.create({
    baseURL: API_URL,
    headers: {
        [API_KEY]: [API_VAl]
    }
})

export interface ILogin {
    emp: string;
}
export interface IUser {
    emp_no: string;
    token: string;
    exp: string;
}
function addHours(date: Date, hours: number) {
    const hoursToAdd = hours * 60 * 60 * 1000;
    date.setTime(date.getTime() + hoursToAdd);
    return date;
}
const login = async (loginInfo: ILogin) => {
    return await API.post("CT/Login", loginInfo).then((res) => {
        if (res.statusText.toLowerCase() === "ok" && res.data.result) {
            localStorage.setItem("acc", encode({ user: loginInfo.emp, expire: addHours(new Date(), 1) }));
            location.replace("/settings/target")
            // location.reload();
            // toast.update(id, toastLoadSuccess("PassRate Loaded"));
            return res.data;
        }
        else {
            // toast.update(id, toastLoadInfo("PassRate Not Available (1)"));
            return;
        }
    }).catch(() => console.log("Employee Or Password you entered is incorrect"))
}
const refreshToken = async () => {
    const user: IUser = getCurrentUser();
    return user && await API.get("Login/refreshToken", { headers: { 'Authorization': 'Bearer ' + user.token } }).catch(ex => {
        toast.dismiss();
        //@ts-ignore
        const res: { status: number } = ex.response
        // res.status === 401 && SwalDialog.SessionExpire();
        console.log(ex)
    })
}
const logout = () => {
    localStorage.removeItem("acc");
    location.replace("/")
    // location.reload();

};
const getCurrentUser = () => {
    const user = decode(localStorage.getItem("acc"))
    return user ? user : null;
};
export default {
    login,
    getCurrentUser,
    logout,
    refreshToken
}