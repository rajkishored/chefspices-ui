
"use client"
import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  User,
  Lock,
  MapPin,
  Shield,
  AlertCircle,
  LockKeyholeIcon,
} from "lucide-react";

import images from "../assets/images/Sugar.png";
import chef from "../assets/images/cheflogo.png";
import Image from "next/image";
import { login, SalesReg } from "./api/api";

import { useRouter } from "next/navigation";

interface LoginFormData {
  name: string;
  email: string;
   phone: string;
    password: string;
     roleId: number;
 
}

const Register: React.FC = () => {

  const [formData, setFormData] = useState<LoginFormData>({
  name: "",
  email: "",
  phone: "",
  password: "",
  roleId: 2  
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [locationLoading, setLocationLoading] = useState<boolean>(true);
  const [locationError, setLocationError] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string ,name?: string ,phone?: string }>(
    {}
  );
  const [apiError, setApiError] = useState<string>("");
    const router = useRouter();

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported in this browser.");
      setLocationLoading(false);
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toString(),
          longitude: pos.coords.longitude.toString(),
        }));
        setLocationLoading(false);
      },
      (err) => {
        console.error("Location error:", err);
        setLocationError("Location access denied. Please enable it.");
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

//   useEffect(() => {
//     getCurrentLocation();
//   }, []);

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string,name?: string ,phone?: string   } = {};

    if (!formData.name) {
      newErrors.email = "Username is requigreen";
    }

    if (!formData.email) {
      newErrors.password = "email is requigreen";
    }
    
    if (!formData.phone) {
      newErrors.email = "phone is requigreen";  
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");

    if (!validateForm()) return;

  

 
    setIsLoading(true);

    try {
     const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        roleId:formData.roleId
      };
      console.log("Login payload:", payload);

      const response = await SalesReg(payload);
      console.log("Login response:", response);

      
        router.push("/login");
      
    } catch (error: any) {
      console.error("register failed:", error);

    } finally {
      setIsLoading(false);
    }
    
  
  };

  

  const handleInputChange = (
    field: keyof Pick<LoginFormData, "name" | "email" | "phone"| "password">,
    value: string 
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === "email" || field === "password" || field === "name"|| field === "phone" ) {
      if (errors[field]) {
        setErrors((prev) => ({
          ...prev,
          [field]: undefined,
        }));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center p-4 relative overflow-hidden ">
      {/* Subtle background elements */}
        {/* <div className="absolute top-20 left-10 w-72 h-72 bg-green-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl"></div> */}

      
      <div className="absolute inset-0 bg-gradient-to-tl from-red-700 to-red-500 [clip-path:polygon(100%_0,100%_100%,0_100%)] z-0 opacity-90"></div>


      <div className="w-full  max-w-md relative z-10">
        {/* Logo and Title Section */}
        {/* <div className="flex flex-col items-center  relative">
          <img className="w-[20%]" src={"/drill.gif"} />
        </div> */}

        <div className="text-center mb-3">
          <div className="relative flex items-center justify-center px-4 border-b border-gray-100">
            <Image
              src={chef}
              alt="Sugar Logo"
              className="w-86 h-45 object-contain"
            />
          </div>

          {/* <p className="text-slate-600 mt-0">Welcome back!</p> */}
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/60 overflow-hidden">
          <div className="p-8">
            {/* Location Status */}

            {/* Login Form */}
            <div className="space-y-5">
              {/* Username Field */}
              <h1 className="font-semibold text-red-600 text-2xl text-center">
               Register <span className="text-sm text-white">Salesman</span>
              </h1>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-red-600" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your username"
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all duration-200 ${
                      errors.name
                        ?  "border-red-300 focus:border-red-500 focus:ring-green-500/10"
                        : "border-slate-200"
                    }`}
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                  />
                </div>
                {errors.name && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                 Phone number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-red-600" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your PhoneNumber"
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all duration-200 ${
                      errors.email
                        ?  "border-red-300 focus:border-red-500 focus:ring-green-500/10"
                        : "border-slate-200"
                    }`}
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.phone}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                 Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-red-600" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your email"
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all duration-200 ${
                      errors.email
                        ?  "border-red-300 focus:border-red-500 focus:ring-green-500/10"
                        : "border-slate-200"
                    }`}
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
               Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-red-600" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your password"
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all duration-200 ${
                      errors.email
                        ?  "border-red-300 focus:border-red-500 focus:ring-green-500/10"
                        : "border-slate-200"
                    }`}
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                  />
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.password}
                  </p>
                )}
              </div>
             

              {/* Password Field */}
            

              {/* Remember Me & Forgot Password */}
             

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading }
                className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white py-3.5 px-6 rounded-xl font-semibold shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                   
                  </>
                ) :(
                  <>
                    <span>Register</span>
                   
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-1 pb-5 bg-slate-50 border-t border-slate-200/60">
            {/* {!locationLoading && formData.latitude && formData.longitude && (
              <div className="mb-2 flex items-center justify-center gap-2 text-xs text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3 border border-emerald-200/50">
                <MapPin className="w-4 h-4" />
                <span>
                  Location verified: {parseFloat(formData.latitude).toFixed(4)},{" "}
                  {parseFloat(formData.longitude).toFixed(4)}
                </span>
              </div>
            )} */}

            {/* {locationLoading && (
              <div className="mb-6 flex items-center justify-center gap-3 text-sm text-slate-600 bg-slate-50 rounded-xl px-4 py-3">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-green-500"></div>
                <span>Detecting your location...</span>
              </div>
            )}

            {locationError && (
              <div className="mb-6 text-sm text-green-800 bg-green-50 rounded-xl px-4 py-3 border border-green-200/50 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{locationError}</span>
              </div>
            )} */}

            {/* API Error */}
            {/* {apiError && (
              <div className="mb-6 bg-green-50 border border-green-200/50 text-green-700 px-4 py-3 rounded-xl flex items-start gap-3">
                <Shield className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{apiError}</p>
              </div>
            )} */}
            <p className="text-center text-sm text-slate-600">
              Need help? Contact{" "}
              <a
                href="#"
                className="font-semibold text-green-600 hover:text-green-600"
              >
                support
              </a>
            </p>
          </div>
        </div>
      </div>
      {/* <img
        className="absolute right-[-46px] bottom-[-44px] blur-[0px]"
        src={"/gear.gif"}
      /> */}
    </div>
  );
};

export default Register;
