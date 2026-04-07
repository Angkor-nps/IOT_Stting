import { Transition, Dialog, TransitionChild, DialogPanel, DialogTitle } from "@headlessui/react";
import { CirclePlus, Cog, Shell, Trash2, TriangleAlert, XIcon } from "lucide-react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import { Fragment } from "react/jsx-runtime";
import { IGroupFactory } from "../page/CTMounter";
import { useMemo } from "react";
import { IMachineAllByID } from "../model/IMachineAllByID";

import { useCTMounterContext } from "../context/CTMounterContext";
import  API  from "../services/CTAPI";
import authService from "../services/auth.service";
import { IUserAccount } from "../tools/encodeDecode";

const user:IUserAccount = authService.getCurrentUser();

const CTEditor: React.FC<{ isOpen: boolean; setIsOpen: (value: boolean) => void; children: React.ReactNode, screenHeight?: 'h-full' }> = ({ isOpen, setIsOpen, children, screenHeight }) => {
    function closeModal() {
        setIsOpen(false)
    }
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={closeModal}>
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
                <div className="fixed inset-0 overflow-y-auto min-h-screen ">
                    <div className={`flex min-h-full items-center justify-center h-full p-6 text-center `}>
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-50"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-50"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <DialogPanel className={`flex flex-col p-1 w-full md:w-3/6 lg:w-2/5  ${screenHeight} max-w-5xl pb-5 rounded-lg  transform overflow-hidden  bg-white  text-left align-middle shadow-xl transition-all`}>
                                <DialogTitle
                                    as="div"
                                    className="flex items-center justify-end text-blue-500 text-lg leading-6 p-1 font-bold "
                                >

                                    <button type="button" className="btn btn-sm btn-ghost " onClick={closeModal}>
                                        <XIcon size={24} />
                                    </button>
                                </DialogTitle>
                                {children}
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export const NewForm: React.FC<{ factoryData: IGroupFactory[]; setIsOpen: (value: boolean) => void; }> = ({ factoryData = [], setIsOpen }) => {
    const { refreshTarget } = useCTMounterContext();
    const {
        register, control, handleSubmit, reset, watch, setValue, formState: { errors }
    } = useForm<IMachineAllByID>()
    const {
        fields,
        append,
        remove,
    } = useFieldArray({
        control,
        name: "data",
        rules: {
            required: true
        }
    });
    
    const prods = useMemo(() => {
        setValue("production", "")
        if (factoryData.length > 0 && watch("factory") != 'none') {
            const prod = factoryData.find(f => f.factory == watch("factory"));
            return prod
        }
        else {
            return
        }
    }, [watch("factory"), factoryData])

    const lines = useMemo(() => {
        setValue("line", "")
        if (prods && watch("production") != 'none') {
            const line = prods.groups.find(f => f.production == watch("production"));
            return line
        }
        else {
            return
        }
    }, [watch("production"), prods])

    const onSubmit: SubmitHandler<IMachineAllByID> = async (data) => {
        const res = await API.InsertTarget({ ...data, emp: user.user })
        if (res) {
            reset();
            setIsOpen(false)
            refreshTarget()
        }
    }
    return (
        <div className="flex-1 px-14  overflow-auto">
            <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col gap-x-1 gap-y-2 overflow-auto">
                <div className=" flex gap-x-1">
                    <div id="factory" className="text-sm lg:text-base lg:w-1/3">
                        <label htmlFor="factory" className="text-blue-600 font-semibold">Factory{errors.factory && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <select {...register("factory", { required: true })} name="factory" className={`w-full p-1 rounded border ${errors.factory && "border-red-500 "} bg-white outline-0`}>
                            <option value="" selected>Select</option>
                            {factoryData.map((m, i) =>
                                <option key={m.factory + "_" + i} value={m.factory}>{m.factory}</option>
                            )}
                        </select>
                    </div>
                    <div id="production" className="text-sm lg:text-base lg:w-1/3">
                        <label htmlFor="production" className="text-blue-600 font-semibold">Production{errors.production && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <select {...register("production", { required: true })} name="production" className={`w-full p-1 rounded border ${errors.production && "border-red-500 "} bg-white outline-0`}>
                            <option value="" selected>Select</option>
                            {prods && prods.groups.map((m, i) =>
                                <option key={m.production + "_" + i} value={m.production}>{m.production}</option>
                            )}
                        </select>
                    </div>
                    <div id="line" className="text-sm lg:text-base lg:w-1/3">
                        <label htmlFor="line" className="text-blue-600 font-semibold">Line{errors.line && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <select {...register("line", { required: true })} name="line" className={`w-full p-1 rounded border ${errors.line && "border-red-500 "} bg-white outline-0`}>
                            <option value="" selected>Select</option>
                            {lines && lines.line.map((m, i) =>
                                <option key={m + "_" + i} value={m}>{m}</option>
                            )}
                        </select>
                    </div>
                </div>
                <div className="">
                    <div id="Program" className="text-sm lg:text-base">
                        <label htmlFor="program" className="text-blue-600 font-semibold">Program{errors.program && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <input type="text"  {...register("program", { required: true })} id="program" className={`w-full p-1 rounded border  ${errors.program && "border-red-500 "} bg-white outline-0`} />
                    </div>
                </div>
                <div className="mb-1">
                    <div id="Lane" className="text-sm lg:text-base">
                        <label htmlFor="Lane" className="text-blue-600 font-semibold">Lane{errors.lane && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <input type="number" min={0} max={100}  {...register("lane", { required: true })} id="Lane" className={`w-full p-1 rounded border ${errors.lane && "border-red-500 "} bg-white outline-0`} />
                    </div>
                </div>
                <div className="flex justify-end px-2">
                    <button type="button" className="text-sm lg:text-base px-1 py-0.5 rounded flex items-center gap-x-1 text-blue-500 hover:ring-2 ring-offset-2 hover:bg-blue-50 font-semibold active:scale-95" onClick={() => { append({ mc: (fields.length + 1).toString().padStart(2, '0'), ct: 0 }) }}>
                        <CirclePlus size={18} />
                        New MC
                    </button>
                </div>
                <div className={`flex-1 p-5 overflow-auto  border  border-blue-100 rounded bg-blue-50 ${errors.data?.root && "border-red-500 bg-red-50"}`}>

                    {fields.map((item, index) => {
                        return (
                            <>
                                <div key={item.id} className="flex flex-wrap lg:flex-nowrap items-center  gap-2 mb-2 border border-blue-200 p-1.5 rounded bg-blue-100/50 text-sm lg:text-base">
                                    <div id="MC" className="w-full lg:w-5/12 flex items-center gap-x-1 bg-blue-500 border border-blue-500  rounded">
                                        <label htmlFor="MC" className="text-white flex items-center justify-center flex-1 gap-x-1 font-semibold text-sm">
                                            <Cog size={16} /> MC
                                        </label>
                                        <input type="text"  {...register(`data.${index}.mc`, { required: true })} placeholder="Machine No" id="MC" className=" w-3/4 p-1 rounded border bg-white outline-0" />
                                    </div>
                                    <div id="CT" className="w-full lg:w-5/12  flex items-center  gap-x-1 bg-blue-500 border border-blue-500  rounded">
                                        <label htmlFor="program" className="text-white flex items-center justify-center flex-1 gap-x-1 font-semibold text-sm">
                                            <Shell size={16} />CT
                                        </label>
                                        <input type="number" step={0.01}  {...register(`data.${index}.ct`, { required: true })} placeholder="CT" id="CT" className={`w-3/4 p-1 rounded border ${errors.data?.[index]?.ct && "border-red-500 "}} bg-white outline-0`} />
                                    </div>

                                    <div id="DEL" className="w-full lg:w-2/12  p-1 bg-blue-100/50 rounded flex justify-center">
                                        <button onClick={() => remove(index)} type="button" className="hover:w-full text-red-100 text-center bg-red-500 rounded p-1 flex justify-center">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            </>
                        )
                    })}

                </div>
                <div className="text-end">
                    <button type="reset" className="bg-zinc-100 hover:bg-zinc-200  p-1.5">Reset</button>
                    <button type="submit" className=" text-white bg-blue-500 hover:bg-blue-400  p-1.5 ">
                        Submit
                    </button>
                </div>
            </form>
        </div>
    )
}

export const ModifyForm: React.FC<{ factoryData: IGroupFactory[]; setIsOpen: (value: boolean) => void; data: IMachineAllByID | undefined }> = ({ factoryData = [], setIsOpen, data }) => {
    const { refreshTarget } = useCTMounterContext();
    const {
        register, control, handleSubmit, reset, watch, setValue, formState: { errors }
    } = useForm<IMachineAllByID>({
        defaultValues: data
    })
    const {
        fields,
        append,
        remove,
    } = useFieldArray({
        control,
        name: "data",
        rules: {
            required: true
        }
    });

    const prods = useMemo(() => {
        data ? setValue("production", data.production) : setValue("production", "")
        if (factoryData.length > 0 && watch("factory") != 'none') {
            const prod = factoryData.find(f => f.factory == watch("factory"));
            return prod
        }
        else {
            return
        }
    }, [watch("factory"), factoryData, data])

    const lines = useMemo(() => {
        data ? setValue("line", data.line) : setValue("line", "")
        if (prods && watch("production") != 'none') {
            const line = prods.groups.find(f => f.production == watch("production"));
            return line
        }
        else {
            return
        }
    }, [watch("production"), prods])

    const onSubmit: SubmitHandler<IMachineAllByID> = async (data) => {
        const res = await API.UpdateMC({ ...data, emp: user.user })
        if (res) {
            reset();
            setIsOpen(false)
            refreshTarget()
        }

    }
    return (
        <div className="flex-1 px-14  overflow-auto">
            <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col gap-x-1 gap-y-2 overflow-auto">
                <div className=" flex gap-x-1">
                    <div id="factory" className="text-sm lg:text-base lg:w-1/3">
                        <label htmlFor="factory" className="text-blue-600 font-semibold">Factory{errors.factory && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <select {...register("factory", { required: true })} disabled name="factory" className={`disabled:opacity-100 w-full p-1 rounded border ${errors.factory && "border-red-500 "} bg-white outline-0`}>
                            <option value="" selected>Select</option>
                            {factoryData.map((m, i) =>
                                <option key={m.factory + "_" + i} value={m.factory}>{m.factory}</option>
                            )}
                        </select>
                    </div>
                    <div id="production" className="text-sm lg:text-base lg:w-1/3">
                        <label htmlFor="production" className="text-blue-600 font-semibold">Production{errors.production && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <select {...register("production", { required: true })} disabled name="production" className={`disabled:opacity-100 w-full p-1 rounded border ${errors.production && "border-red-500 "} bg-white outline-0`}>
                            <option value="" selected>Select</option>
                            {prods && prods.groups.map((m, i) =>
                                <option key={m.production + "_" + i} value={m.production}>{m.production}</option>
                            )}
                        </select>
                    </div>
                    <div id="line" className="text-sm lg:text-base lg:w-1/3">
                        <label htmlFor="line" className="text-blue-600 font-semibold">Line{errors.line && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <select {...register("line", { required: true })} disabled name="line" className={`disabled:opacity-100 w-full p-1 rounded border ${errors.line && "border-red-500 "} bg-white outline-0`}>
                            <option value="" selected>Select</option>
                            {lines && lines.line.map((m, i) =>
                                <option key={m + "_" + i} value={m}>{m}</option>
                            )}
                        </select>
                    </div>
                </div>
                <div className="">
                    <div id="Program" className="text-sm lg:text-base ">
                        <label htmlFor="program" className="text-blue-600 font-semibold">Program{errors.program && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <input type="text"  {...register("program", { required: true })} disabled id="program" className={`w-full p-1 rounded border  ${errors.program && "border-red-500 "} bg-white outline-0`} />
                    </div>
                </div>
                <div className="mb-1">
                    <div id="Lane" className="text-sm lg:text-base ">
                        <label htmlFor="Lane" className="text-blue-600 font-semibold">Lane{errors.lane && <span className="text-red-500 ps-1 ">: Required</span>}</label>
                        <input type="number" min={0} max={100}  {...register("lane", { required: true })} disabled id="Lane" className={`w-full p-1 rounded border ${errors.lane && "border-red-500 "} bg-white outline-0`} />
                    </div>
                </div>
                <div className="flex justify-end px-2">
                    <button type="button" className="text-sm lg:text-base px-1 py-0.5 rounded flex items-center gap-x-1 text-blue-500 hover:ring-2 ring-offset-2 hover:bg-blue-50 font-semibold active:scale-95" onClick={() => { append({ mc: (fields.length + 1).toString().padStart(2, '0'), ct: 0 }) }}>
                        <CirclePlus size={18} />
                        New MC
                    </button>
                </div>
                <div className={`flex-1 p-5 overflow-auto  border  border-blue-100 rounded bg-blue-50 ${errors.data?.root && "border-red-500 bg-red-50"}`}>

                    {fields.map((item, index) => {
                        return (
                            <>
                                <div key={item.id} className="flex flex-wrap lg:flex-nowrap items-center  gap-2 mb-2 border border-blue-200 p-1.5 rounded bg-blue-100/50 text-sm lg:text-base">
                                    <div id="MC" className="w-full lg:w-5/12 flex items-center gap-x-1 bg-blue-500 border border-blue-500 rounded">
                                        <label htmlFor="MC" className="text-white flex items-center justify-center flex-1 gap-x-1 px-1 font-semibold text-sm">
                                            <Cog size={16} /> MC
                                        </label>
                                        <input type="text"  {...register(`data.${index}.mc`, { required: true })} placeholder="Machine No" id="MC" className=" w-3/4 p-1 rounded  bg-white outline-0" />
                                    </div>
                                    <div id="CT" className="w-full lg:w-5/12 flex items-center  gap-x-1 bg-blue-500 border border-blue-500 rounded">
                                        <label htmlFor="program" className="text-white flex items-center justify-center flex-1 gap-x-1 px-1 font-semibold text-sm">
                                            <Shell size={16} />CT
                                        </label>
                                        <input type="number" step={0.01}  {...register(`data.${index}.ct`, { required: true })} placeholder="CT" id="CT" className={`w-3/4 p-1 rounded  ${errors.data?.[index]?.ct && "border-red-500 "}} bg-white outline-0`} />
                                    </div>

                                    <div id="DEL" className="w-full lg:w-2/12  p-1 bg-blue-100/50 rounded flex justify-center">
                                        <button onClick={() => remove(index)} type="button" className="hover:w-full text-red-100 text-center bg-red-500 rounded p-1 flex justify-center">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            </>
                        )
                    })}

                </div>
                <div className="text-end">
                    <button type="reset" className="bg-zinc-100 hover:bg-zinc-200  p-1.5">Reset</button>
                    <button type="submit" className=" text-white bg-blue-500 hover:bg-blue-400  p-1.5">
                        Submit
                    </button>
                </div>
            </form>
        </div>
    )
}
export const DeleteForm: React.FC<{ setIsOpen: (value: boolean) => void; data: IMachineAllByID | undefined }> = ({ setIsOpen, data }) => {
    const { refreshTarget } = useCTMounterContext();
    const onSubmit = async () => {

        if (data?.id) {
            const res = await API.DeleteTarget_Id({ id: data.id, emp: user.user })
            if (res) {
                setIsOpen(false)
                refreshTarget()
            }

        }
    }
    return (
        <>
            <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                        <TriangleAlert size={24} aria-hidden="true" className=" text-red-600" />
                    </div>
                    <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                        <DialogTitle as="h3" className="text-base font-semibold leading-6 text-gray-900">
                            Delete
                        </DialogTitle>
                        <div className="mt-2">
                            <p className="text-sm text-gray-500">
                                Are you sure you delete lane {data?.lane} in factory : {data?.factory} production : {data?.production} line : {data?.line} <br /> program : {data?.program} ?
                            </p>
                        </div>
                    </div>
                </div>
            </div >
            <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">

                <button
                    type="button"
                    data-autofocus
                    onClick={() => setIsOpen(false)}
                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={onSubmit}
                    className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500  sm:w-auto"
                >
                    Delete
                </button>
            </div>
        </>
    )
}
export default CTEditor