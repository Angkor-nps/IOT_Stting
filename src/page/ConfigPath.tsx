import { useCallback, useEffect, useMemo, useState } from "react";
import { ILoadLine } from "../model/ILoadLine";
import API from "../services/CTAPI";
import { IGroupFactory } from "./CTMounter";
import * as _ from "lodash";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { IMFG } from "../model/IMFG";
import { ILoadConfig } from "../model/ILoadConfig";
import ConfigAPI from "../services/ConfigAPI";
import {
  BellElectric,
  Boxes,
  CircleAlertIcon,
  EditIcon,
  FactoryIcon,
  FileArchiveIcon,
  FileAxis3d,
  GlobeLock,
  KeySquare,
  LocateFixed,
  MapPinned,
  PackageOpenIcon,
  PackagePlus,
  RectangleEllipsis,
  SearchIcon,
  Trash2Icon,
  UserRoundCog,
} from "lucide-react";
import { ConfigContext, useConfigContext } from "../context/ConfigContext";
import authService from "../services/auth.service";
import { IUserAccount } from "../tools/encodeDecode";
import ConfigEditor, {
  DeleteFormPath,
  NewFormPath,
} from "../components/ConfigEditor";
import { Tooltip } from "@mui/material";
const user: IUserAccount = authService.getCurrentUser();

