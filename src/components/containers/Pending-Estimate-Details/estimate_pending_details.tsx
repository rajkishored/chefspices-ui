import { getEstimatePending } from "@/src/pages/api/api";
import { EstimateData, GroupedData } from "@/src/types/estimate_pending_Types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PendingEstimate() {
  const [groupedData, setGroupedData] = useState<GroupedData>({});
  const [filteredGroupedData, setFilteredGroupedData] = useState<GroupedData>(
    {}
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("Metabo");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterData();
  }, [activeTab, searchQuery, groupedData]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await getEstimatePending();

      if (!result.error && result.data) {
        const filtered = result.data.filter(
          (item: EstimateData) => item.groupName !== "Cutters"
        );

        const grouped = filtered.reduce(
          (acc: GroupedData, item: EstimateData) => {
            const group = item.groupName;
            if (!acc[group]) {
              acc[group] = [];
            }
            acc[group].push(item);
            return acc;
          },
          {}
        );

        setGroupedData(grouped);
      }
    } catch (err) {
      setError("Failed to fetch data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    const query = searchQuery.toLowerCase().trim();

    const filtered = Object.entries(groupedData).reduce(
      (acc: GroupedData, [groupName, items]) => {
        if (groupName === activeTab) {
          if (query === "") {
            acc[groupName] = items;
          } else {
            const matchingItems = items.filter(
              (item) =>
                item.customerName?.toLowerCase().includes(query) ||
                item.mobileNo?.toLowerCase().includes(query) ||
                item.modelName?.toLowerCase().includes(query) ||
                item.serialNumber?.toLowerCase().includes(query) ||
                item.city?.toLowerCase().includes(query) ||
                item.state?.toLowerCase().includes(query) ||
                item.serviceCentreId
                  ?.toString()
                  .toLowerCase()
                  .includes(query) ||
                item.status?.toLowerCase().includes(query) ||
                item.typeofService?.toLowerCase().includes(query)
            );
            if (matchingItems.length > 0) {
              acc[groupName] = matchingItems;
            }
          }
        }
        return acc;
      },
      {}
    );

    setFilteredGroupedData(filtered);
  };

  const handleCardClick = (item: EstimateData, groupName: string) => {
    router.push(
      `/cartdetails?modelNo=${encodeURIComponent(item.modelName)}&brand=${encodeURIComponent(groupName)}&serviceRequestId=${item.id}`
    );
  };

  if (loading) {
    return (
      <div className="max-w-full bg-gray-50 border-t-4 border-t-green-600 shadow-xl min-h-screen">
        <div className="max-w-8xl mx-auto px-6 py-10">
          <p className="text-center">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-full bg-gray-50 border-t-4 border-t-green-600 shadow-xl min-h-screen">
        <div className="max-w-8xl mx-auto px-6 py-10">
          <p className="text-center text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl min-h-[100%] rounded-xl">
      <div className="max-w-8xl mx-auto px-6 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("Metabo")}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === "Metabo"
                  ? "bg-green-600 text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"
              }`}
            >
              Metabo
            </button>
            <button
              onClick={() => setActiveTab("Hikoki")}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === "Hikoki"
                  ? "bg-green-600 text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"
              }`}
            >
              Hikoki
            </button>
          </div>

          <div className="relative max-w-md flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, mobile, model, location..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                title="Clear search"
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {Object.keys(filteredGroupedData).length === 0 ? (
          <p className="text-center text-gray-500 text-lg">
            {searchQuery
              ? `No results found for "${searchQuery}" in ${activeTab}`
              : `No estimates pending found for ${activeTab}`}
          </p>
        ) : (
          <div className="space-y-10">
            {Object.entries(filteredGroupedData).map(([groupName, items]) => (
              <div key={groupName} className="mb-10">
                <div className="mb-6 bg-green-600 text-white px-4 py-3 rounded-lg shadow">
                  <h2 className="text-xl font-semibold">
                    {groupName}{" "}
                    <span className="ml-2 text-green-100">
                      ({items.length} {items.length === 1 ? "item" : "items"})
                    </span>
                  </h2>
                </div>

                <div className="overflow-y-auto max-h-[600px] pr-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleCardClick(item, groupName)}
                        className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-xl hover:border-green-500 transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-900 flex-1">
                            {item.customerName}
                          </h3>
                          <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium ml-2">
                            {item.typeofService}
                          </span>
                        </div>

                        <div className="space-y-2.5 text-sm">
                          <div className="flex items-center">
                            <span className="font-semibold text-gray-700 w-28">
                              Mobile:
                            </span>
                            <span className="text-gray-600">
                              {item.mobileNo}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <span className="font-semibold text-gray-700 w-28">
                              Model:
                            </span>
                            <span className="text-gray-600">
                              {item.modelName}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <span className="font-semibold text-gray-700 w-28">
                              Serial No:
                            </span>
                            <span className="text-gray-600">
                              {item.serialNumber}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <span className="font-semibold text-gray-700 w-28">
                              Location:
                            </span>
                            <span className="text-gray-600">
                              {item.state}, {item.city}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <span className="font-semibold text-gray-700 w-28">
                              Service Centre:
                            </span>
                            <span className="text-gray-600">
                              {item.serviceCentreId}
                            </span>
                          </div>

                          <div className="flex items-center pt-2 border-t border-gray-100">
                            <span className="font-semibold text-gray-700 w-28">
                              Status:
                            </span>
                            <span className="text-green-600 font-medium">
                              {item.status}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCardClick(item, groupName);
                            }}
                            className="text-sm font-semibold text-green-600 hover:text-green-700 flex items-center gap-1 cursor-pointer"
                          >
                            Add Parts
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
