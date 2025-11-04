import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { updateCourierStatus } from "@/src/pages/api/api";
import { TiArrowBackOutline } from "react-icons/ti";

export default function UpdateLogisticsPage() {
  const router = useRouter();
  const {
    serviceRequestId,
    customerName,
    typeofService,
    modelName,
    serviceCentreId,
    createdOn,
    mobileNo,
    mode,
  } = router.query as any;

  const statusOptions =
    mode === "delivered"
      ? ["Delivered to ASC"]
      : mode === "pending"
        ? ["Picked from customer"]
        : mode === "pickup"
          ? ["Picked from ASC"]
          : mode === "customer"
            ? ["Delivered to customer"]
            : [];

  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (statusOptions && statusOptions.length > 0) {
      setSelectedStatus(statusOptions[0]);
    }
  }, [statusOptions]);

  const handleStatusClick = (status: string) => {
    setSelectedStatus(status);
  };

  const handleSubmit = async () => {
    if (!serviceRequestId) {
      setError("Service Request ID is missing");
      return;
    }

    if (!selectedStatus) {
      setError("Please select a status");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        ServiceRequestId: parseInt(serviceRequestId),
        Status: selectedStatus,
      };

      const response = await updateCourierStatus(payload);
      console.log("Update response:", response);

      if (response) {
        setSuccess(true);

        const routeMap: Record<string, string> = {
          "Delivered to ASC": "/logistics_pickup_status",
          "Picked from customer": "/logistics_delivered_status",
          "Picked from ASC": "/logistics_customer_status",
          "Delivered to customer": "/logistics_customer_status",
        };

        const redirectPath = routeMap[selectedStatus];
        if (redirectPath) {
          router.push(redirectPath);
        } else {
          console.warn("No route defined for status:", selectedStatus);
        }
      } else {
        setError("Failed to update status");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-full bg-gray-50 border-t-4 border-t-green-600 shadow-xl rounded-xl">
      <div className="max-w-8xl mx-auto px-4 py-10">
        <div className="relative flex items-center mb-6">
          <TiArrowBackOutline
            className="text-4xl text-green-600 hover:text-green-800 cursor-pointer mr-4"
            onClick={() => router.back()}
          />
          <h1 className="text-2xl font-semibold text-gray-800 pl-3 border-l-4 border-l-red-500">
            Update Logistics Status
          </h1>
        </div>

        <div className="max-h-[900px] overflow-auto p-3 border-l-3 border-r-3 rounded-2xl border-green-700">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 border-b border-b-green-600 pb-2">
              Service Request Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Customer Name
                </label>
                <p className="text-gray-800">{customerName || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Mobile Number
                </label>
                <p className="text-gray-800">{mobileNo || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Type of Service
                </label>
                <p className="text-gray-800">{typeofService || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Model Name
                </label>
                <p className="text-gray-800">{modelName || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Service CentreId
                </label>
                <p className="text-gray-800">{serviceCentreId || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Date
                </label>
                <p className="text-gray-800">
                  {new Date(createdOn).toLocaleDateString() || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 border-b border-b-green-600 pb-2">
              Status
            </h2>

            <div>
              <div className="mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {statusOptions.map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusClick(status)}
                      disabled={loading || success}
                      className={`p-4 rounded-lg border-2 font-medium text-left transition-all ${
                        selectedStatus === status
                          ? "bg-green-50 border-green-500 text-green-700 shadow-md"
                          : "bg-white border-gray-300 text-gray-700 hover:border-green-400 hover:bg-gray-50"
                      } ${
                        (loading || success) && "opacity-50 cursor-not-allowed"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{status}</span>
                        {selectedStatus === status && (
                          <svg
                            className="w-5 h-5 text-green-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                {selectedStatus && (
                  <p className="text-sm text-green-600 mt-3 font-medium">
                    ✓ Selected: {selectedStatus}
                  </p>
                )}
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={!selectedStatus || loading || success}
                  className={`px-6 py-2 bg-green-600 text-white rounded-lg font-medium transition cursor-pointer ${
                    !selectedStatus || loading || success
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-green-700"
                  }`}
                >
                  {loading ? "Updating..." : "Update Status"}
                </button>
                <button
                  onClick={() => router.back()}
                  disabled={loading}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
