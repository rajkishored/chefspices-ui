"use client";

import {
  getCustomerMaster,
  getModelHikoki,
  getModelMetab,
  PostService,
  serviceCenter,
} from "@/src/pages/api/api";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  MenuItem,
  SelectChangeEvent,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { get } from "http";
import { SkipBack } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
// import { FaBackward } from "react-icons/fa";
import { TiArrowBackOutline } from "react-icons/ti";

interface FormState {
  mobileNumber: string;
  customerName: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  serviceType: string;
  group: string;
  modelName: string;
  serialNumber: string;
  invoiceNo: string;
  invoiceDate: string;
  ServiceCentreId: string;
  document: File | null;
}

// {

//     "mobileNo": "9845942017",
//     "customerName": "Sudhindra",
//     "address": "Bangalore",
//     "pincode": "560061",
//     "city": "Bangalore",
//     "state": "Karnataka",
//     "typeofService": "Warranty",
//     "groupName": "Cutters",
//     "modelName": "CC14STD",
//     "serialNumber": "035698",
//     "invoiceNo": "INV01",
//     "invoiceDate": "2025-04-01T00:00:00",
//     "serviceCentreId": "PVN01",
//     "status": "Created",
//     "createdby": "9845942017",
//     "createdOn": "2025-10-18T11:33:07"
// }

const initialForm: FormState = {
  mobileNumber: "",
  customerName: "",
  address: "",
  pincode: "",
  city: "",
  state: "",
  serviceType: "",
  group: "",
  modelName: "",
  serialNumber: "",
  invoiceNo: "",
  invoiceDate: "",
  ServiceCentreId: "",
  document: null,
};

interface FormErrors {
  mobileNumber?: string;
  customerName?: string;
  address?: string;
  pincode?: string;
  city?: string;
  state?: string;
  group?: string;
  modelName?: string;
  serialNumber?: string;
  serviceType?: string;
  invoiceNo?: string;
  invoiceDate?: string;
  serviceCentreId?: string;
  document?: string;
}

type ServiceCentre = {
  id: number;
  serviceCentreId: string;
  name: string;
};

type SpareModel = {
  id: number;
  mainGroup: string;
  category: string;
  model: string;
  imageName: string;
};

interface NewServiceRequestProps {
  setOpen: (open: boolean) => void;
}

