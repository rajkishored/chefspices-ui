import {
  getPTToolPart,
  getMetaboToolPart,
  postEstimates,
} from "@/src/pages/api/api";
import {
  CartItem,
  SubmitDetail,
  SubmitPayload,
  ToolPart,
} from "@/src/types/add_carts";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TiArrowBackOutline } from "react-icons/ti";

export default function AddCartDetails() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [toolParts, setToolParts] = useState<ToolPart[]>([]);
  const [filteredToolParts, setFilteredToolParts] = useState<ToolPart[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedItems, setSelectedItems] = useState<Map<number, CartItem>>(
    new Map()
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showPopup, setShowPopup] = useState<boolean>(false);

  const modelNo = searchParams.get("modelNo");
  const brand = searchParams.get("brand");
  const serviceRequestId = searchParams.get("serviceRequestId");

  useEffect(() => {
    if (modelNo && brand) {
      fetchToolParts();
    }
  }, [modelNo, brand]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredToolParts(toolParts);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = toolParts.filter(
        (part) =>
          part.itemDesc?.toLowerCase().includes(query) ||
          part.partNo?.toLowerCase().includes(query) ||
          part.item?.toLowerCase().includes(query)
      );
      setFilteredToolParts(filtered);
    }
  }, [searchQuery, toolParts]);

  const fetchToolParts = async () => {
    if (!modelNo || !brand) return;

    try {
      setLoading(true);
      setError("");

      let result;
      if (brand === "Metabo") {
        result = await getMetaboToolPart(modelNo);
      } else if (brand === "Hikoki") {
        result = await getPTToolPart(modelNo);
      } else {
        throw new Error("Invalid brand");
      }

      if (!result.error && result.data) {
        setToolParts(result.data);
        setFilteredToolParts(result.data);
      } else {
        setError("Failed to fetch tool parts");
      }
    } catch (err) {
      setError("Failed to fetch tool parts");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (part: ToolPart) => {
    setSelectedItems((prev) => {
      const newMap = new Map(prev);
      if (newMap.has(part.id)) {
        newMap.delete(part.id);
      } else {
        const maxQuantity = parseInt(part.pc) || 1;
        newMap.set(part.id, { ...part, quantity: maxQuantity });
      }
      return newMap;
    });
  };

  const handleQuantityChange = (partId: number, delta: number) => {
    setSelectedItems((prev) => {
      const newMap = new Map(prev);
      const item = newMap.get(partId);
      if (item) {
        const maxQuantity = parseInt(item.pc) || 1;
        const newQuantity = item.quantity + delta;

        if (newQuantity >= 1 && newQuantity <= maxQuantity) {
          newMap.set(partId, { ...item, quantity: newQuantity });
        }
      }
      return newMap;
    });
  };

  const handleAddToCart = () => {
    if (selectedItems.size === 0) {
      alert("Please select at least one item");
      return;
    }
    setShowPopup(true);
  };

  const handleRemoveFromCart = (partId: number) => {
    setSelectedItems((prev) => {
      const newMap = new Map(prev);
      newMap.delete(partId);
      return newMap;
    });
  };

  const handleSubmit = async () => {
    if (selectedItems.size === 0) {
      alert("Please select at least one item");
      return;
    }

    try {
      setSubmitting(true);

      const details: SubmitDetail[] = Array.from(selectedItems.values()).map(
        (item) => ({
          partNo: item.partNo,
          Description: item.itemDesc,
          Price: (item.mrp || 0).toFixed(2),
          Quantity: item.quantity,
        })
      );

      const payload: SubmitPayload = {
        ServiceRequestId: serviceRequestId ? parseInt(serviceRequestId) : 1,
        Details: details,
      };

      const response = await postEstimates(payload);

      if (response) {
        alert("Cart submitted successfully!");
        setSelectedItems(new Map());
        setShowPopup(false);
        // router.push("/success");
      } else {
        throw new Error("Failed to submit cart");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit cart");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl min-h-screen rounded-xl">
        <div className="max-w-8xl mx-auto px-6 py-8">
          <p className="text-center">Loading tool parts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl min-h-screen rounded-xl">
        <div className="max-w-8xl mx-auto px-6 py-8">
          <p className="text-center text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl rounded-xl">
      <div className="flex items-center justify-end gap-6 px-6 py-2">
        <TiArrowBackOutline
          className="text-4xl text-green-600 hover:text-green-800 cursor-pointer"
          onClick={() => router.push("/EstimatePending")}
        />
        <div className="flex items-center justify-start gap-4 flex-1">
          <h1 className="text-2xl font-bold text-gray-900">
            {brand} - {modelNo}
          </h1>
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by part no, description"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
        <div className="flex flex-row items-center justify-end gap-6">
          <p className="text-sm text-gray-600">
            {selectedItems.size} items selected
          </p>
          <p className="text-base font-semibold text-green-600">
            Total Price: ₹
            {Array.from(selectedItems.values())
              .reduce((sum, item) => sum + (item.mrp || 0) * item.quantity, 0)
              .toFixed(2)}
          </p>
        </div>

        {selectedItems.size > 0 && (
          <button
            onClick={handleAddToCart}
            disabled={submitting}
            className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add to Cart ({selectedItems.size})
          </button>
        )}
      </div>
      <div className="max-w-8xl mx-auto px-6 py-8 overflow-y-auto max-h-[700px] pr-2">
        {filteredToolParts.length === 0 ? (
          <p className="text-center text-gray-500">
            {searchQuery
              ? "No matching tool parts found"
              : "No tool parts found"}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredToolParts.map((part) => {
              const isSelected = selectedItems.has(part.id);
              const selectedItem = selectedItems.get(part.id);
              const maxQuantity = parseInt(part.pc) || 1;

              return (
                <div
                  key={part.id}
                  onClick={() => handleCardClick(part)}
                  className={`bg-white rounded-lg shadow-md p-6 border-2 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-green-500 shadow-xl"
                      : "border-gray-200 hover:border-green-300 hover:shadow-lg"
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {part.itemDesc}
                      </h3>
                      <p className="text-sm text-gray-500">Item: {part.item}</p>
                    </div>
                    {isSelected && (
                      <div className="ml-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center">
                      <span className="font-semibold text-gray-700 w-24">
                        Part No:
                      </span>
                      <span className="text-gray-600">{part.partNo}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-semibold text-gray-700 w-24">
                        MRP:
                      </span>
                      <span className="text-green-600 font-medium">
                        ₹{part.mrp?.toFixed(2) || "N/A"}
                      </span>
                    </div>
                    {!isSelected && (
                      <div className="flex items-center">
                        <span className="font-semibold text-gray-700 w-24">
                          Quantity:
                        </span>
                        <span className="text-gray-600">{part.pc}</span>
                      </div>
                    )}
                  </div>

                  {isSelected && selectedItem && (
                    <div
                      className="flex items-center justify-between bg-green-50 rounded-lg p-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-sm font-semibold text-gray-700">
                        Quantity:
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(part.id, -1);
                          }}
                          disabled={selectedItem.quantity <= 1}
                          className={`w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-full transition-colors ${
                            selectedItem.quantity <= 1
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:bg-gray-100"
                          }`}
                        >
                          <span className="text-lg font-bold text-gray-600">
                            −
                          </span>
                        </button>
                        <span className="text-lg font-bold text-gray-900 w-8 text-center">
                          {selectedItem.quantity}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(part.id, 1);
                          }}
                          disabled={selectedItem.quantity >= maxQuantity}
                          className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
                            selectedItem.quantity >= maxQuantity
                              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                              : "bg-green-600 text-white hover:bg-green-700"
                          }`}
                        >
                          <span className="text-lg font-bold">+</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showPopup && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-auto">
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h2 className="text-xl font-semibold text-gray-800">
                Cart Items ({selectedItems.size})
              </h2>
              <button
                onClick={() => setShowPopup(false)}
                disabled={submitting}
                className="bg-gray-200 hover:bg-red-100 text-gray-500 hover:text-red-700 rounded-full w-10 h-10 flex items-center justify-center text-2xl transition-all"
              >
                ×
              </button>
            </div>
            {selectedItems.size === 0 ? (
              <p className="text-gray-600 text-center py-8">Cart is empty</p>
            ) : (
              <div className="space-y-3 mb-6">
                {Array.from(selectedItems.values()).map((item) => {
                  const maxQuantity = parseInt(item.pc) || 1;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 border rounded-lg bg-gray-50"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {item.itemDesc}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Part No: {item.partNo} | Item: {item.item}
                        </p>
                        <p className="text-sm text-green-600 font-medium mt-1">
                          ₹{item.mrp?.toFixed(2)} × {item.quantity} = ₹
                          {((item.mrp || 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            disabled={item.quantity <= 1}
                            className={`w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-full transition-colors ${
                              item.quantity <= 1
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:bg-gray-100"
                            }`}
                          >
                            <span className="text-lg font-bold text-gray-600">
                              −
                            </span>
                          </button>

                          <span className="w-12 text-center font-semibold text-gray-900">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            disabled={item.quantity >= maxQuantity}
                            className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
                              item.quantity >= maxQuantity
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-green-600 text-white hover:bg-green-700"
                            }`}
                          >
                            <span className="text-lg font-bold">+</span>
                          </button>

                          <button
                            onClick={() => handleRemoveFromCart(item.id)}
                            className="ml-2 px-3 py-1 text-sm text-red-600 hover:text-red-700 font-medium border border-red-300 rounded hover:bg-red-50 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="border-t pt-4 mb-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span className="text-gray-800">Total Amount:</span>
                <span className="text-green-600">
                  ₹
                  {Array.from(selectedItems.values())
                    .reduce(
                      (sum, item) => sum + (item.mrp || 0) * item.quantity,
                      0
                    )
                    .toFixed(2)}
                </span>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowPopup(false)}
                disabled={submitting}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition disabled:opacity-50"
              >
                Close
              </button>
              <button
                onClick={handleSubmit}
                disabled={selectedItems.size === 0 || submitting}
                className={`px-6 py-2 bg-green-600 text-white rounded-lg font-medium transition ${
                  selectedItems.size === 0 || submitting
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-green-700"
                }`}
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
