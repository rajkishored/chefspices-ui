import { loginPayload } from "@/src/types/loginTypes";
import { APIKEY } from "./apikey";
import axiosInstance from "./config";
import { errorHandler } from "./errorHandler";
import { ApprovalPayload } from "@/src/components/containers/approval-Pending/approvalEstimate";

export const login = async (loginData: loginPayload) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.login}`, loginData);
    const data = res.data;
    return {
      error: false,
      message: "Login successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "login");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const serviceCenter = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.serviceCenter}`);
    const data = res.data;
    return {
      error: false,
      message: "L successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "serviceCenter");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const PendingRequest = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.pendingPickup}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "PendingRequest");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const PostService = async (formData: FormData) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.postrequest}`, formData);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "postrequest");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getModelHikoki = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.spareHikoki}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getModelHikoki");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
export const getModelMetab = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.spareMetoab}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getModelMetab");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getCustomerMaster = async (modal: String) => {
  try {
    const res = await axiosInstance.get(`${APIKEY.customMasterMobile}${modal}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getModelMetab");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getEstimatePending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getEstimatePending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getEstimatePending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getPTToolPart = async (ModelNo: string) => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getPTToolPart}${ModelNo}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getPTToolPart");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getMetaboToolPart = async (ModelNo: string) => {
  try {
    const res = await axiosInstance.get(
      `${APIKEY.getMetaboToolPart}${ModelNo}`
    );
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getMetaboToolPart");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const postEstimates = async (payload: any) => {
  try {
    const res = await axiosInstance.post(APIKEY.postEstimates, payload);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "postEstimates");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getapprovalPending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.approvalPending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "approvalPending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getEstimateDetails = async (ServiceId: any) => {
  try {
    const res = await axiosInstance.get(
      `${APIKEY.estimateApproveDetails}${ServiceId}`
    );
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getMetaboToolPart");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const postapproval = async (approval: ApprovalPayload) => {
  try {
    const res = await axiosInstance.post(`${APIKEY.postApproval}`, approval);
    const data = res.data;
    return {
      error: false,
      message: "Approval submitted successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "login");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getPickupPending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getPickupPending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getPickupPending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getASCDeliveryPending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getASCDeliveryPending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getASCDeliveryPending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getASCPickupPending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getASCPickupPending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getASCPickupPending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getDeliveryPending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.getDeliveryPending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getDeliveryPending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const updateCourierStatus = async (payload: any) => {
  try {
    const res = await axiosInstance.post(
      `${APIKEY.updateCourierStatus}`,
      payload
    );
    const data = res.data;
    return {
      error: false,
      message: "Approval submitted successful",
      user: data,
    };
  } catch (err) {
    const error = errorHandler(err, "login");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const getFinalCardPending = async () => {
  try {
    const res = await axiosInstance.get(`${APIKEY.finalCardPending}`);
    const data = res.data;
    return {
      error: false,
      message: " successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "getDeliveryPending");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};

export const postFinalJobCard = async (payload: any) => {
  try {
    const res = await axiosInstance.post(APIKEY.finalJobCard, payload);
    const data = res.data;
    return {
      error: false,
      message: "postFinalJobCard successful",
      data: data,
    };
  } catch (err) {
    const error = errorHandler(err, "postEstimates");
    throw { error: true, data: "", message: "", errorMsg: error };
  }
};