const NewServiceRequest: React.FC<NewServiceRequestProps> = ({ setOpen }) => {
  const [form, setForm] = useState<FormState>(initialForm);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [centres, setCentres] = useState<ServiceCentre[]>([]);
  const [groupData, setGroupData] = useState<SpareModel[]>([]);
  // selectedCentre is derived from form.preferredCenter (serviceCentreId)
  const selectedCentre =
    centres.find((c) => c.serviceCentreId === form.ServiceCentreId) || null;

  // Simple mobile number validator (returns error message or null)
  const validateMobile = (value: string): string | null => {
    const trimmed = value?.trim() || "";
    if (!trimmed) return "Mobile number is required";
    // Allow digits, optional + country code; normalize by removing non-digits
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length != 11) return "Enter a valid mobile number";
    // Optionally enforce 10-digit local numbers: use this if desired
    // if (digits.length !== 10) return 'Enter a valid 10-digit mobile number';
    return null;
  };

  const validateCustomerName = (value: string): string | null => {
    if (!value.trim()) return "Customer name is required";
    if (value.trim().length < 2)
      return "Customer name must be at least 2 characters";
    return null;
  };

  const validateAddress = (value: string): string | null => {
    if (!value.trim()) return "Address is required";
    return null;
  };

  const validatePincode = (value: string): string | null => {
    if (!value.trim()) return "Pincode is required";
    if (!/^\d{5,10}$/.test(value.trim()))
      return "Pincode must be 5 to 10 digits";
    return null;
  };

  const validateCity = (value: string): string | null => {
    if (!value.trim()) return "City is required";
    return null;
  };

  const validateState = (value: string): string | null => {
    if (!value.trim()) return "State is required";
    return null;
  };

  const validateModelName = (value: string): string | null => {
    if (!value.trim()) return "Model Name is required";
    return null;
  };

  const validateSerialNumber = (value: string): string | null => {
    if (!value.trim()) return "Serial Number is required";
    return null;
  };

  const validateInvoiceNo = (value: string): string | null => {
    if (!value.trim()) return "Invoice Number is required";
    return null;
  };

  const validateInvoiceDate = (value: string): string | null => {
    if (!value.trim()) return "Invoice Date is required";
    // Optionally check for valid date format or not future date
    const date = new Date(value);
    if (isNaN(date.getTime())) return "Invoice Date is invalid";
    return null;
  };

  const validateTypeOfService = (value: string): string | null => {
    if (!value.trim()) return "Warranty type is required";
    return null;
  };
  const validateGroup = (value: string): string | null => {
    if (!value.trim()) return "Group type is required";
    return null;
  };

  // const validateDocument = (file: File | null): string | null => {
  //   if (!file) return "Invoice or warranty document is required";
  //   // Optionally check file size, type etc
  //   return null;
  // };

  const validateAll = (): FormErrors => {
    return {
      mobileNumber: validateMobile(form.mobileNumber) || undefined,
      customerName: validateCustomerName(form.customerName) || undefined,
      address: validateAddress(form.address) || undefined,
      pincode: validatePincode(form.pincode) || undefined,
      city: validateCity(form.city) || undefined,
      state: validateState(form.state) || undefined,
      serviceType: validateTypeOfService(form.serviceType) || undefined, // ✅ Add this
      group: validateGroup(form.group) || undefined,
      modelName: validateModelName(form.modelName) || undefined,
      serialNumber: validateSerialNumber(form.serialNumber) || undefined,
      invoiceNo:
        form.serviceType === "Warranty"
          ? validateInvoiceNo(form.invoiceNo) || undefined
          : undefined,
      invoiceDate:
        form.serviceType === "Warranty"
          ? validateInvoiceDate(form.invoiceDate) || undefined
          : undefined,
      // document: validateDocument(form.document) || undefined,
      serviceCentreId: form.ServiceCentreId
        ? undefined
        : "Service Centre is required",
    };
  };

  const handleChange = async (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === "mobileNumber") {
      try {
        let response = await getCustomerMaster(value);
        const customer = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        if (customer) {
          const groupName = customer.groupName || "";
          setForm((prev) => ({
            ...prev,
            mobileNumber: customer.mobileNo || value,
            customerName: customer.customerName || "",
            address: customer.address || "",
            pincode: customer.pincode || "",
            city: customer.city || "",
            state: customer.state || "",
            serviceType: customer.typeofService || "",
            group: customer.groupName || "",
            modelName: customer.modelName || "",
            serialNumber: customer.serialNumber || "",
            invoiceNo: customer.invoiceNo || "",
            invoiceDate: customer.invoiceDate
              ? customer.invoiceDate.split("T")[0] // trimming to YYYY-MM-DD
              : "",
            ServiceCentreId: customer.serviceCentreId || "",
          }));
          if (groupName === "Hikoki") {
            const response = await getModelHikoki();
            const data: SpareModel[] = response.data;
            setGroupData(data);
          } else if (groupName === "Metabo") {
            const response = await getModelMetab();
            const data: SpareModel[] = response.data;
            setGroupData(data);
          }
        }
        console.log("response", response);
      } catch (err) {
        console.log("Error in handle change", err);
      }
    }

    // Inline validation for mobile number while typing
  };
  const handleSelectChange = async (e: any) => {
    const { name, value } = e.target as { name: string; value: string };

    setForm((prev) => ({ ...prev, [name]: value }));

    let err: string | null = null;
    switch (name) {
      case "mobileNumber":
        err = validateMobile(value);
        break;
      case "customerName":
        err = validateCustomerName(value);
        break;
      case "address":
        err = validateAddress(value);
        break;
      case "pincode":
        err = validatePincode(value);
        break;
      case "city":
        err = validateCity(value);
        break;
      case "state":
        err = validateState(value);
        break;
      case "modelName":
        err = validateModelName(value);
        break;
      case "serialNumber":
        err = validateSerialNumber(value);
        break;
      case "invoiceNo":
        err = validateInvoiceNo(value);
        break;
      case "invoiceDate":
        err = validateInvoiceDate(value);
        break;
      case "typeofService":
        err = validateTypeOfService(value);
        break;
      case "group":
        try {
          let response;
          if (value === "Hikoki") {
            response = await getModelHikoki();
            console.log("response", response.data);

            const data: SpareModel[] = await response.data;
            setGroupData(data);
          } else if (value === "Metabo") {
            response = await getModelMetab();
            console.log("response", response.data);
            const data: SpareModel[] = await response.data;
            setGroupData(data);
          }
        } catch (error) {
          console.error("Error fetching group data:", error);
        }
        err = validateGroup(value);
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: err || undefined }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, document: file }));

      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Run validation for mobile (example). Add other field validations similarly.
    const newErrors = validateAll();

    // alert("hhh");

    // Remove undefined keys to check if any error present
    const hasErrors = Object.values(newErrors).some((err) => err !== undefined);

    if (hasErrors) {
      setErrors(newErrors);
      return; // Don't submit if errors
    }

    console.log("Form submitted:", form);
    setOpenSnackbar(true);

    try {
      const formData = new FormData();

      // Append all form fields
      formData.append("MobileNo", form.mobileNumber);
      formData.append("CustomerName", form.customerName);
      formData.append("Address", form.address);
      formData.append("Pincode", form.pincode);
      formData.append("City", form.city);
      formData.append("State", form.state);
      formData.append("TypeofService", form.serviceType);
      formData.append("GroupName", form.group);
      formData.append("ModelName", form.modelName);
      formData.append("SerialNumber", form.serialNumber);
      formData.append("InvoiceNo", form.invoiceNo);
      formData.append("InvoiceDate", form.invoiceDate);
      formData.append("ServiceCentreId", form.ServiceCentreId);

      if (form.document) {
        formData.append("document", form.document);
      }
      console.log("Login payload:", formData);

      const response = await PostService(formData);
      console.log("Login response:", response);
      setForm(initialForm);
      setFilePreview(null);
      setErrors({});
    } catch (error: any) {
      console.error(" failed:", error);
    }
  };

  const handleCancel = () => {
    setForm(initialForm);
    setFilePreview(null);
    setOpen(false);
  };

  const getServiceCenter = async () => {
    try {
      const response = await serviceCenter();
      const data: ServiceCentre[] = await response.user;
      setCentres(data);
      console.log("Service center response:", response);
    } catch (err) {
      console.error("Error fetching service centers:", err);
    }
  };

  useEffect(() => {
    getServiceCenter();
  }, []);

  return (
    <div className="relative">
      <div className="absolute top-5 left-2">
        <TiArrowBackOutline
          className="mt-3 text-4xl text-green-600 hover:text-green-800 cursor-pointer"
          onClick={() => setOpen(false)}
        />
      </div>
      <Box
        sx={{
          maxWidth: 1000,
          mx: "auto",
          p: 4,
          mt: 4,
          mb: 4,
          backgroundColor: "#f9f9f9",
          borderRadius: 2,
          boxShadow: 3,
        }}
      >
        <Typography
          variant="h5"
          fontWeight="bold"
          mb={4}
          className=" pl-3 border-l-5 border-l-red-500"
        >
          Create New Service Request
        </Typography>

        <form
          onSubmit={handleSubmit}
          className="border-1 border-green-600 rounded-lg p-6 shadow-md"
        >
          <Box display="flex" flexDirection="column" gap={3}>
            {/* Step 1: Customer Info */}
            <div className="flex flex-col gap-4 ">
              <div className="border-l-6 border-green-500 rounded-md pl-1">
                Customer Info
              </div>
              <div className="flex flex-col gap-4 border-green-200 border-1 rounded-md p-4 shadow-md">
                <div className="flex gap-4">
                  <TextField
                    label="Mobile Number"
                    name="mobileNumber"
                    type="tel"
                    inputProps={{ maxLength: 11, pattern: "\\d{11}" }}
                    value={form.mobileNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      if (value.length <= 11) {
                        setForm((prev) => ({ ...prev, mobileNumber: value }));
                      }
                    }}
                    onBlur={() => {
                      const err = validateMobile(form.mobileNumber);
                      setErrors((prev) => ({
                        ...prev,
                        mobileNumber: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.mobileNumber)}
                    helperText={errors.mobileNumber}
                  />
                  <TextField
                    label="Customer Name"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateCustomerName(form.customerName);
                      setErrors((prev) => ({
                        ...prev,
                        customerName: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.customerName)}
                    helperText={errors.customerName}
                  />
                </div>

                <div className="flex gap-4">
                  <TextField
                    label="Address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateAddress(form.address);
                      setErrors((prev) => ({
                        ...prev,
                        address: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.address)}
                    helperText={errors.address}
                  />

                  <TextField
                    label="Pincode"
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validatePincode(form.pincode);
                      setErrors((prev) => ({
                        ...prev,
                        pincode: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.pincode)}
                    helperText={errors.pincode}
                  />
                </div>

                <div className="flex gap-4">
                  <TextField
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateCity(form.city);
                      setErrors((prev) => ({
                        ...prev,
                        city: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.city)}
                    helperText={errors.city}
                  />

                  <TextField
                    label="State"
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateState(form.state);
                      setErrors((prev) => ({
                        ...prev,
                        state: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.state)}
                    helperText={errors.state}
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Tool Details */}
            <div className="flex flex-col gap-4">
              <div className="border-l-6 border-green-500 rounded-md pl-1">
                Tool Details
              </div>
              <div className="flex flex-col gap-4 border-green-200 border-1 rounded-md p-4 shadow-md">
                <div className="flex gap-4">
                  <TextField
                    select
                    label="Type of Service"
                    name="serviceType"
                    value={form.serviceType}
                    onChange={handleSelectChange}
                    fullWidth
                    error={Boolean(errors.serviceType)}
                    helperText={errors.serviceType}
                  >
                    <MenuItem value="" disabled>
                      Select a Service..
                    </MenuItem>
                    <MenuItem value="Warranty">Warranty</MenuItem>
                    <MenuItem value="Non-Warranty">Non-Warranty</MenuItem>
                  </TextField>

                  <TextField
                    select
                    label="Group"
                    name="group"
                    value={form.group}
                    onChange={handleSelectChange}
                    fullWidth
                    error={Boolean(errors.group)}
                    helperText={errors.group}
                  >
                    <MenuItem value="" disabled>
                      Select a group...
                    </MenuItem>

                    <MenuItem value="Hikoki">Hikoki</MenuItem>
                    <MenuItem value="Metabo">Metabo</MenuItem>
                  </TextField>
                </div>
                <div className="flex gap-4">
                  {/* <TextField
                    label="Model Name"
                    name="modelName"
                    value={form.modelName}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateModelName(form.modelName);
                      setErrors((prev) => ({
                        ...prev,
                        modelName: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.modelName)}
                    helperText={errors.modelName}
                  /> */}
                  <Autocomplete
                    options={groupData}
                    getOptionLabel={(option) => option.model || ""}
                    value={
                      groupData.find((m) => m.model === form.modelName) || null
                    }
                    onChange={(_event, newValue) => {
                      setForm((prev) => ({
                        ...prev,
                        modelName: newValue ? newValue.model : "",
                      }));
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Model Name"
                        error={Boolean(errors.modelName)}
                        helperText={errors.modelName}
                      />
                    )}
                    fullWidth
                    isOptionEqualToValue={(option, value) =>
                      option.model === value?.model
                    }
                  />

                  <TextField
                    label="Serial Number"
                    name="serialNumber"
                    value={form.serialNumber}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateSerialNumber(form.serialNumber);
                      setErrors((prev) => ({
                        ...prev,
                        serialNumber: err || undefined,
                      }));
                    }}
                    fullWidth
                    error={Boolean(errors.serialNumber)}
                    helperText={errors.serialNumber}
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Invoice Details */}
            <div className="flex flex-col gap-4">
              <div className="border-l-6 border-green-500 rounded-md pl-1">
                Warranty Details
              </div>
              <div className="flex flex-col gap-4 border-green-200 border-1 rounded-md p-4 shadow-md">
                <div>
                  <Autocomplete
                    options={centres}
                    getOptionLabel={(option) => option.name}
                    value={selectedCentre}
                    onChange={(_event, newValue) => {
                      setForm((prev) => ({
                        ...prev,
                        ServiceCentreId: newValue
                          ? newValue.serviceCentreId
                          : "",
                      }));
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Select Service Centre"
                        error={Boolean(errors.serviceCentreId)}
                        helperText={errors.serviceCentreId}
                      />
                    )}
                    fullWidth
                    isOptionEqualToValue={(option, value) =>
                      option.serviceCentreId === value?.serviceCentreId
                    }
                  />
                </div>
                <div className="flex gap-4">
                  <TextField
                    label="Invoice No"
                    name="invoiceNo"
                    value={form.invoiceNo}
                    onChange={handleChange}
                    onBlur={() => {
                      const err = validateInvoiceNo(form.invoiceNo);
                      setErrors((prev) => ({
                        ...prev,
                        invoiceNo: err || undefined,
                      }));
                    }}
                    disabled={form.serviceType != "Warranty"}
                    fullWidth
                    error={Boolean(errors.invoiceNo)}
                    helperText={errors.invoiceNo}
                  />

                  <TextField
                    label="Invoice Date"
                    name="invoiceDate"
                    type="date"
                    value={form.invoiceDate}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    onBlur={() => {
                      const err = validateInvoiceDate(form.invoiceDate);
                      setErrors((prev) => ({
                        ...prev,
                        invoiceDate: err || undefined,
                      }));
                    }}
                    disabled={form.serviceType != "Warranty"}
                    fullWidth
                    error={Boolean(errors.invoiceDate)}
                    helperText={errors.invoiceDate}
                  />
                </div>

                {/* Step 4: Service Center */}
                <div className="">
                  {/* File Upload */}

                  <Button
                    variant="outlined"
                    component="label"
                    fullWidth
                    sx={{ mt: 2 }}
                    disabled={form.serviceType != "Warranty"}
                  >
                    Upload Invoice / Warranty Card
                    <input
                      hidden
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,application/pdf"
                    />
                  </Button>
                  {filePreview && (
                    <Box mt={2}>
                      <Typography variant="body2" color="textSecondary" mb={1}>
                        Preview:
                      </Typography>
                      <embed
                        src={filePreview}
                        className="w-full h-64 rounded border"
                      />
                    </Box>
                  )}
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end">
              <Box display="flex" justifyContent="flex-end" gap={2}>
                <Button variant="outlined" onClick={handleCancel} color="error">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="success"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Submit Request
                </Button>
              </Box>
            </div>
          </Box>
        </form>

        {/* Snackbar */}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={4000}
          onClose={() => setOpenSnackbar(false)}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            onClose={() => setOpenSnackbar(false)}
            severity="success"
            sx={{ width: "100%" }}
          >
            Request submitted successfully!
          </Alert>
        </Snackbar>
      </Box>
    </div>
  );
};

export default NewServiceRequest;
