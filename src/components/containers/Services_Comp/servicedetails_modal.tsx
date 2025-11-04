import { RxCross1 } from "react-icons/rx";
import React from "react";

type RequestItem = {
  id: string;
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
};

export default function RequestDetailsModal({
  request,
  onClose,
}: {
  request: RequestItem;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-red-600 transition"
          aria-label="Close modal"
        >
          <RxCross1 size={20} />
        </button>

        {/* Title */}
        <h2 className="text-xl font-bold text-gray-800 mb-6 border-l-4 pl-4 border-red-500">
          Request Details
          <span className="text-gray-500 text-sm ml-2">#{request.id}</span>
        </h2>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
          <div>
            <SectionTitle title="Customer Info" />
            <Detail label="Name" value={request.customerName} />
            <Detail label="Mobile" value={request.mobileNo} />
            <Detail label="Address" value={request.address} />
            <Detail label="Pincode" value={request.pincode} />
            <Detail label="City" value={request.city} />
            <Detail label="State" value={request.state} />
          </div>

          <div>
            <SectionTitle title="Product & Service Info" />
            <Detail label="Service Type" value={request.typeofService} />
            <Detail label="Group" value={request.groupName} />
            <Detail label="Model" value={request.modelName} />
            <Detail label="Serial" value={request.serialNumber} />
            <Detail label="Invoice No" value={request.invoiceNo} />
            <Detail label="Invoice Date" value={request.invoiceDate} />
            <Detail label="Service Center" value={request.serviceCentreId} />
          </div>
        </div>

        {/* Status */}
        <div className="mt-6">
          <SectionTitle title="Status" />
          <p className="text-base font-medium text-blue-800 bg-blue-100 inline-block px-4 py-1 rounded">
            {request.status}
          </p>
        </div>

        {/* Close Button */}
      </div>
    </div>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2 mt-1">
      {title}
    </h3>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <p className="mb-1">
      <span className="font-medium">{label}:</span> {value}
    </p>
  );
}
