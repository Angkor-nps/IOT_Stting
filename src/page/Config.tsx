import { useCallback, useEffect, useMemo, useState } from "react";
import { ILoadLine } from "../model/ILoadLine";
import API from "../services/CTAPI";
import { IGroupFactory } from "./CTMounter";
import * as _ from "lodash";
import { SubmitHandler, useForm } from "react-hook-form";
import { IMFG } from "../model/IMFG";
import ConfigAPI from "../services/ConfigAPI";
import { ILoadConfig } from "../model/ILoadConfig";
import { PackageOpenIcon, Search } from "lucide-react";

const Config = () => {
  const [pathData, setPathData] = useState<ILoadConfig[]>([]);
  const [factoryData, setFactoryData] = useState<IGroupFactory[]>([]);
  const [pathDataGrouped, setPathDataGrouped] = useState<{ name: string; groups: ILoadConfig[]; }[]>([])
  const [groupDataBy, setGroupDataBy] = useState<"Factory" | "Production" | "Line" | "Program">("Line");

  const { register, handleSubmit, watch, setValue, setError } = useForm<IMFG>();

  const GroupedPathData = (data: ILoadConfig[], groupPathBy: string) => {
    const groups = Object.entries(_.groupBy(data, groupPathBy.toLowerCase())).map(m => ({
        name: m[0],
        groups: m[1]
    }))
    setPathDataGrouped(groups)
}

  const onSubmit: SubmitHandler<IMFG> = async (data) => {
    console.log(data);
    setError("production", {
      type: "manual",
      message: "Please select production",
    });
    fetchPath(data);
  };

  const fetchPath = async (data: IMFG) => {
    const res: ILoadConfig[] = await ConfigAPI.LoadPath(data);
    setPathData(res);
  };

  const refreshPath = useCallback(() => {
    fetchPath(watch());
  }, [watch()]);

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
    // console.log(groupBy(ss, 'factory'))
  };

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
    pathData.length > 0 ? GroupedPathData(pathData, groupDataBy) : setPathDataGrouped([])
}, [pathData, groupDataBy])

  useEffect(() => {
    fetchLoadline();
    fetchPath(watch());
  }, []);

  return (
    <>
      <div className="px-14 pb-4 flex-1 flex flex-col overflow-auto bg-blue-50">
        <div className="p-2 bg-blue-50">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex items-end gap-x-1 mb-2"
          >
            <div id="factory" className=" lg:w-[10%]">
              <label htmlFor="factory" className="text-blue-600 font-semibold">
                Factory
              </label>
              <select
                {...register("factory")}
                name="factory"
                className=" w-full p-1 rounded border bg-white outline-0 "
              >
                <option value="none">All</option>
                {factoryData.map((m, i) => (
                  <option key={m.factory + "_" + i} value={m.factory}>
                    {m.factory}
                  </option>
                ))}
              </select>
            </div>
            <div id="production" className=" lg:w-[10%]">
              <label
                htmlFor="production"
                className="text-blue-600 font-semibold"
              >
                Production
              </label>
              <select
                {...register("production")}
                name="production"
                className="w-full p-1 rounded border bg-white outline-0"
              >
                <option value="none">All</option>
                {prods &&
                  prods.groups.map((m, i) => (
                    <option key={m.production + "_" + i} value={m.production}>
                      {m.production}
                    </option>
                  ))}
              </select>
            </div>
            <div id="line" className=" lg:w-[10%]">
              <label htmlFor="line" className="text-blue-600 font-semibold">
                Line
              </label>
              <select
                {...register("line")}
                name="line"
                className="w-full p-1 rounded border bg-white outline-0"
              >
                <option value="none">All</option>
                {lines &&
                  lines.line.map((m, i) => (
                    <option key={m + "_" + i} value={m}>
                      {m}
                    </option>
                  ))}
              </select>
            </div>
            <button
              type="submit"
              className=" text-blue-500 bg-blue-50 rounded p-1.5"
            >
              <Search size={24} />
            </button>
          </form>
          <div className="flex-1 overflow-auto">

          {/* {
                            pathDataGrouped.length > 0 ? pathDataGrouped.map(m =>
                                <div key={m.name}>
                                    <p className="p-1 text-lg bg-blue-50 text-blue-600 bg-gradient-to-l  rounded-b font-semibold">{groupDataBy} {m.name}</p>
                                    {m.groups.map((item, i) =>
                                        <FormTarget key={item.Id + "_" + i} data={item} i={i} />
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
                        } */}
          </div>
        </div>
      </div>
    </>
  );
};
export default Config;