const ConfigPath = () => {
  const [pathData, setPathData] = useState<ILoadConfig[]>([]);
  const [factoryData, setFactoryData] = useState<IGroupFactory[]>([]);
  const [pathDataGrouped, setPathDataGrouped] = useState<
    { name: string; groups: ILoadConfig[] }[]
  >([]);
  const [groupDataBy, setGroupDataBy] = useState<
    "Factory" | "Production" | "Line" | "Program" | "Station" | "type"
  >("Station");
  const [pathDataSelect, setPathDataSelect] = useState<ILoadConfig>();

  // เปิดปิด form insert กับ del
  const [isOpenNewPath, setIsOpenNewPath] = useState(false);
  const [isOpenDelForm, setIsOpenDelForm] = useState(false);

  const { register, handleSubmit, watch, setValue, setError } = useForm<IMFG>();

  const onSubmit: SubmitHandler<IMFG> = async (data) => {
    console.log(data);
    setError("production", {
      type: "manual",
      message: "Please select production",
    });
    fetchPath(data);
  };

  const GroupedPathData = (data: ILoadConfig[], groupPathBy: string) => {
    const groups = Object.entries(
      _.groupBy(data, groupPathBy.toLowerCase())
    ).map((m) => ({
      name: m[0],
      groups: m[1],
    }));
    setPathDataGrouped(groups);
  };

  const fetchLoadline = async () => {
    const res: ILoadLine[] = await API.Loadline();
    const group = Object.entries(_.groupBy(res, "factory")).map((m) => ({
      factory: m[0],
      groups: m[1].map((item) => ({
        production: item.production,
        line: item.line,
      })),
    }));
    setFactoryData(group);
  };

  const fetchPath = async (data: IMFG) => {
    const res: ILoadConfig[] = await ConfigAPI.LoadPath(data);
    setPathData(res);
    console.log(res);
  };

  const refreshPath = useCallback(() => {
    fetchPath(watch());
  }, [watch()]);

  const prods = useMemo(() => {
    setValue("production", "none");
    if (factoryData.length > 0 && watch("factory") != "none") {
      const prod = factoryData.find((f) => f.factory == watch("factory"));
      console.log(prod);
      return prod;
    } else {
      return;
    }
  }, [watch("factory"), factoryData]);

  const lines = useMemo(() => {
    setValue("line", "none");
    if (prods && watch("production") != "none") {
      console.log(prods);
      const line = prods.groups.find(
        (f) => f.production == watch("production")
      );
      console.log(line);
      return line;
    } else {
      return;
    }
  }, [watch("production"), prods]);

  useEffect(() => {
    pathData.length > 0
      ? GroupedPathData(pathData, groupDataBy)
      : setPathDataGrouped([]);
  }, [pathData, groupDataBy]);

  const value = useMemo(
    () => ({
      refreshPath,
      setPathDataSelect,
      setIsOpenDelForm,
    }),
    [pathData]
  );

  useEffect(() => {
    fetchLoadline();
    fetchPath(watch());
  }, []);

  return (
    <>
      <ConfigContext.Provider value={value}>
        <div className="px-14 py-4 flex-1 flex flex-col bg-blue-50/40 overflow-auto">
          <div className="flex flex-col gap-y-2">
            <div className="flex items-center justify-between">
              <div className="max-w-xl bg-[#EFF6FF] rounded-box">
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="flex items-center gap-4 p-2 justify-around"
                >
                  <div className="">
                    <select
                      {...register("factory")}
                      name="factory"
                      className="select w-full text-[#2563EB] font-semibold bg-[#DBEAFE] text-base"
                    >
                      <option value="none">Factory All</option>
                      {factoryData.map((m, i) => (
                        <option key={m.factory + "_" + i} value={m.factory}>
                          Factory : {m.factory}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="">
                    <select
                      {...register("production")}
                      name="production"
                      className="select w-full text-[#2563EB] font-semibold bg-[#DBEAFE] text-base"
                    >
                      <option value="none">Production All</option>
                      {prods &&
                        prods.groups.map((m, i) => (
                          <option
                            key={m.production + "_" + i}
                            value={m.production}
                          >
                            Production : {m.production}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <select
                      {...register("line")}
                      name="line"
                      className="select w-full text-[#2563EB] font-semibold bg-[#DBEAFE] text-base"
                    >
                      <option value="none">Line All</option>
                      {lines &&
                        lines.line.map((m, i) => (
                          <option key={m + "_" + i} value={m}>
                            Line : {m}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <button
                      type="submit"
                      className=" text-[#2563EB] p-2 rounded-xl bg-[#DBEAFE]"
                    >
                      <SearchIcon size={24} />
                    </button>
                  </div>
                </form>
              </div>
              <div>
                <button
                  onClick={() => setIsOpenNewPath(true)}
                  className="btn font-semibold text-base text-[#2563EB] rounded-xl bg-[#DBEAFE] border-none hover:bg-[#EFF6FF]"
                >
                  <PackagePlus size={24} />
                  New
                </button>
              </div>
            </div>
            <div className=" max-w-fit  bg-[#EFF6FF] rounded-box">
              <div className="flex items-center gap-3 p-2">
                <div>
                  <label
                    htmlFor="groupData"
                    className="text-[#2563EB] font-semibold"
                  >
                    Group By
                  </label>
                </div>
                <div>
                  <select
                    id="groupData"
                    value={groupDataBy}
                    onChange={(e) =>
                      setGroupDataBy(
                        e.target.value as
                          | "Factory"
                          | "Production"
                          | "Line"
                          | "Program"
                          | "Station"
                          | "type"
                      )
                    }
                    className="select w-full text-[#2563EB] font-semibold bg-[#DBEAFE] text-base"
                  >
                    <option value={"Factory"}>Factory</option>
                    <option value={"Production"}>Production</option>
                    <option value={"Line"}>Line</option>
                    <option value={"Station"}>Station</option>
                    <option value={"type"}>Type</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-auto py-4">
            <div className="overflow-auto">
              {pathDataGrouped.length > 0 ? (
                pathDataGrouped.map((m) => (
                  <div key={m.name}>
                    <p className="p-1 text-lg bg-blue-50 text-blue-600 bg-gradient-to-l  rounded-b font-semibold">
                      {groupDataBy} {m.name}
                    </p>
                    {m.groups.map((item, i) => (
                      <FormPath key={item.id + "_" + i} data={item} i={i} />
                    ))}
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center font-semibold text-blue-500">
                    <PackageOpenIcon size={128} />
                    No Data..
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <ConfigEditor
          isOpen={isOpenNewPath}
          setIsOpen={setIsOpenNewPath}
          screenHeight="h-full"
        >
          <NewFormPath factoryData={factoryData} setIsOpen={setIsOpenNewPath} />
        </ConfigEditor>
        <ConfigEditor isOpen={isOpenDelForm} setIsOpen={setIsOpenDelForm}>
          <DeleteFormPath data={pathDataSelect} setIsOpen={setIsOpenDelForm} />
        </ConfigEditor>
      </ConfigContext.Provider>
    </>
  );
};

const FormPath: React.FC<{ data: ILoadConfig; i: number }> = ({ data, i }) => {
  const { setIsOpenDelForm, setPathDataSelect, refreshPath } =
    useConfigContext();
  const [isEdit, setIsEdit] = useState(false);
  const [stations, setStations] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [extensions, setExtensions] = useState<string[]>([]);
  const [factoryData, setFactoryData] = useState<IGroupFactory[]>([]);
  const {
    watch,
    setValue,
    register,
    reset,
    control,
    handleSubmit,
    setError,

    formState: { isDirty, errors },
  } = useForm<ILoadConfig>({
    defaultValues: data,
  });
  
  const selectedStation = watch("station");
  const selectedType = watch("type");
  const selectedFactory = watch("factory");
  const selectedProduction = watch("production");
  // ติดตามค่า userName
  const userNameValue = watch("user_name");
  const useUsername = Boolean(userNameValue);
  // ติดตามค่า password
  const userPasswordValue = watch("password");
  const usePassword = Boolean(userPasswordValue);
  // ติดตามค่า domain
  const userDomainValue = watch("domain_name");
  const useDomain = Boolean(userDomainValue);

  // Fetch factory data
  useEffect(() => {
    const fetchLoadline = async () => {
      const res: ILoadLine[] = await API.Loadline();
      const group = Object.entries(_.groupBy(res, "factory")).map((m) => ({
        factory: m[0],
        groups: m[1].map((item) => ({
          production: item.production,
          line: item.line,
        })),
      }));
      setFactoryData(group);
    };

    fetchLoadline();
  }, []);

  const prods = useMemo(() => {
    if (factoryData.length > 0 && selectedFactory !== "none") {
      const prod = factoryData.find((f) => f.factory === selectedFactory);
      return prod;
    }
    return;
  }, [selectedFactory, factoryData]);

  const lines = useMemo(() => {
    if (prods && selectedProduction !== "none") {
      const line = prods.groups.find(
        (f) => f.production === selectedProduction
      );
      return line;
    }
    return;
  }, [selectedProduction, prods]);

  // Fetch stations on component mount
  useEffect(() => {
    const fetchStations = async () => {
      const data = await ConfigAPI.LoadStation();
      setStations(data);
    };
    fetchStations();
  }, []);

  // Update types when the station changes or on initial load
  useEffect(() => {
    const fetchTypes = async () => {
      if (selectedStation) {
        const data = await ConfigAPI.LoadType(selectedStation);
        setTypes(data);
        if (!data.includes(selectedType)) {
          setValue("type", "");
        }
      }
    };
  
    fetchTypes();
  }, [selectedStation, selectedType, setValue]);
  
  useEffect(() => {
    const fetchExtensions = async () => {
      if (selectedStation && selectedType) {
        const data = await ConfigAPI.LoadExtension(selectedStation, selectedType);
        setExtensions(data);
      }
    };
  
    fetchExtensions();
  }, [selectedStation, selectedType]);

  const onSubmit: SubmitHandler<ILoadConfig> = async (data) => {
    const obj = { ...data, emp: user.user };
    const res = await ConfigAPI.UpdatePath(obj);
    if (res) {
      setIsEdit(false);
      refreshPath();
      reset(data);
    } else {
      setError("root", {
        type: "manual",
        message: "When something wrong please try again",
      });
    }
  };

  return (
    <>
      {!isEdit ? (
        <div className={` relative ${i % 2 == 0 && ""} `}>
          <div className="card card-side bg-base-100 ">
            <figure className="flex flex-col gap-y-2 ">
              <Tooltip title="Edit" placement="top" arrow>
                <button
                  onClick={() => setIsEdit(true)}
                  className="btn font-semibold text-base text-[#2563EB] rounded-xl bg-[#f7d852] border-none hover:bg-[#ffe989]"
                >
                  <EditIcon size={24} />
                </button>
              </Tooltip>
              <Tooltip title="Delete" arrow>
                <button
                  onClick={() => (
                    setPathDataSelect(data), setIsOpenDelForm(true)
                  )}
                  className=" btn font-semibold text-base text-white rounded-xl bg-red-600 border-none hover:bg-red-500"
                >
                  <Trash2Icon />
                </button>
              </Tooltip>
            </figure>
            <div className="card-body">
              <div className="p-4 bg-blue-300/20 rounded-xl">
                {/* กำหนดให้เนื้อหาอยู่ใน grid ที่มี 3 คอลัมน์ */}
                <div className="grid grid-cols-3 gap-x-10  gap-y-4">
                  {/* Row 1 */}
                  <div className="flex gap-2 items-center">
                    <FactoryIcon
                      size={20}
                      className="text-amber-500 p-0.5 rounded bg-amber-100"
                    />
                    <span className="text-[#2563EB] ">
                      Factory : {data.factory}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <Boxes
                      size={20}
                      className="text-amber-500 p-0.5 rounded bg-amber-100"
                    />
                    <span className="text-[#2563EB] ">
                      Production : {data.production}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <RectangleEllipsis
                      size={20}
                      className="text-amber-500 p-0.5 rounded bg-amber-100"
                    />
                    <span className="text-[#2563EB] ">Line : {data.line}</span>
                  </div>

                  {/* Row 2 */}
                  <div className="flex gap-2 items-center">
                    <BellElectric
                      size={20}
                      className="text-blue-500 p-0.5 rounded bg-blue-200"
                    />
                    <span className="text-[#2563EB] ">
                      Station : {data.station}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <FileAxis3d
                      size={20}
                      className="text-blue-500 p-0.5 rounded bg-blue-200"
                    />
                    <span className="text-[#2563EB]">Type : {data.type}</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <FileArchiveIcon
                      size={20}
                      className="text-blue-500 p-0.5 rounded bg-blue-200"
                    />
                    <span className="text-[#2563EB]">
                      Extension_file : {data.extension_file}
                    </span>
                  </div>

                  {/* Row 3 */}
                  <div className="flex gap-2 items-center">
                    <UserRoundCog
                      size={20}
                      className="text-green-500 p-0.5 rounded bg-green-200"
                    />
                    <span className="text-[#2563EB]">
                      Username_Authen : {data.use_username ? "True" : "False"}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <KeySquare
                      size={20}
                      className="text-green-500 p-0.5 rounded bg-green-200"
                    />
                    <span className="text-[#2563EB]">
                      Password_Authen : {data.use_password ? "True" : "False"}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <GlobeLock
                      size={20}
                      className="text-green-500 p-0.5 rounded bg-green-200"
                    />
                    <span className="text-[#2563EB]">
                      Domain_Authen : {data.domain_name ? "True" : "False"}
                    </span>
                  </div>

                  {/* Row 4 */}
                  <div className="flex gap-2 items-center">
                    <UserRoundCog
                      size={20}
                      className="text-green-500 p-0.5 rounded bg-green-200"
                    />
                    <span className="text-[#2563EB]">
                      User_name : {data.user_name}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <KeySquare
                      size={20}
                      className="text-green-500 p-0.5 rounded bg-green-200"
                    />
                    <span className="text-[#2563EB]">
                      Password : {data.password}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <GlobeLock
                      size={20}
                      className="text-green-500 p-0.5 rounded bg-green-200"
                    />
                    <span className="text-[#2563EB]">
                      Domain_name : {data.domain_name}
                    </span>
                  </div>

                  {/* Row 5 */}
                  <div className="flex gap-2 items-center">
                    <CircleAlertIcon
                      size={20}
                      className="text-pink-500 p-0.5 rounded bg-pink-200"
                    />
                    <span className="text-[#2563EB]">
                      Status_use :{" "}
                      <button
                        className={`btn btn-xs text-white  ${
                          data.status_use === "ON"
                            ? "bg-green-500 hover:bg-green-700"
                            : "bg-red-500 hover:bg-red-700"
                        }`}
                      >
                        {data.status_use === "ON" ? "ON" : "OFF"}
                      </button>
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <MapPinned
                      size={20}
                      className="text-pink-500 p-0.5 rounded bg-pink-200"
                    />
                    <span className="text-[#2563EB]">Ip : {data.ip}</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <LocateFixed
                      size={20}
                      className="text-pink-500 p-0.5 rounded bg-pink-200"
                    />
                    <span className="text-[#2563EB]">
                      Location : {data.location}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={` relative ${i % 2 == 0 && ""} `}>
            <div className="card card-side bg-base-100 ">
              <figure className="flex flex-col gap-y-2 ">
                <button
                  onClick={() => setIsEdit(true)}
                  className="btn font-semibold text-base text-[#2563EB] rounded-xl bg-[#f7d852] border-none hover:bg-[#ffe989]"
                >
                  <EditIcon size={24} />
                </button>
                <button
                  onClick={() => (
                    setPathDataSelect(data), setIsOpenDelForm(true)
                  )}
                  className=" btn font-semibold text-base text-white rounded-xl bg-red-600 border-none hover:bg-red-500"
                >
                  <Trash2Icon />
                </button>
              </figure>
              <div className="card-body">
                <div className="p-4 bg-blue-300/20 rounded-xl">
                  {/* กำหนดให้เนื้อหาอยู่ใน grid ที่มี 3 คอลัมน์ */}
                  <div className="grid grid-cols-3 gap-x-10  gap-y-4">
                    {/* Row 1 */}
                    <div className="flex gap-2 items-center">
                      <FactoryIcon
                        size={20}
                        className="text-amber-500 p-0.5 rounded bg-amber-100"
                      />
                      <span className="text-[#2563EB] ">Factory :{errors.factory && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}</span>
                      <select
                        {...register("factory", { required: true })}
                        className="ml-2 border rounded p-1"
                      >
                        {/* <option value="">Select Factory</option> */}
                        <option value="All">All</option>
                        {factoryData.map((m) => (
                          <option key={m.factory} value={m.factory}>
                            {m.factory}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2 items-center">
                      <Boxes
                        size={20}
                        className="text-amber-500 p-0.5 rounded bg-amber-100"
                      />
                      <span className="text-[#2563EB] ">Production :{errors.production && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}</span>
                      <select
                        {...register("production", { required: true })}
                        className="ml-2 border rounded p-1"
                      >
                        <option value="All">All</option>
                        {/* <option value="">Select Production</option> */}
                        {prods &&
                          prods.groups.map((m) => (
                            <option key={m.production} value={m.production}>
                              {m.production}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="flex gap-2 items-center">
                      <RectangleEllipsis
                        size={20}
                        className="text-amber-500 p-0.5 rounded bg-amber-100"
                      />
                      <span className="text-[#2563EB] ">
                        Line :
                        {errors.line && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}
                      </span>
                      <select
                        {...register("line", { required: true })}
                        name="line"
                        className="ml-2 border rounded p-1"
                      >
                        {/* <option value="">Select Line</option> */}
                        <option value="All">All</option>
                        {lines &&
                          lines.line.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                      </select>
                    </div>
                    {/* Row 2 */}
                    <div className="flex gap-2 items-center">
                      <BellElectric
                        size={20}
                        className="text-blue-500 p-0.5 rounded bg-blue-200"
                      />
                      <label htmlFor="station" className="text-[#2563EB] ">
                        Station :{errors.station && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}
                      </label>
                      <select
                        {...register("station", { required: true })}
                        className="ml-2 border rounded p-1"
                        disabled={!isEdit}
                      >
                        <option value="" >
                          Select Station
                        </option>
                        {stations.map((station) => (
                          <option key={station} value={station}>
                            {station}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2 items-center">
                      <FileAxis3d
                        size={20}
                        className="text-blue-500 p-0.5 rounded bg-blue-200"
                      />
                      <label htmlFor="type" className="text-[#2563EB]">
                        Type :
                        {errors.type && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}
                      </label>
                      <select
                        {...register("type", { required: true })}
                        className="ml-2 border rounded p-1"
                        disabled={!isEdit}
                      >
                        <option value="" >
                          Select Type
                        </option>
                        {types.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2 items-center">
                      <FileArchiveIcon
                        size={20}
                        className="text-blue-500 p-0.5 rounded bg-blue-200"
                      />
                      <label htmlFor="extensionfile" className="text-[#2563EB]">
                        Extension_file :
                        {errors.extension_file && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}
                      </label>
                      <select
                        {...register("extension_file", { required: true })}
                        className="ml-2 border rounded p-1"
                        disabled={!isEdit}
                      >
                        <option value="" >
                          Select Extension_file
                        </option>
                        {extensions.map((extension) => (
                          <option key={extension} value={extension}>
                            {extension}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* row 3 */}
                    <div className="flex gap-2 items-center">
                      <UserRoundCog
                        size={20}
                        className="text-green-500 p-0.5 rounded bg-green-200"
                      />
                      <span className="text-[#2563EB]">
                        Username_Authen : {useUsername ? "True" : "False"}
                      </span>
                    </div>

                    <div className="flex gap-2 items-center">
                      <KeySquare
                        size={20}
                        className="text-green-500 p-0.5 rounded bg-green-200"
                      />
                      <span className="text-[#2563EB]">
                        Password_Authen : {usePassword ? "True" : "False"}
                      </span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <GlobeLock
                        size={20}
                        className="text-green-500 p-0.5 rounded bg-green-200"
                      />
                      <span className="text-[#2563EB]">
                        Domain_Authen : {useDomain ? "True" : "False"}
                      </span>
                    </div>

                    {/* row 4 */}
                    <div className="flex gap-2 items-center">
                      <UserRoundCog
                        size={20}
                        className="text-green-500 p-0.5 rounded bg-green-200"
                      />
                      <span className="text-[#2563EB]">User_name :</span>
                      <input
                        {...register("user_name")}
                        onInput={(e) =>
                          e.currentTarget.value != ""
                            ? ((e.currentTarget.value),
                              setValue("use_username", true, {
                                shouldDirty: true,
                              }))
                            : ((e.currentTarget.value),
                              setValue("use_username", false, {
                                shouldDirty: true,
                              }))
                        }
                        type="text"
                        className="text-[#3771ee] border rounded p-1"
                      />
                    </div>

                    <div className="flex gap-2 items-center">
                      <KeySquare
                        size={20}
                        className="text-green-500 p-0.5 rounded bg-green-200"
                      />
                      <span className="text-[#2563EB]">Password :</span>
                      <input
                        {...register("password")}
                        onInput={(e) =>
                          e.currentTarget.value != ""
                            ? ((e.currentTarget.value),
                              setValue("use_password", true, {
                                shouldDirty: true,
                              }))
                            : ((e.currentTarget.value),
                              setValue("use_password", false, {
                                shouldDirty: true,
                              }))
                        }
                        type="text"
                        className="text-[#2563EB] border rounded p-1"
                      />
                    </div>

                    <div className="flex gap-2 items-center">
                      <GlobeLock
                        size={20}
                        className="text-green-500 p-0.5 rounded bg-green-200"
                      />
                      <span className="text-[#2563EB]">Domain_name :</span>
                      <input
                        {...register("domain_name")}
                        onInput={(e) =>
                          e.currentTarget.value != ""
                            ? ((e.currentTarget.value),
                              setValue("use_domain", true, {
                                shouldDirty: true,
                              }))
                            : ((e.currentTarget.value),
                              setValue("use_domain", false, {
                                shouldDirty: true,
                              }))
                        }
                        type="text"
                        className="text-[#2563EB] border rounded p-1"
                      />
                    </div>

                    {/* Row 5 */}
                    <div className="flex gap-2 items-center">
                      <CircleAlertIcon
                        size={20}
                        className="text-pink-500 p-0.5 rounded bg-pink-200"
                      />
                      <span className="text-[#2563EB]">Status_use :</span>
                      <div>
                        <label className="label1">
                          <Controller
                            control={control}
                            name="status_use"
                            render={({ field: { onChange, value } }) => (
                              <input
                                type="checkbox"
                                checked={value === "ON"}
                                onChange={(e) =>
                                  onChange(e.target.checked ? "ON" : "OFF")
                                }
                              />
                            )}
                          />
                          <div>
                            <span className="on">On</span>
                            <span className="off">Off</span>
                          </div>
                          <i></i>
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-2 items-center">
                      <MapPinned
                        size={20}
                        className="text-pink-500 p-0.5 rounded bg-pink-200"
                      />
                      <span className="text-[#2563EB]">
                        Ip :
                        {errors.ip && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}
                      </span>
                      <input
                        type="text"
                        className="ml-2 border rounded p-1"
                        {...register("ip", { required: true })}
                      />
                    </div>
                    <div className="flex gap-2 items-center">
                      <LocateFixed
                        size={20}
                        className="text-pink-500 p-0.5 rounded bg-pink-200"
                      />
                      <span className="text-[#2563EB]">
                        Location :
                        {errors.location && (
                          <span className="text-red-500 ps-1">Required</span>
                        )}
                      </span>
                      <textarea
                        className="ml-2 border rounded"
                        rows={2}
                        cols={30}
                        {...register("location", { required: true })}
                      />
                    </div>
                  </div>
                </div>
                <div
                  className={`flex gap-x-1 items-center justify-between  p-1 px-2 group  ${
                    errors.root
                      ? "isError bg-red-500"
                      : isDirty
                      ? "isDirty bg-yellow-100"
                      : "bg-none"
                  }`}
                >
                  <div className="flex gap-2">
                    <button
                      type="reset"
                      className="btn text-white bg-black hover:bg-gray-500"
                      onClick={() => (reset(), setIsEdit(false))}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!isDirty}
                      className="btn text-white group-[.isDirty]:bg-green-500 group-[.isDirty]:hover:bg-green-300 border border-zinc-400  p-4 group-[.isDirty]:text-white group-[.isDirty]:border-green-400"
                    >
                      Update
                    </button>
                  </div>
                  <div>
                    <p
                      className={`text-amber-700 hidden group-[.isDirty]:block `}
                    >
                      Document modified.
                    </p>
                    <p className={`text-white hidden group-[.isError]:block`}>
                      {errors.root?.message}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </>
  );
};

export default ConfigPath;
