"use client";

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
import { useRouter } from "next/router";
import images from "../assets/images/Sugar.png";
import chef from "../assets/images/cheflogo.png";
import Image from "next/image";
import { login } from "./api/api";

interface LoginFormData {
  email: string;
  password: string;
  latitude: string;
  longitude: string;
  rememberMe: boolean;
}

const Login: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
    latitude: "",
    longitude: "",
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [locationLoading, setLocationLoading] = useState<boolean>(true);
  const [locationError, setLocationError] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [apiError, setApiError] = useState<string>("");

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

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    if (!formData.email) {
      newErrors.email = "Username is requigreen";
    }

    if (!formData.password) {
      newErrors.password = "Password is requigreen";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");

    if (!validateForm()) return;

    if (locationLoading) {
      setApiError("Please wait while we detect your location...");
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      setApiError("Unable to detect location. Please try again.");
      getCurrentLocation();
      return;
    }

    setIsLoading(true);

  //   try {
  //     const payload = {
  //       UserName: formData.email,
  //       // Password: formData.password,
  //       Latitude: formData.latitude,
  //       Longitude: formData.longitude,
  //     };
  //     console.log("Login payload:", payload);

  //     const response = await login(payload);
  //     console.log("Login response:", response);

  //     if (!response.error) {
  //       localStorage.setItem("authToken", response.user.token);
  //       localStorage.setItem("userData", JSON.stringify(response.user));
  //       router.push("/RequestServices");
  //     } else {
  //       setApiError(response.message || "Login failed.");
  //     }
  //   } catch (error: any) {
  //     console.error("Login failed:", error);
  //     setApiError(error.errorMsg || "Login failed. Please try again.");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  sessionStorage.setItem("userData", JSON.stringify({ role: "HO" }));
  router.push("/RequestServices");
  }

  const handleInputChange = (
    field: keyof Pick<LoginFormData, "email" | "password" | "rememberMe">,
    value: string | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === "email" || field === "password") {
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
                Sign In
              </h1>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-red-600" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your username"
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

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-red-600" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className={`w-full pl-12 pr-12 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all duration-200 ${
                      errors.password
                        ? "border-red-300 focus:border-red-500 focus:ring-green-500/10"
                        : "border-slate-200"
                    }`}
                    value={formData.password}
                    onChange={(e) =>
                      handleInputChange("password", e.target.value)
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center hover:bg-slate-100 rounded-r-xl transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-red-600  hover:text-slate-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-red-600 hover:text-slate-600" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-green-600 flex items-center gap-2">
                    <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) =>
                      handleInputChange("rememberMe", e.target.checked)
                    }
                    className="w-4 h-4 text-green-600 bg-slate-50 border-slate-300 rounded focus:ring-2 focus:ring-green-500/20 transition-all"
                  />
                  <span className="ml-2 text-sm text-slate-700 group-hover:text-slate-900">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  className="text-sm  text-blue-600 hover:text-blue-500 transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading || locationLoading}
                className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white py-3.5 px-6 rounded-xl font-semibold shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    <span>Signing in...</span>
                  </>
                ) : locationLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    <span>Initializing...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <LockKeyholeIcon className="w-5 h-5" />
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

export default Login;
