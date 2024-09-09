import {  CircleX, Settings } from "lucide-react"
import { useEffect } from "react"
import { useForm, SubmitHandler } from "react-hook-form"
import authService, { ILogin } from "../services/auth.service"


const LoginPage = () => {
    const {
        register,
        handleSubmit,
        setError,
        setFocus,
        formState: { errors },
    } = useForm<ILogin>({})

    useEffect(() => {
        setFocus('emp')
    }, [setFocus])

    const onSubmit: SubmitHandler<ILogin> = async (data) => {
        const res = await authService.login(data)
        // res ? navigate("/settings/target",{replace:true}) :setError("emp", { type: "manual", message: "The employee you entered is incorrect." })
        !res && setError("emp", { type: "manual", message: "The employee you entered is incorrect." })
    }
    return (
        <>
            <div className="h-screen flex flex-col bg-blue-50">
                <div className="flex-1 flex justify-center items-center lg:w-1/4 m-auto">
                    <div className="flex-1 w-1/4 bg-white rounded">
                        <p className=" flex justify-center items-center gap-x-1 font-bold text-xl text-blue-500 mb-2  mt-20">
                           <Settings size={36} className="text-orange-400"/> IOT Settings
                        </p>
                        <p className="text-lg text-center font-semibold mb-10">Sign in to your account</p>
                        <form onSubmit={handleSubmit(onSubmit)} className="px-20 mb-10">
                            <div className="mb-5">
                                <div className="flex justify-center">
                                    <div className="flex flex-col gap-y-1 w-full">
                                        <div className='select-none'>
                                            <label htmlFor="emp" className="block text-start mb-2 select-none">Employee</label>
                                            <input type="password" {...register("emp", { required: true })} name="emp" className={` block w-full text-start p-1 rounded border ${errors.emp ? " outline-red-500" : "outline-blue-500"} border-blue-200 text-blue-500`} />
                                        </div>
                                    </div>
                                </div>
                                {errors.emp?.message && <div className="m-auto"><p className="text-red-500 flex items-center gap-x-1 text-xs m-2"><CircleX size={16} />{errors.emp?.message}</p></div>}
                            </div>

                            <div className="text-center">
                                <button type="submit" className="bg-blue-500 p-1 text-white w-3/6 rounded select-none">
                                    Log in
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
                <div className="text-white">
                    dd
                </div>
            </div>
        </>
    )
}
export default LoginPage