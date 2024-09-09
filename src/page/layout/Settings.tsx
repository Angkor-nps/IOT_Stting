import { Outlet } from "react-router-dom"
import Sidebar from "../../components/Sidebar";
import { ToastContainer } from "react-toastify";
const Settings = () => {
    return (
        <>
            <div className="flex flex-row min-h-screen  text-gray-800 bg-div">
                <Sidebar  />
                <main className="main h-screen overflow-auto  flex flex-col flex-grow  md:ml-0 transition-all duration-150 ease-in ">
                    <Outlet />
                </main>
            </div>
            <ToastContainer />
        </>

    )

}
export default Settings