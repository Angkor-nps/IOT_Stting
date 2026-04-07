import React, { useState, Fragment, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { IUserAccount } from "../tools/encodeDecode";
import authService from "../services/auth.service";
import { useConfigContext } from "../context/ConfigContext";
import { ILoadConfig } from "../model/ILoadConfig";
import ConfigAPI from "../services/ConfigAPI";
import { TriangleAlert, XIcon } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { IGroupFactory } from "../page/CTMounter";
import _ from "lodash";
import "./ConfigEditor.css";
import Tooltip from "@mui/material/Tooltip";
const user: IUserAccount = authService.getCurrentUser();


const ConfigEditor: React.FC<{
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  children: React.ReactNode;
  // srceenWidth: string;
  screenHeight?: "h-full";
}> = ({ isOpen, setIsOpen, children, screenHeight }) => {
  function closeModal() {
    setIsOpen(false);
  }
  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={closeModal}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 " />
        </Transition.Child>
        <div className="fixed inset-0 overflow-y-auto min-h-screen bg-blue-200/25">
          <div
            className={`flex min-h-full items-center justify-center p-6 text-center `}
          >
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-50"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-50"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <DialogPanel
                className={`flex flex-col  bg-blue-200 p-1 w-full md:w-3/6 lg:w-2/5 ${screenHeight} max-w-5xl pb-5 rounded-lg  transform overflow-hidden  text-left align-middle shadow-xl transition-all`}
              >
                <DialogTitle
                  as="div"
                  className="flex items-center justify-end text-blue-500 text-lg leading-6 p-1 font-bold "
                >
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost "
                    onClick={closeModal}
                  >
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
  );
};

