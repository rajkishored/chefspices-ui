import { loginPayload } from "@/src/types/loginTypes";
import { APIKEY } from "./apikey";
import axiosInstance from "./config";
import { errorHandler } from "./errorHandler";
import { ApprovalPayload } from "@/src/components/containers/approval-Pending/approvalEstimate";

export const login = async (loginData: loginPayload) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.login}`, loginData);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "login");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

interface LoginFormData {
  name: string;
  email: string;
   phone: string;
    password: string;
     roleId: number;
 
}
export const SalesReg = async (registerData: LoginFormData) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.user}`, registerData);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "registerData");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
interface createSales {
  address: string;
  city: string;
  dob: string;
  aadhaarNo: string;
  panNo: string;
  userId: number

}

export const salesCreate = async (salesData: createSales) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.sales}`, salesData);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "registerData");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};



interface postDist{
name:String;
}
export const postDistrict = async (dist:postDist) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.postDist}`, dist);
    const data = res.data;
    return {
      error: false,
      message: "post dist successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "login");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
interface postDista{
name:String;
id:number;
}
export const updateDistrict = async (dist:postDista) => {
  try {
    const res = await axiosInstance.put(`${APIKEY.postDist}`, dist);
    const data = res.data;
    return {
      error: false,
      message: "update dist successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "login");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

interface postCity{
name:String;
district_id:number;
}
export const postCity = async (city:postCity) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.getcity}`, city);
    const data = res.data;
    return {
      error: false,
      message: "post city successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "post");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
interface updateCity{
name:String;
id:number;
}
export const updateCity = async (city:updateCity) => {
  try {
    const res = await axiosInstance.put(`${APIKEY.getcity}`, city);
    const data = res.data;
    return {
      error: false,
      message: "update city successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "post");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
interface postRoute{
name:String;
city_id:number | null;
}
export const postRoute = async (route:postRoute) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.postRoute}`, route);
    const data = res.data;
    return {
      error: false,
      message: "post route successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "post");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

interface updateRoute{
name:String;
id:number;
}
export const updateRoute = async (route:updateRoute) => {
  try {
    const res = await axiosInstance.put(`${APIKEY.postRoute}`, route);
    const data = res.data;
    return {
      error: false,
      message: "put route successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "post");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

interface postPlace  {
          name: string,
          order: number,
          description: string,
          route_id: number | null,
        };
export const postPlaces = async (place:postPlace) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.postPlace}`, place);
    const data = res.data;
    return {
      error: false,
      message: "post place successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "post");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
interface updatePlace  {
          name: string,
          order: number,
          description: string,
          id: number ,
        };
export const updatePlaces = async (place:updatePlace) => {
  try {
    const res = await axiosInstance.put(`${APIKEY.postPlace}`, place);
    const data = res.data;
    return {
      error: false,
      message: "post place successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "post");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};


export const getUsers = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.user}`);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "user");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
export const getAllRoutes = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getAllRoutes}`);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "user");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const assignRoutesApi = async (payload :any) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.setRoute}`,payload);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "user");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
export const removeRoutesApi = async (payload :any) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.removeRoute}`,payload);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "user");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getDistrict = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getDistrict}`);
    const data = res.data;
    return {
      error: false,
      message: "district fetched successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "district");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
export const getRoute = async (cityId : number) => {
  try {
    const res = await axiosInstance.get(`${APIKEY.routeByCityId}?id=${cityId}`);
    const data = res.data;
    return {
      error: false,
      message: "routes fetched successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "routes");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
export const getCities = async (disId : number) => {
  try {
    const res = await axiosInstance.get(`${APIKEY.cityByDisId}?id=${disId}`);
    const data = res.data;
    return {
      error: false,
      message: "district fetched successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "district");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
export const getPlaces = async (routeId : number) => {
  try {
    const res = await axiosInstance.get(`${APIKEY.placeByRouteId}?id=${routeId}`);
    const data = res.data;
    return {
      error: false,
      message: "place fetched successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "place");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
  
};
export const checkSales = async (id : number) => {
  try {
    const res = await axiosInstance.get(`${APIKEY.salesByUid}?User_id=${id}`);
    const data = res.data;
    return data
  } catch (err) {
    const error = errorHandler(err, "sales");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
}


