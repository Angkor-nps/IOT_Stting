import {
  Transition,
  Dialog,
  TransitionChild,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { TriangleAlert, XIcon } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { Fragment } from "react/jsx-runtime";
import { IGroupFactory } from "../page/CTMounter";
import { useMemo } from "react";
import { ILoadTarget } from "../model/ILoadTarget";
import { useTargetContext } from "../context/TargetContext";
import authService from "../services/auth.service";
import { IUserAccount } from "../tools/encodeDecode";
import SPI_Img from "../assets/machine_img/SPI.png";
import AOI_Img from "../assets/machine_img/AOI.png";
import Mounter from "../assets/machine_img/Mounter.png";
import TargetAPI from "../services/TargetAPI";
const user: IUserAccount = authService.getCurrentUser();
const TargetEditor: React.FC<{
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  children: React.ReactNode;
  srceenWidth: string;
  screenHeight?: "h-full";
}> = ({ isOpen, setIsOpen, children, screenHeight, srceenWidth }) => {
  function closeModal() {
    setIsOpen(false);
    console.log("first");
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
          <div
            className={`flex min-h-full items-center justify-center h-full p-6 text-center `}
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
                className={`flex flex-col p-1 ${srceenWidth}   ${screenHeight} max-w-5xl pb-5 rounded-lg  transform overflow-hidden  bg-white  text-left align-middle shadow-xl transition-all`}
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

export const NewForm: React.FC<{
  factoryData: IGroupFactory[];
  setIsOpen: (value: boolean) => void;
}> = ({ factoryData = [], setIsOpen }) => {
  const { refreshTarget } = useTargetContext();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ILoadTarget>();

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

  const onSubmit: SubmitHandler<ILoadTarget> = async (data) => {
    const res = await TargetAPI.InsertSetting({ ...data, emp: user.user });
    if (res) {
      reset();
      setIsOpen(false);
      refreshTarget();
    }
  };
  return (
    <div className="flex-1 px-14  overflow-auto">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="h-full flex flex-col gap-x-1 gap-y-2 overflow-auto"
      >
        <div className=" flex gap-x-1">
          <div id="factory" className="text-sm lg:text-base lg:w-1/3">
            <label htmlFor="factory" className="text-blue-600 font-semibold">
              Factory
              {errors.factory && (
                <span className="text-red-500 ps-1 ">: Required</span>
              )}
            </label>
            <select
              {...register("factory", { required: true })}
              name="factory"
              className={`w-full p-1 rounded border ${
                errors.factory && "border-red-500 "
              } bg-white outline-0`}
            >
              <option value="">Select</option>
              {factoryData.map((m, i) => (
                <option key={m.factory + "_" + i} value={m.factory}>
                  {m.factory}
                </option>
              ))}
            </select>
          </div>
          <div id="production" className="text-sm lg:text-base lg:w-1/3">
            <label htmlFor="production" className="text-blue-600 font-semibold">
              Production
              {errors.production && (
                <span className="text-red-500 ps-1 ">: Required</span>
              )}
            </label>
            <select
              {...register("production", { required: true })}
              name="production"
              className={`w-full p-1 rounded border ${
                errors.production && "border-red-500 "
              } bg-white outline-0`}
            >
              <option value="">Select</option>
              {prods &&
                prods.groups.map((m, i) => (
                  <option key={m.production + "_" + i} value={m.production}>
                    {m.production}
                  </option>
                ))}
            </select>
          </div>
          <div id="line" className="text-sm lg:text-base lg:w-1/3">
            <label htmlFor="line" className="text-blue-600 font-semibold">
              Line
              {errors.line && (
                <span className="text-red-500 ps-1 ">: Required</span>
              )}
            </label>
            <select
              {...register("line", { required: true })}
              name="line"
              className={`w-full p-1 rounded border ${
                errors.line && "border-red-500 "
              } bg-white outline-0`}
            >
              <option value="">Select</option>
              {lines &&
                lines.line.map((m, i) => (
                  <option key={m + "_" + i} value={m}>
                    {m}
                  </option>
                ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-2 gap-x-2 mb-1.5">
          <div
            id="SPI"
            className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group spi-group border border-blue-100 shadow-inner shadow-blue-200 overflow-auto"
          >
            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner shadow-blue-200  group-hover:bg-blue-100 mb-1 px-2 py-1">
              <span className="shadow-lg rounded">
                <img
                  className="rounded brightness-125 h-12"
                  src={SPI_Img}
                  alt="SPI"
                />
              </span>
              <span className="font-semibold ">SPI</span>
            </p>
            <div className="mx-5 py-2  text-zinc-600">
              <input
                type="number"
                min={-100}
                step=".5"
                className={`px-1 rounded border border-blue-200 ${
                  errors.spi_target && "border-red-500 "
                }`}
                {...register("spi_target", { required: true })}
              />
            </div>
          </div>
          <div
            id="AOI"
            className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group/item hover:bg-blue-50 border border-blue-100 hover:border-blue-100 shadow-inner overflow-auto"
          >
            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner group-hover/item:text-blue-600 group-hover/item:bg-blue-100 mb-1 px-2 py-1">
              <span>
                {" "}
                <img
                  className="brightness-125 rounded h-12"
                  src={AOI_Img}
                  alt="SPI"
                />
              </span>
              <span className="font-semibold">AOI</span>
            </p>
            <div className="mx-5 py-2  text-zinc-600">
              <p className="grid grid-cols-2 mb-1">
                Pre
                <input
                  type="number"
                  min={-100}
                  step=".5"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.aoi_pre_target && "border-red-500 "
                  }`}
                  {...register("aoi_pre_target", { required: true })}
                />
              </p>
              <p className="grid grid-cols-2">
                Post
                <input
                  type="number"
                  min={-100}
                  step=".5"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.aoi_post_target && "border-red-500 "
                  }`}
                  {...register("aoi_post_target", { required: true })}
                />
              </p>
            </div>
          </div>
          <div
            id="MOUNTER"
            className="rounded-lg bg-blue-50 hover:bg-blue-50/60 group/item hover:bg-blue-50 border border-blue-100 hover:border-blue-100 shadow-inner overflow-auto"
          >
            <p className="flex gap-x-1 items-center bg-blue-100 text-blue-600 shadow-inner group-hover/item:text-blue-600 group-hover/item:bg-blue-100 mb-1 px-2 py-1">
              <span>
                {" "}
                <img
                  className="brightness-125 rounded h-12"
                  src={Mounter}
                  alt="SPI"
                />
              </span>
              <span className="font-semibold">Mounter</span>
            </p>
            <div className="mx-5 py-2 text-zinc-600">
              <p className="grid grid-cols-2 mb-1">
                Drop rate
                <input
                  type="number"
                  min={-100}
                  step="0.01"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.mount_drop_target && "border-red-500 "
                  }`}
                  {...register("mount_drop_target", { required: true })}
                />
              </p>
              <p className="grid grid-cols-2 mb-1">
                Pickup rate
                <input
                  type="number"
                  min={-100}
                  step="0.01"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.mount_pickup_target && "border-red-500 "
                  }`}
                  {...register("mount_pickup_target", { required: true })}
                />
              </p>
              <p className="grid grid-cols-2 mb-1">
                Balance rate
                <input
                  type="number"
                  min={-100}
                  step="0.01"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.mount_balance_target && "border-red-500 "
                  }`}
                  {...register("mount_balance_target", { required: true })}
                />
              </p>
              <p className="grid grid-cols-2 mb-1">
                Efficency rate
                <input
                  type="number"
                  min={-100}
                  step="0.01"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.mount_effic_target && "border-red-500 "
                  }`}
                  {...register("mount_effic_target", { required: true })}
                />
              </p>
              <p className="grid grid-cols-2 ">
                Yield rate
                <input
                  type="number"
                  min={-100}
                  step="0.01"
                  className={`px-1 rounded border border-blue-200 ${
                    errors.mount_yield_target && "border-red-500 "
                  }`}
                  {...register("mount_yield_target", { required: true })}
                />
              </p>
            </div>
          </div>
        </div>
        <div className="text-end">
          <button type="reset" className="bg-zinc-100 hover:bg-zinc-200  p-1.5">
            Reset
          </button>
          <button
            type="submit"
            className=" text-white bg-blue-500 hover:bg-blue-400  p-1.5 "
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export const DeleteForm: React.FC<{
  setIsOpen: (value: boolean) => void;
  data: ILoadTarget | undefined;
}> = ({ setIsOpen, data }) => {
  const { refreshTarget } = useTargetContext();
  const onSubmit = async () => {
    if (data?.id) {
      const res = await TargetAPI.DeleteSetting_Id({
        id: data.id,
        emp: user.user,
      });
      if (res) {
        setIsOpen(false);
        refreshTarget();
      }
    }
  };
  return (
    <>
      <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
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
              className="text-base font-semibold leading-6 text-gray-900"
            >
              Delete
            </DialogTitle>
            <div className="mt-2">
              <p className="text-sm text-gray-500">
                Are you sure you delete production : {data?.production} line :{" "}
                {data?.line} ?
              </p>
            </div>
          </div>
        </div>
      </div>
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
  );
};
export default TargetEditor;