export const NewFormPath: React.FC<{
  factoryData: IGroupFactory[];
  setIsOpen: (value: boolean) => void;
}> = ({ factoryData = [], setIsOpen }) => {
  const { refreshPath } = useConfigContext();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ILoadConfig>({
    defaultValues: {
      user_name: "",
      use_username: false,
      password: "",
      use_password: false,
      domain_name: "",
      use_domain: false,
      status_use: "OFF",
    },
  });

  const [stations, setStations] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [extensions, setExtensions] = useState<string[]>([]);

  const selectedStation = watch("station");
  const selectedType = watch("type");
  const selectesFac = watch("factory");
  const selectesProd = watch("production");

  // station
  useEffect(() => {
    const fetchStations = async () => {
      const data = await ConfigAPI.LoadStation();
      setStations(data);
    };

    fetchStations();
  }, []);

  useEffect(() => {
    if (selectedStation) {
      const fetchTypes = async () => {
        const data = await ConfigAPI.LoadType(selectedStation);
        setTypes(data);
        setValue("type", ""); // Reset type when station changes
      };

      fetchTypes();
    } else {
      setTypes([]);
      setValue("type", "");
    }
  }, [selectedStation, setValue]);

  useEffect(() => {
    if (selectedStation && selectedType) {
      const fetchExtensions = async () => {
        const data = await ConfigAPI.LoadExtension(
          selectedStation,
          selectedType
        );
        setExtensions(data);
      };

      fetchExtensions();
    } else {
      setExtensions([]);
    }
  }, [selectedStation, selectedType]);

  const prods = useMemo(() => {
    setValue("production", "");
    if (factoryData.length > 0 && watch("factory") != "none") {
      const prod = factoryData.find((f) => f.factory == watch("factory"));
      return prod;
    } else {
      return;
    }
  }, [watch("factory"), factoryData]);
  
  const lines = useMemo(() => {
    setValue("line", "");
    if (prods && watch("production") != "none") {
      const line = prods.groups.find(
        (f) => f.production == watch("production")
      );
      return line;
    } else {
      return;
    }
  }, [watch("production"), prods]);

  const onSubmit: SubmitHandler<ILoadConfig> = async (data) => {
    try {
      const res = await ConfigAPI.InsertPath({
        ...data,
        emp: user.user,
        use_username: data.user_name ? true : false,
        use_password: data.password ? true : false,
        use_domain: data.domain_name ? true : false,
      });

      if (res) {
        reset();
        setIsOpen(false);
        refreshPath();
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <>
      <div className="p-4 ">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-4">
            <div className="flex">
              <Tooltip title="Status" placement="top" arrow>
                <label className="label1">
                  <input
                    type="checkbox"
                    {...register("status_use")}
                    checked={watch("status_use") === "ON"}
                    onChange={(e) =>
                      setValue("status_use", e.target.checked ? "ON" : "OFF")
                    }
                  />
                  <div>
                    <span className="on">On</span>
                    <span className="off">Off</span>
                  </div>
                  <i></i>
                </label>
              </Tooltip>
            </div>
            {/* Factory */}
            <div className="py-2">
              <div className="space-y-4">
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <label
                      htmlFor="factory"
                      className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                    >
                      Factory
                      {errors.factory && (
                        <span className="text-red-500 ps-1">: Required</span>
                      )}
                    </label>
                    <select
                      {...register("factory", { required: true })}
                      name="factory"
                      className={` border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 ${
                        errors.factory ? "border-red-500" : "border-gray-300"
                      } bg-white outline-0`}
                    >
                      <option value="">Select Factory</option>
                      <option value="All" >
                          All
                        </option>
                      {factoryData.map((m, i) => (
                        <option key={m.factory + "_" + i} value={m.factory}>
                          {m.factory}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Production */}
                  <div className="flex-1">
                    <label
                      htmlFor="production"
                      className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                    >
                      Production
                      {errors.production && (
                        <span className="text-red-500 ps-1">: Required</span>
                      )}
                    </label>
                    <select
                      {...register("production", { required: true })}
                      name="production"
                      disabled={!selectesFac}
                      className={`border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 ${
                        errors.production ? "border-red-500" : "border-gray-300"
                      } bg-white outline-0`}
                    >
                      <option value="">Select Production</option>
                      <option value="All" >
                          All
                        </option>
                      {prods?.groups.map((m, i) => (
                        <option
                          key={m.production + "_" + i}
                          value={m.production}
                        >
                          {m.production}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Line */}
                  <div className="flex-1">
                    <div className="line">
                      <label
                        htmlFor="line"
                        className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                      >
                        Line
                        {errors.line && (
                          <span className="text-red-500 ps-1">: Required</span>
                        )}
                      </label>
                      <select
                        {...register("line", { required: true })}
                        name="line"
                        disabled={!selectesProd}
                        className={`border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 ${
                          errors.line ? "border-red-500" : "border-gray-300"
                        } bg-white outline-0`}
                      >
                        <option value="">Select Line</option>
                        <option value="All" >
                          All
                        </option>
                        {lines?.line.map((m, i) => (
                          <option key={m + "_" + i} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Station */}
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <label
                      htmlFor="station"
                      className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                    >
                      Station
                      {errors.station && (
                        <span className="text-red-500 ps-1">: Required</span>
                      )}
                    </label>
                    <select
                      {...register("station", { required: true })}
                      name="station"
                      className={`border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 ${
                        errors.station ? "border-red-500" : "border-gray-300"
                      } bg-white outline-0`}
                    >
                      <option value="">Select Station</option>
                      {stations.map((station) => (
                        <option key={station} value={station}>
                          {station}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Type */}
                  <div className="flex-1">
                    <label
                      htmlFor="type"
                      className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                    >
                      Type
                      {errors.type && (
                        <span className="text-red-500 ps-1">: Required</span>
                      )}
                    </label>
                    <select
                      {...register("type", { required: true })}
                      disabled={!selectedStation}
                      name="type"
                      className={`border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 ${
                        errors.type ? "border-red-500" : "border-gray-300"
                      } bg-white outline-0`}
                    >
                      <option value="">Select Type</option>
                      {types.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Extension File */}
                  <div className="flex-1">
                    <label
                      htmlFor="extensionfile"
                      className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                    >
                      Extension
                      {errors.extension_file && (
                        <span className="text-red-500 ps-1">: Required</span>
                      )}
                    </label>
                    <select
                      {...register("extension_file", { required: true })}
                      disabled={!selectedType}
                      name="extension_file"
                      className={`border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 ${
                        errors.extension_file
                          ? "border-red-500"
                          : "border-gray-300"
                      } bg-white outline-0`}
                    >
                      <option value="">Select Extension</option>
                      {extensions.map((extension) => (
                        <option key={extension} value={extension}>
                          {extension}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* IP */}
              <div className="flex space-x-4 py-4">
                <div className="flex-1">
                  <label
                    htmlFor="ip"
                    className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                  >
                    IP
                    {errors.ip && (
                      <span className="text-red-500 ps-1">: Required</span>
                    )}
                  </label>
                  <input
                    type="text"
                    {...register("ip", { required: "Location is required" })}
                    className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  />
                </div>

                {/* Location */}
                <div className="flex-1">
                  <label
                    htmlFor="location"
                    className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                  >
                    Location
                    {errors.location && (
                      <span className="text-red-500 ps-1">: Required</span>
                    )}
                  </label>
                  <textarea
                    id="location"
                    {...register("location", {
                      required: "Location is required",
                    })}
                    className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Domain Name */}
              <div className="flex space-x-4">
                <div className="flex-1">
                  <label
                    htmlFor="domainname"
                    className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                  >
                    domain_name
                  </label>
                  <input
                    type="text"
                    {...register("domain_name")}
                    className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  />
                </div>
                <div className="flex-1"></div>
              </div>

              {/* Username */}
              <div className="flex space-x-4 py-4">
                <div className="flex-1">
                  <label
                    htmlFor="username"
                    className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                  >
                    user_name
                  </label>
                  <input
                    type="text"
                    {...register("user_name")}
                    className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  />
                </div>

                {/* Password */}
                <div className="flex-1">
                  <label
                    htmlFor="password"
                    className="block mb-2 text-base font-semibold text-blue-600 dark:text-white"
                  >
                    password
                  </label>
                  <div className="">
                    <input
                      type="text"
                      {...register("password")}
                      className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="col-span-full text-right mt-4">
                <input
                  type="submit"
                  value="Submit"
                  className="btn bg-blue-600 text-white border-none hover:bg-blue-800"
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

// delete
export const DeleteFormPath: React.FC<{
  setIsOpen: (value: boolean) => void;
  data: ILoadConfig | undefined;
}> = ({ setIsOpen, data }) => {
  const { refreshPath } = useConfigContext();
  const onSubmit = async () => {
    if (data?.id) {
      const res = await ConfigAPI.DeletePath({
        id: data.id,
        emp: user.user,
      });
      if (res) {
        setIsOpen(false);
        refreshPath();
      }
    }
  };
  return (
    <>
      <div className=" px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
        <div className="sm:flex sm:items-start">
          <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
            <TriangleAlert
              size={24}
              aria-hidden="true"
              className=" text-red-600"
            />
          </div>
          <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
            <DialogTitle
              as="h3"
              className="text-xl font-semibold leading-6 text-red-600"
            >
              Delete
            </DialogTitle>
            <div className="mt-2">
              <p className="text-base text-black">
                Are you sure you{" "}
                <span className="text-red-500">
                  delete Station : {data?.station} Type : {data?.type} ?
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className=" px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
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
  );
};

export default ConfigEditor;
