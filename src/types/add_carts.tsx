export interface ToolPart {
  id: number;
  item: string;
  pc: string;
  partNo: string;
  itemDesc: string;
  toolNo: string;
  tid: number;
  noofImages: string;
  lp: number | null;
  mrp: number | null;
}




export interface CartItem extends ToolPart {
  quantity: number;
}

export interface SubmitDetail {
  partNo: string;
  Description: string;
  Price: string;
  Quantity: number;
}

export interface SubmitPayload {
  ServiceRequestId: number;
  Details: SubmitDetail[];
}
