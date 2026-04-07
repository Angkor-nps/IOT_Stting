import { useCallback, useEffect, useMemo, useState } from "react";
import { ILoadTarget } from "../model/ILoadTarget";
import { IGroupFactory } from "./CTMounter";
import { SubmitHandler, useForm } from "react-hook-form";
import { IMFG } from "../model/IMFG";
import API from "../services/CTAPI";
import { ILoadLine } from "../model/ILoadLine";
import * as _ from "lodash";
import { Search, CirclePlus, PackageOpenIcon, RectangleEllipsis, Boxes, Pencil, Trash2 } from "lucide-react";
import TargetAPI from "../services/TargetAPI";
import SPI_Img from '../assets/machine_img/SPI.png'
import AOI_Img from '../assets/machine_img/AOI.png'
import Mounter from '../assets/machine_img/Mounter.png'
import authService from "../services/auth.service";
import { IUserAccount } from "../tools/encodeDecode";
import { TargetContext, useTargetContext } from "../context/TargetContext";
import TargetEditor, { DeleteForm, NewForm } from "../components/TargetEditor";
const user: IUserAccount = authService.getCurrentUser();
const TargetPage = () => {

    const [factoryData, setFactoryData] = useState<IGroupFactory[]>([])
    const [targetData, setTargetData] = useState<ILoadTarget[]>([])
    const [targetDataGrouped, setTargetDataGrouped] = useState<{ name: string; groups: ILoadTarget[]; }[]>([])
    const [groupDataBy, setGroupDataBy] = useState<"Factory" | "Production" | "Line" | "Program">("Line");
    const [targetDataSelect, setTargetDataSelect] = useState<ILoadTarget>();

    //IsOpen value of modal 
    const [isOpenNewFrom, setIsOpenNewFrom] = useState(false);
    const [isOpenDelForm, setIsOpenDelForm] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        setError
    } = useForm<IMFG>()

    const onSubmit: SubmitHandler<IMFG> = async (data) => {
        console.log(data)
        setError("production", { type: 'manual', message: 'Please select production' })
        fetchSetting(data)
    }


    const fetchLoadline = async () => {
        const res: ILoadLine[] = await API.Loadline()
        const group = Object.entries(_.groupBy(res, 'factory')).map(m => ({
            factory: m[0],
            groups: m[1].map(item => ({
                production: item.production,
                line: item.line
            })
            )
        }
        ))
        setFactoryData(group)
        // console.log(groupBy(ss, 'factory'))
    }

    const fetchSetting = async (data: IMFG) => {
        const res: ILoadTarget[] = await TargetAPI.LoadSetting(data)
        setTargetData(res)
        console.log(res);
    }
    
    const GroupedTargetData = (data: ILoadTarget[], groupTargetBy: string) => {
        const groups = Object.entries(_.groupBy(data, groupTargetBy.toLowerCase())).map(m => ({
            name: m[0],
            groups: m[1]
        }))
        setTargetDataGrouped(groups)
    }

    const refreshTarget = useCallback(
        () => {
            fetchSetting(watch())
        },
        [watch()],
    )

    const prods = useMemo(() => {
        setValue("production", "none")
        if (factoryData.length > 0 && watch("factory") != 'none') {
            const prod = factoryData.find(f => f.factory == watch("factory"));
            console.log(prod)
            return prod
        }
        else {
            return
        }
    }, [watch("factory"), factoryData])

    const lines = useMemo(() => {
        setValue("line", "none")
        if (prods && watch("production") != 'none') {
            console.log(prods)
            const line = prods.groups.find(f => f.production == watch("production"));
            console.log(line)
            return line
        }
        else {
            return
        }
    }, [watch("production"), prods])

    useEffect(() => {
        targetData.length > 0 ? GroupedTargetData(targetData, groupDataBy) : setTargetDataGrouped([])
    }, [targetData, groupDataBy])

    useEffect(() => {
        fetchLoadline();
        fetchSetting(watch())
    }, [])
    const value = useMemo(
        () => ({
            refreshTarget,
            setTargetDataSelect,
            setIsOpenDelForm

        })
        , [targetData])

        useEffect(() => {
            console.log('targetData:', targetData);
            console.log('factoryData:', factoryData);
            console.log('targetDataGrouped:', targetDataGrouped);
        }, [targetData, factoryData, targetDataGrouped]);
        
    return (
        <>
            <TargetContext.Provider value={value}>
                <div className=" px-14 pb-4 flex-1 flex flex-col overflow-auto bg-blue-50">
                    <div className=" p-2 bg-blue-50">
                        <form onSubmit={handleSubmit(onSubmit)} className="flex items-end gap-x-1 mb-2">
                            <div id="factory" className=" lg:w-[10%]">
                                <label htmlFor="factory" className="text-blue-600 font-semibold">Factory</label>
                                <select {...register("factory")} name="factory" className=" w-full p-1 rounded border bg-white outline-0">
                                    <option value="none">All</option>
                                    {factoryData.map((m, i) =>
                                        <option key={m.factory + "_" + i} value={m.factory}>{m.factory}</option>
                                    )}
                                </select>
                            </div>
                            <div id="production" className=" lg:w-[10%]">
                                <label htmlFor="production" className="text-blue-600 font-semibold">Production</label>
                                <select {...register("production")} name="production" className="w-full p-1 rounded border bg-white outline-0">
                                    <option value="none">All</option>
                                    {prods && prods.groups.map((m, i) =>
                                        <option key={m.production + "_" + i} value={m.production}>{m.production}</option>
                                    )}
                                </select>
                            </div>
                            <div id="line" className=" lg:w-[10%]">
                                <label htmlFor="line" className="text-blue-600 font-semibold">Line</label>
                                <select {...register("line")} name="line" className="w-full p-1 rounded border bg-white outline-0">
                                    <option value="none">All</option>
                                    {lines && lines.line.map((m, i) =>
                                        <option key={m + "_" + i} value={m}>{m}</option>
                                    )}
                                </select>
                            </div>
                            <button type="submit" className=" text-blue-500 bg-blue-50 rounded p-1.5">
                                <Search size={24} />
                            </button>
                        </form>
                        <div className="flex justify-between  ">
                            <div className="flex items-center gap-x-1 rounded bg-blue-100">
                                <label htmlFor="groupData" className="px-1  text-blue-600 font-semibold">Group By</label>
                                <select id="groupData" value={groupDataBy} onChange={(e) => setGroupDataBy(e.target.value as "Factory" | "Production" | "Line" | "Program")} className=" flex-1 p-0.5 m-0.5 border-0 rounded bg-white outline-0">
                                    <option value={"Production"}>Production</option>
                                    <option value={"Line"}>Line</option>
                                </select>
                            </div>
                            <div>
                                <button type="button" onClick={() => setIsOpenNewFrom(true)} className="inline-flex items-center gap-x-1 text-white rounded bg-blue-500 p-0.5 px-1 ">
                                    <CirclePlus size={18} />New
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto">
                        {
                            targetDataGrouped.length > 0 ? targetDataGrouped.map(m =>
                                <div key={m.name}>
                                    <p className="p-1 text-lg bg-blue-50 text-blue-600 bg-gradient-to-l  rounded-b font-semibold">{groupDataBy} {m.name}</p>
                                    {m.groups.map((item, i) =>
                                        <FormTarget key={item.id + "_" + i} data={item} i={i} />
                                    )}
                                </div>
                            )
                                :
                                <div className="h-full flex items-center justify-center">
                                    <div className="text-center font-semibold text-blue-500">
                                        <PackageOpenIcon size={128} />
                                        No Data..
                                    </div>
                                </div>
                        }
                    </div>
                </div>
                <TargetEditor isOpen={isOpenNewFrom} setIsOpen={setIsOpenNewFrom} srceenWidth="w-full">
                    <NewForm factoryData={factoryData} setIsOpen={setIsOpenNewFrom} />
                </TargetEditor>
                <TargetEditor isOpen={isOpenDelForm} setIsOpen={setIsOpenDelForm} srceenWidth="w-full md:w-3/6 lg:w-2/5">
                    <DeleteForm data={targetDataSelect} setIsOpen={setIsOpenDelForm} />
                </TargetEditor>
            </TargetContext.Provider>

        </>
    )
}
const FormTarget: React.FC<{ data: ILoadTarget, i: number, }> = ({ data, i }) => {
    const { refreshTarget, setTargetDataSelect, setIsOpenDelForm } = useTargetContext();
    const [isEdit, setIsEdit] = useState(false);
    const {
        register,
        reset,
        handleSubmit,
        setError,
        formState: { isDirty, errors }
    } = useForm<ILoadTarget>({
        defaultValues: data
    });

    const onSubmit: SubmitHandler<ILoadTarget> = async (data) => {
        const obj = { ...data, emp: user.user }
        const res = await TargetAPI.UpdateSetting(obj)
        if (res) {
            setIsEdit(false)
            refreshTarget()
        }
        else {
            setError("root", { type: 'manual', message: 'When something wrong please try again' })
        }

    }
    return (

        <>{!isEdit ?
            <>
                <div className={` relative my-1 px-5 ${i % 2 == 0 && ""} border border-blue-200 rounded-lg p-2 group bg-white`}>
                    <div className="absolute hidden group-hover:flex right-2 top-2  gap-x-1">
                        <button onClick={() => setIsEdit(true)} className="p-1 bg-yellow-400 rounded text-white"><Pencil size={18} /></button>
                        <button onClick={() => (setTargetDataSelect(data), setIsOpenDelForm(true))} className="p-1 bg-red-500 rounded text-white"><Trash2 size={18} /></button>
                    </div>
                    <div id="MFG_INFO" className="my-2">
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Boxes className=" text-amber-500 p-0.5 rounded bg-amber-100" size={20} /></span><span>Production :</span><span>{data.production}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><RectangleEllipsis className="text-yellow-400 p-0.5 rounded bg-yellow-100" size={20} /></span><span>Line :</span><span>{data.line}</span></p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 l gap-y-2 gap-x-2 mb-1.5">
                        <div id="SPI" className="rounded-lg  bg-blue-50 hover:bg-blue-50/60 group spi-group border border-blue-100 shadow-inner shadow-blue-200 overflow-auto">
                            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner shadow-blue-200  group-hover:bg-blue-100 mb-1 px-2 py-1"><span className="shadow-lg rounded"><img className="rounded brightness-125 h-12" src={SPI_Img} alt="SPI" /></span><span className="font-semibold ">SPI</span></p>
                            <div className="mx-5 py-2  text-zinc-600">
                                <p><span>{data.spi_target}</span></p>
                            </div>
                        </div>
                        <div id="AOI" className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group/item hover:bg-blue-50 border border-blue-100 hover:border-blue-100 shadow-inner overflow-auto">
                            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner group-hover/item:text-blue-600 group-hover/item:bg-blue-100 mb-1 px-2 py-1"><span> <img className="brightness-125 rounded h-12" src={AOI_Img} alt="SPI" /></span><span className="font-semibold">AOI</span></p>
                            <div className="mx-5 py-2  text-zinc-600">
                                <p className="grid grid-cols-2 mb-1">Pre  <span>{data.aoi_pre_target}</span></p>
                                <p className="grid grid-cols-2">Post  <span>{data.aoi_post_target}</span></p>
                            </div>
                        </div>
                        <div id="MOUNTER" className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group/item hover:bg-blue-50 border border-blue-100 hover:border-blue-100 shadow-inner overflow-auto">
                            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner group-hover/item:text-blue-600 group-hover/item:bg-blue-100 mb-1 px-2 py-1"><span> <img className="brightness-125 rounded h-12" src={Mounter} alt="SPI" /></span><span className="font-semibold">Mounter</span></p>
                            <div className="mx-5 py-2 text-zinc-600">
                                <p className="grid grid-cols-2 mb-1">Drop rate <span>{data.mount_drop_target}</span></p>
                                <p className="grid grid-cols-2 mb-1">Pickup rate <span>{data.mount_pickup_target}</span></p>
                                <p className="grid grid-cols-2 mb-1">Balance rate <span>{data.mount_balance_target}</span></p>
                                <p className="grid grid-cols-2 mb-1">Efficency rate <span>{data.mount_effic_target}</span></p>
                                <p className="grid grid-cols-2 ">Yield rate <span>{data.mount_yield_target}</span></p>
                            </div>
                        </div>
                    </div>
                </div>
            </>
            :
            <form onSubmit={handleSubmit(onSubmit)} className="border border-blue-200 rounded-lg pt-2 bg-white overflow-auto">
                <div className={` relative my-1 px-5 ${i % 2 == 0 && ""} `}>
                    <div className="my-2">
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Boxes className=" text-amber-500 p-0.5 rounded bg-amber-100" size={20} /></span><span>Production :</span><span>{data.production}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><RectangleEllipsis className="text-yellow-400 p-0.5 rounded bg-yellow-100" size={20} /></span><span>Line :</span><span>{data.line}</span></p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-2 mb-1.5">
                        <div id="SPI" className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group spi-group border border-blue-100 shadow-inner shadow-blue-200 overflow-auto">
                            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner shadow-blue-200  group-hover:bg-blue-100 mb-1 px-2 py-1"><span className="shadow-lg rounded"><img className="rounded brightness-125 h-12" src={SPI_Img} alt="SPI" /></span><span className="font-semibold ">SPI</span></p>
                            <div className="mx-5 py-2  text-zinc-600">
                                <input type="number" min={-100} step='.5' className="px-1 rounded border border-blue-200" {...register("spi_target")} />
                            </div>
                        </div>
                        <div id="AOI" className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group/item hover:bg-blue-50 border border-blue-100 hover:border-blue-100 shadow-inner overflow-auto">
                            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner group-hover/item:text-blue-600 group-hover/item:bg-blue-100 mb-1 px-2 py-1"><span> <img className="brightness-125 rounded h-12" src={AOI_Img} alt="SPI" /></span><span className="font-semibold">AOI</span></p>
                            <div className="mx-5 py-2  text-zinc-600">
                                <p className="grid grid-cols-2 mb-1">Pre
                                    <input type="number" min={-100} step='.5' className="px-1 rounded border border-blue-200" {...register("aoi_pre_target")} />
                                </p>
                                <p className="grid grid-cols-2">Post
                                    <input type="number" min={-100} step='.5' className="px-1 rounded border border-blue-200" {...register("aoi_post_target")} />
                                </p>
                            </div>
                        </div>
                        <div id="MOUNTER" className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group/item hover:bg-blue-50 border border-blue-100 hover:border-blue-100 shadow-inner overflow-auto">
                            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner group-hover/item:text-blue-600 group-hover/item:bg-blue-100 mb-1 px-2 py-1"><span> <img className="brightness-125 rounded h-12" src={Mounter} alt="SPI" /></span><span className="font-semibold">Mounter</span></p>
                            <div className="mx-5 py-2 text-zinc-600">
                                <p className="grid grid-cols-2 mb-1">Drop rate
                                    <input type="number" min={-100} step='0.01' className="px-1 rounded border border-blue-200" {...register("mount_drop_target")} />
                                </p>
                                <p className="grid grid-cols-2 mb-1">Pickup rate
                                    <input type="number" min={-100} step='0.01' className="px-1 rounded border border-blue-200" {...register("mount_pickup_target")} />
                                </p>
                                <p className="grid grid-cols-2 mb-1">Balance rate
                                    <input type="number" min={-100} step='0.01' className="px-1 rounded border border-blue-200" {...register("mount_balance_target")} />
                                </p>
                                <p className="grid grid-cols-2 mb-1">Efficency rate
                                    <input type="number" min={-100} step='0.01' className="px-1 rounded border border-blue-200" {...register("mount_effic_target")} />
                                </p>
                                <p className="grid grid-cols-2 ">Yield rate
                                    <input type="number" min={-100} step='0.01' className="px-1 rounded border border-blue-200" {...register("mount_yield_target")} />
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className={`flex gap-x-1 items-center justify-between  p-1 px-2 group  ${errors.root ? "isError bg-red-500" : isDirty ? "isDirty bg-yellow-100" : "bg-none"}`}>
                    <div>
                        <p className={`text-amber-700 hidden group-[.isDirty]:block `}>Document modified.</p>
                        <p className={`text-white hidden group-[.isError]:block`}>{errors.root?.message}</p>
                    </div>
                    <div className="flex gap-x-1">
                        <button type="reset" className="bg-blue-50 text-blue-500 border border-blue-400 p-0.5 px-1 rounded" onClick={() => (reset(), setIsEdit(false))}>Cancel</button>
                        <button type="submit" disabled={!isDirty} className="bg-zinc-100 text-zinc-500 border border-zinc-400 p-0.5 px-1 rounded group-[.isDirty]:bg-blue-50 group-[.isDirty]:text-blue-500 group-[.isDirty]:border-blue-400">Update</button>
                    </div>
                </div>
            </form>
        }
        </>
    )
}
export default TargetPage