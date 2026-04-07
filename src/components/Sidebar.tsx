import { Transition, TransitionChild, Dialog, DialogPanel } from "@headlessui/react";
import { Fragment } from "react/jsx-runtime";
import { Crosshair, FileBox, Menu, Settings, Shell } from "lucide-react";
import { NavLink } from "react-router-dom";
import authService from "../services/auth.service";
import { useState } from "react";
const Sidebar = () => {
    const [sidebarOpened, setSidebarOpened] = useState(false);
    // const {  logout } = useAuth();
    // useEffect(() => { console.log(isOpen) }, [isOpen])
    const closeSidebar = () => {
        setSidebarOpened(false);
    };

    return (
        <>
            <Transition appear show={sidebarOpened} as={Fragment}>
                <Dialog as="div" className="fixed inset-0 z-40 md:hidden" onClose={closeSidebar}>
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-50"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-50"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-blue-200/25" />
                    </TransitionChild>
                    <TransitionChild
                        as={Fragment}
                        enter="transition ease-in-out duration-200 transform"
                        enterFrom="-translate-x-full"
                        enterTo="translate-x-0"
                        leave="transition ease-in-out duration-200 transform"
                        leaveFrom="translate-x-0"
                        leaveTo="-translate-x-full"
                    >

                        <DialogPanel className={`relative z-50 h-screen md:hidden  sidebar flex flex-col sidebar w-64 bg-blue-600`}>

                            <Sidebar_component />
                        </DialogPanel>
                    </TransitionChild>
                </Dialog>
            </Transition>

            <button className="md:hidden p-1 rounded-br-lg bg-blue-500 text-white absolute left-0 " onClick={() => setSidebarOpened(true)}>
                <Menu size={30} />
            </button>

            <aside className="hidden md:flex flex-col sidebar w-64 bg-blue-600 ">
                <Sidebar_component />
            </aside>

        </>

    );
};
const Sidebar_component = () => {
    return (
        <>
            {/* transform -translate-x-full md:translate-x-0  transition-transform duration-150 ease-in*/}
            <div className="sidebar-header flex items-center justify-center px-4 py-4">
                <div className="flex lg:flex-1 items-center gap-x-1">
                    <Settings size={36} className="animate-spin text-orange-400" />
                    <div>
                        <p className="antialiased text-lg font-medium text-white">IOT Settings</p>
                    </div>
                </div>
            </div>
            {/* Menu */}
            <div className="sidebar-content px-4 py-6">
                <ul className="flex flex-col w-full">
                    <li className="my-px">
                        <span className="flex font-medium text-sm text-white px-4 my-4 uppercase">Menu</span>
                    </li>
                    <li className="my-px">
                        <NavLink
                            to="/settings/target"
                            className={({ isActive }) =>
                                isActive ? 'group is-active flex flex-row items-center h-10 px-3 rounded-lg text-blue-800 bg-blue-100'
                                    : 'flex flex-row items-center h-10 px-3 rounded-lg text-blue-300 hover:bg-blue-100 hover:text-blue-500'
                            }
                        >
                            <span className="group-[.is-active]:text-blue-300">
                                <Crosshair size={24} />
                            </span>
                            <span className="ml-3 font-semibold">Target</span>
                        </NavLink>
                    </li>
                    <li className="my-px">
                        <NavLink
                            to="/settings/ct"
                            className={({ isActive }) =>
                                isActive ? ' group is-active flex flex-row items-center h-10 px-3 rounded-lg text-blue-800 bg-blue-100'
                                    : 'flex flex-row items-center h-10 px-3 rounded-lg text-blue-300 hover:bg-blue-100 hover:text-blue-500'
                            }
                        >
                            <span className="group-[.is-active]:text-blue-300" >
                                <Shell size={24} />
                            </span>
                            <span className="ml-3 font-semibold">CT Mounter</span>
                        </NavLink>
                    </li>
                    {/* เพิ่มมา */}
                    <li className="my-px">
                        <NavLink
                            to="/settings/config"
                            className={({ isActive }) =>
                                isActive ? ' group is-active flex flex-row items-center h-10 px-3 rounded-lg text-blue-800 bg-blue-100'
                                    : 'flex flex-row items-center h-10 px-3 rounded-lg text-blue-300 hover:bg-blue-100 hover:text-blue-500'
                            }
                        >
                            <span className="group-[.is-active]:text-blue-300" >
                                <FileBox size={24} />
                            </span>
                            <span className="ml-3 font-semibold">ConfigPath</span>
                        </NavLink>
                    </li>

                    {/* Account */}
                    <li className="my-px">
                        <span className="flex font-medium text-sm text-white px-4 my-4 uppercase">Account</span>
                    </li>
                    <li className="my-px">
                        <button
                            onClick={() => authService.logout()}
                            className="flex flex-row items-center h-10 px-3 rounded-lg text-blue-100 hover:bg-gray-100 hover:text-gray-700"
                        >
                            <span className="flex items-center justify-center text-lg text-red-400">
                                <svg
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    className="h-6 w-6"
                                >
                                    <path
                                        d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                                    />
                                </svg>
                            </span>
                            <span className="ml-3">Logout</span>
                        </button>
                    </li>
                </ul>
            </div>
        </>
    )
}
export default Sidebar