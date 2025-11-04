import { useEffect, useState } from "react";

import { Plus, Eye } from "lucide-react"; // Use meaningful icons
import { Box, Modal } from "@mui/material";
import { useRouter } from "next/router";

import {
  getapprovalPending,
  getFinalCardPending,
  PendingRequest,
} from "@/src/pages/api/api";
import NewServiceRequest from "../Services_Comp/new_SreviceRequest";
import RequestDetailsModal from "../Services_Comp/servicedetails_modal";
import { GiStamper } from "react-icons/gi";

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

export default function FinalJobcardPendingList() {
  const [selected, setSelected] = useState<RequestItem | null>(null);

  const [open, setOpen] = useState(false);
  const [pendingData, setPendingData] = useState<RequestItem[]>([]);
  const router = useRouter();

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const fetchPendingRequest = async () => {
    try {
      const response = await getFinalCardPending();
      const data: RequestItem[] = await response.data;
      setPendingData(data);
      console.log("Service center response:", response);
    } catch (err) {
      console.error("Error fetching service centers:", err);
    }
  };

  useEffect(() => {
    fetchPendingRequest();
  }, []);

  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    widt: "90%",
    maxHeight: "90%",
    overflow: "auto",
    bgcolor: "background.paper",
    border: "1px solid green",
    borderRadius: "8px",
    boxShadow: 24,
    p: 4,
  };

  //   const openNewRequestModal = () => {};

  return (
    <div className="max-w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl min-h-[100%] rounded-xl">
      {" "}
      {!open ? (
        <div className="max-w-8xl mx-auto px-4 py-10">
          {/* Page Header */}
          <div className="flex justify-start items-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-800 pl-3 border-l-5 border-l-red-500">
              Final Job Card Pending
            </h1>
            {/* <button
              onClick={handleOpen}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <Plus className="w-4 h-4" />
              New Request
            </button> */}
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-900 text-white text-sm uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Mobile</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">City</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700 bg-white">
                {pendingData.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-2">{req.id}</td>
                    <td className="px-4 py-2">{req.mobileNo}</td>
                    <td className="px-4 py-2">{req.customerName}</td>
                    <td className="px-4 py-2">{req.city}</td>
                    <td className="px-4 py-2">{req.typeofService}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          req.status === "Approved"
                            ? "bg-green-500 text-white"
                            : req.status === "Delivered"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 flex gap-17 justify-start py-2">
                      <button
                        onClick={() => setSelected(req)}
                        className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 text-sm"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button
                        onClick={() => {
                          router.push(
                            `/finalJobcardEstimate?modelNo=${encodeURIComponent(req.modelName)}&brand=${encodeURIComponent(req.groupName)}&serviceRequestId=${req.id}`
                          );
                        }}
                        className="text-green-600 hover:text-green-800 inline-flex items-center gap-1 text-sm"
                        title="View Details"
                      >
                        <GiStamper className="w-4 h-4" />
                        Approve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Modal */}
          {selected && (
            <RequestDetailsModal
              request={selected}
              onClose={() => setSelected(null)}
            />
          )}

          {/* <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <NewServiceRequest  />
        </Box>
      </Modal> */}
        </div>
      ) : (
        <NewServiceRequest setOpen={setOpen} />
      )}
    </div>
  );
}
