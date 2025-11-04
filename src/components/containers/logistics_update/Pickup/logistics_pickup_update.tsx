import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useRouter } from "next/router";
import { getASCPickupPending } from "@/src/pages/api/api";
import { GiStamper } from "react-icons/gi";
import { RequestItem } from "@/src/types/logistics_pending_update";
import LogisticsPendingModal from "../pending_view";

export default function LogisticsPickupUpdateStatus() {
  const [selected, setSelected] = useState<RequestItem | null>(null);
  const [open, setOpen] = useState(false);
  const [pendingData, setPendingData] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchPickupRequest = async () => {
    try {
      setLoading(true);
      const response = await getASCPickupPending();
      const data: RequestItem[] = response.data || [];
      setPendingData(data);
      console.log("Pickup pending response:", response);
    } catch (err) {
      console.error("Error fetching pickup pending requests:", err);
      setPendingData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickupRequest();
  }, []);

  return (
    <div className="max-w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl min-h-[100%] rounded-xl">
      {!open ? (
        <div className="max-w-8xl mx-auto px-4 py-10">
          <div className="flex justify-start items-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-800 pl-3 border-l-5 border-l-red-500">
              Pickup List
            </h1>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-900 text-white text-sm uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">S.No</th>
                  <th className="px-4 py-3 text-left">Mobile</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">City</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Created By</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700 bg-white">
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : pendingData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      No pending requests found
                    </td>
                  </tr>
                ) : (
                  pendingData.map((req, index) => (
                    <tr key={req.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-2">{index + 1}</td>
                      <td className="px-4 py-2">{req.mobileNo || "-"}</td>
                      <td className="px-4 py-2">{req.customerName || "-"}</td>
                      <td className="px-4 py-2">{req.city || "-"}</td>
                      <td className="px-4 py-2">{req.typeofService || "-"}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                            req.status === "Rejected"
                              ? "bg-orange-500 text-white"
                              : req.status === "Service completed"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-2">{req.createdby || "-"}</td>
                      <td className="px-4 flex gap-3 justify-start py-2">
                        <button
                          onClick={() => setSelected(req)}
                          className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 text-sm cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() => {
                            router.push({
                              pathname: "/update_logistics_all",
                              query: {
                                serviceRequestId: req.id,
                                customerName: req.customerName,
                                typeofService: req.typeofService,
                                modelName: req.modelName,
                                serviceCentreId: req.serviceCentreId,
                                createdOn: req.createdOn,
                                mobileNo: req.mobileNo,
                                mode: "pickup",
                              },
                            });
                          }}
                          disabled={req.status === "Rejected"}
                          className={`inline-flex items-center gap-1 text-sm cursor-pointer px-2 py-1 rounded
                          ${
                            req.status === "Rejected"
                              ? "text-gray-400 cursor-not-allowed opacity-60"
                              : "text-green-600 hover:text-green-800"
                          }`}
                          title={
                            req.status === "Rejected"
                              ? "Cannot update rejected request"
                              : "Approve"
                          }
                        >
                          <GiStamper className="w-4 h-4" />
                          Update
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selected && (
            <LogisticsPendingModal
              request={selected}
              onClose={() => setSelected(null)}
            />
          )}
        </div>
      ) : (
        ""
      )}
    </div>
  );
}
