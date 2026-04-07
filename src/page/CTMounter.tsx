import { Boxes, CirclePlus, ClipboardList, Cog, Factory, PackageOpenIcon, Pencil, RailSymbol, RectangleEllipsis, Search, Shell, Trash2, Wrench } from "lucide-react"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ILoadLine } from "../model/ILoadLine"
import * as _ from "lodash"
import { SubmitHandler, useForm } from "react-hook-form"
import { IMFG } from "../model/IMFG"
import { ILoadCT } from "../model/ILoadCT"
import CTEditor, { DeleteForm, ModifyForm, NewForm } from "../components/CTEditor"
import { CTMounterContext, useCTMounterContext } from "../context/CTMounterContext"
import { IMachineAllByID } from "../model/IMachineAllByID"
import { toast } from "react-toastify"
import authService from "../services/auth.service"
import { IUserAccount } from "../tools/encodeDecode"
import API,{ toastOpt } from "../services/CTAPI"
export interface IGroupFactory {
    factory: string;
    groups: Line[];
}
export interface Line {
    production: string;
    line: string[];
}

const user:IUserAccount = authService.getCurrentUser();

const MounterCTPage = () => {
    const [factoryData, setFactoryData] = useState<IGroupFactory[]>([])
    const [targetData, setTargetData] = useState<ILoadCT[]>([])
    const [targetDataGrouped, setTargetDataGrouped] = useState<{ name: string; groups: ILoadCT[]; }[]>([])
    const [groupDataBy, setGroupDataBy] = useState<"Factory" | "Production" | "Line" | "Program">("Line");
    const [dataByID, setDataByID] = useState<IMachineAllByID>()

    //IsOpen value of modal 
    const [isOpenNewFrom, setIsOpenNewFrom] = useState(false);
    const [isOpenModifyFrom, setIsOpenModifyFrom] = useState(false);
    const [isOpenDelForm, setIsOpenDelForm] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        setValue
    } = useForm<IMFG>()

    const onSubmit: SubmitHandler<IMFG> = async (data) => fetchTarget(data)
    //Fetch Data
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
    const fetchTarget = async (data: IMFG) => {
        const res: ILoadCT[] = await API.LoadTarget(data)
        setTargetData(res)
    }

    const GroupedTargetData = (data: ILoadCT[], groupTargetBy: string) => {
        const groups = Object.entries(_.groupBy(data, groupTargetBy.toLowerCase())).map(m => ({
            name: m[0],
            groups: m[1]
        }))
        setTargetDataGrouped(groups)
    }

    const refreshTarget = useCallback(
        () => {
            fetchTarget(watch())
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
        fetchTarget(watch())
    }, [])

    const value = useMemo(
        () => ({
            targetData,
            refreshTarget,
            setDataByID,
            setIsOpenModifyFrom,
            setIsOpenDelForm
        })
        , [targetData])
        
    return (
        <>
            <CTMounterContext.Provider value={value}>
                <div className=" px-14 pb-4 flex-1 flex flex-col overflow-auto bg-blue-50 ">
                    <div className=" p-2 bg-blue-50">
                        <form onSubmit={handleSubmit(onSubmit)} className="flex items-end gap-x-1 mb-2">
                            <div id="factory" className="lg:w-[10%]">
                                <label htmlFor="factory" className="text-blue-600 font-semibold">Factory</label>
                                <select {...register("factory")} name="factory" className=" w-full p-1 rounded border bg-white outline-0">
                                    <option value="none">All</option>
                                    {factoryData.map((m, i) =>
                                        <option key={m.factory + "_" + i} value={m.factory}>{m.factory}</option>
                                    )}
                                </select>
                            </div>
                            <div id="production" className="lg:w-[10%]">
                                <label htmlFor="production" className="text-blue-600 font-semibold">Production</label>
                                <select {...register("production")} name="production" className="w-full p-1 rounded border bg-white outline-0">
                                    <option value="none">All</option>
                                    {prods && prods.groups.map((m, i) =>
                                        <option key={m.production + "_" + i} value={m.production}>{m.production}</option>
                                    )}
                                </select>
                            </div>
                            <div id="line" className="lg:w-[10%]">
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
                                    <option value={"Factory"}>Factory</option>
                                    <option value={"Production"}>Production</option>
                                    <option value={"Line"}>Line</option>
                                    <option value={"Program"}>Program</option>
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
                                        <FormTarget key={item.mc + "_" + i} data={item} i={i} />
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
                <CTEditor isOpen={isOpenNewFrom} setIsOpen={setIsOpenNewFrom} screenHeight='h-full'>
                    <NewForm factoryData={factoryData} setIsOpen={setIsOpenNewFrom} />
                </CTEditor>
                <CTEditor isOpen={isOpenModifyFrom} setIsOpen={setIsOpenModifyFrom} screenHeight='h-full'>
                    <ModifyForm factoryData={factoryData} data={dataByID} setIsOpen={setIsOpenModifyFrom} />
                </CTEditor>
                <CTEditor isOpen={isOpenDelForm} setIsOpen={setIsOpenDelForm}>
                    <DeleteForm data={dataByID} setIsOpen={setIsOpenDelForm} />
                </CTEditor>
            </CTMounterContext.Provider>

        </>
    )
}
const FormTarget: React.FC<{ data: ILoadCT, i: number, }> = ({ data, i }) => {
    const { targetData, refreshTarget, setDataByID, setIsOpenModifyFrom, setIsOpenDelForm } = useCTMounterContext();
    const [isEdit, setIsEdit] = useState(false);
    const {
        register,
        reset,
        handleSubmit,
        setError,
        formState: { isDirty, errors }
    } = useForm<ILoadCT>({
        defaultValues: data
    });

    const modifyTargetByID = (id: string, mode: 'modify' | 'delete') => {
        if (targetData.length > 0) {
            const dataByID = targetData.filter(f => f.id === id)
            if (dataByID.length > 0) {
                const obj: IMachineAllByID = {
                    id: id,
                    factory: dataByID[0].factory,
                    production: dataByID[0].production,
                    line: dataByID[0].line,
                    lane: dataByID[0].lane,
                    program: dataByID[0].program,
                    data: [...dataByID].map(m => ({ mc: m.mc, ct: m.ct }))
                }
                setDataByID(obj)
                mode === 'modify' ?
                    setIsOpenModifyFrom(true)
                    :
                    setIsOpenDelForm(true)
            } else {
                toast.error("This ID has no data", toastOpt)
            }

        }
        else {
            toast.error("No Target Data", toastOpt)
            console.log("No Target Data")
        }
    }

    const onSubmit: SubmitHandler<ILoadCT> = async (data) => {
        //ADMIN11
        const obj = {
            id: data.id,
            emp: user.user,
            mc: data.mc,
            ct: Number(data.ct)
        }
        const res = await API.UpdateTarget(obj)
        if (res) {
            setIsEdit(false)
            refreshTarget()
        }
        else {
            setError('ct', { type: 'manual', message: 'When something wrong please try again' })
        }
    }

    return (
        <>
            {
                !isEdit ?
                    <div className={` relative my-1 px-5 ${i % 2 == 0 && ""} border border-blue-200 rounded-lg p-2 group bg-white text-xs sm:text-sm md:text-base`}>
                        <div className="absolute hidden group-hover:flex right-2 top-2  gap-x-1">
                            <button onClick={() => setIsEdit(true)} className="p-1 bg-yellow-400 rounded text-white"><Pencil size={18} /></button>
                            <button onClick={() => modifyTargetByID(data.id, 'delete')} className="p-1 bg-red-500 rounded text-white"><Trash2 size={18} /></button>
                            <button onClick={() => modifyTargetByID(data.id, 'modify')} className="p-1 bg-blue-500 rounded text-white"> <Wrench size={18} /> </button>
                        </div>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Factory className="p-0.5" size={20} /></span><span>Factory :</span><span>{data.factory}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Boxes className=" text-amber-500 p-0.5 rounded bg-amber-100" size={20} /></span><span>Production :</span><span>{data.production}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><RectangleEllipsis className="text-yellow-400 p-0.5 rounded bg-yellow-100" size={20} /></span><span>Line :</span><span>{data.line}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><ClipboardList className="text-blue-400 p-0.5 rounded bg-blue-100" size={20} /></span><span>Program :</span><span>{data.program}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><RailSymbol className="text-pink-400 p-0.5 rounded bg-pink-100" size={20} /></span><span>Lane :</span><span>{data.lane}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Cog className="text-orange-400 p-0.5 rounded bg-orange-100" size={20} /></span><span>MC :</span><span>{data.mc}</span></p>
                        <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><Shell className="text-green-400 p-0.5 rounded bg-green-100" size={20} /><span>CT :</span><span>{data.ct}</span></p>
                    </div>
                    :
                    <form onSubmit={handleSubmit(onSubmit)} className="border pt-2 border-blue-200 rounded-lg group bg-white overflow-auto  text-xs sm:text-sm md:text-base">
                        <div className={` relative my-1 px-5 ${i % 2 == 0 && ""} `}>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Factory className="p-0.5" size={20} /></span><span>Factory :</span><span>{data.factory}</span></p>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Boxes className=" text-amber-500 p-0.5 rounded bg-amber-100" size={20} /></span><span>Production :</span><span>{data.production}</span></p>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><RectangleEllipsis className="text-yellow-400 p-0.5 rounded bg-yellow-100" size={20} /></span><span>Line :</span><span>{data.line}</span></p>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><ClipboardList className="text-blue-400 p-0.5 rounded bg-blue-100" size={20} /></span><span>Program :</span><span>{data.program}</span></p>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><RailSymbol className="text-pink-400 p-0.5 rounded bg-pink-100" size={20} /></span><span>Lane :</span><span>{data.lane}</span></p>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><span><Cog className="text-orange-400 p-0.5 rounded bg-orange-100" size={20} /></span><span>MC :</span><span>{data.mc}</span></p>
                            <p className="flex gap-x-1 items-center px-2 hover:bg-blue-50"><Shell className="text-green-400 p-0.5 rounded bg-green-100" size={20} /><span>CT :</span>
                                <span>
                                    <input type="number" step={.01} className=" bg-transparent outline-none" {...register("ct")} />
                                </span>
                            </p>

                        </div>
                        <div className={`flex gap-x-1 items-center justify-between  p-1 px-2 group  ${errors.ct ? "isError bg-red-500" : isDirty ? "isDirty bg-yellow-100" : "bg-none"}`}>
                            <div>
                                <p className={`text-amber-700 hidden group-[.isDirty]:block `}>Document modified.</p>
                                <p className={`text-white hidden group-[.isError]:block`}>{errors.ct?.message}</p>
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
export default MounterCTPage