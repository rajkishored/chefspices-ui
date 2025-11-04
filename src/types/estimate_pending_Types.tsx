export interface EstimateData {
  id: number;
  mobileNo: string;
  customerName: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  typeofService: string;
  groupName: string;
  modelName: string;
  serialNumber: string;
  invoiceNo: string;
  invoiceDate: string;
  serviceCentreId: string;
  status: string;
  createdby: string;
  createdOn: string;
}

export interface GroupedData {
  [key: string]: EstimateData[];
}
