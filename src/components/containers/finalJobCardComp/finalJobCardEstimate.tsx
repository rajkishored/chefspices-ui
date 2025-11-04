"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  Typography,
  Paper,
  Card,
  CardContent,
} from "@mui/material";
import { TiArrowBackOutline } from "react-icons/ti";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  getEstimateDetails,
  getMetaboToolPart,
  getPTToolPart,
  postapproval,
  postEstimates,
  postFinalJobCard,
} from "@/src/pages/api/api";
import {
  CartItem,
  SubmitDetail,
  SubmitPayload,
  ToolPart,
} from "@/src/types/add_carts";
import { log } from "node:console";

// --------------------- TYPES ---------------------
interface EstimateDetails {
  partNo?: string;
  description?: string;
  qty?: number;
  price?: number;
  status?: string;
}

// --------------------- MAIN COMPONENT ---------------------
export default function FinalJobCardEstimateComp() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [parts, setParts] = useState<EstimateDetails[]>([]);
  const [toolParts, setToolParts] = useState<ToolPart[]>([]);
  const [filteredToolParts, setFilteredToolParts] = useState<ToolPart[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [isMobileView, setIsMobileView] = useState(false);

  // ---------------- Quantity State for Each Part ----------------
  const [selectedParts, setSelectedParts] = useState<
    { id: string | number; quantity: number }[]
  >([]);

  const serviceRequestId = searchParams.get("serviceRequestId");
  const modelNo = searchParams.get("modelNo");
  const brand = searchParams.get("brand");

  // --------------------- FETCH ESTIMATE PARTS ---------------------
  const fetchParts = async () => {
    try {
      const response = await getEstimateDetails(serviceRequestId);
      console.log("Fetched parts:", response.data);
      setParts(response.data || []);
    } catch (e) {
      console.error("Error fetching parts:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchParts();
  }, []);

  // --------------------- FETCH TOOL PARTS ---------------------
  const fetchToolParts = async () => {
    if (!modelNo || !brand) return;
    try {
      setLoading(true);
      setError(null);

      let result;
      if (brand === "Metabo") result = await getMetaboToolPart(modelNo);
      else if (brand === "Hikoki") result = await getPTToolPart(modelNo);
      else throw new Error("Invalid brand");

      if (!result.error && result.data) {
        setToolParts(result.data);
        setFilteredToolParts(result.data);
      } else {
        setError("Failed to fetch tool parts");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch tool parts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (parts.length > 0) {
      fetchToolParts();
    }
  }, [parts]);

  // --------------------- FILTER TOOL PARTS ---------------------
  useEffect(() => {
    let filtered = toolParts;

    // Exclude already added parts
    if (parts.length > 0) {
      filtered = filtered.filter(
        (tp) => !parts.some((p) => p.partNo === tp.partNo)
      );
    }

    // Apply search
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (part) =>
          part.itemDesc?.toLowerCase().includes(query) ||
          part.partNo?.toLowerCase().includes(query) ||
          part.item?.toLowerCase().includes(query)
      );
    }

    setFilteredToolParts(filtered);
  }, [searchQuery, toolParts, parts]);

  // --------------------- HANDLE QUANTITY ---------------------
  const handleQuantityChange = (id: string | number, delta: number) => {
    setSelectedParts((prev) => {
      const existing = prev.find((p) => p.id === id);
      if (existing) {
        return prev.map((p) =>
          p.id === id
            ? { ...p, quantity: Math.max(1, (p.quantity || 1) + delta) }
            : p
        );
      } else {
        return [...prev, { id, quantity: 1 }];
      }
    });
  };

  const getQuantity = (id: string | number) => {
    return selectedParts.find((p) => p.id === id)?.quantity || 1;
  };

  // --------------------- HANDLE ADD / REMOVE ---------------------
  const handleAddToParts = (part: ToolPart, qty: number = 1) => {
    const newPart: EstimateDetails = {
      partNo: part.partNo,
      description: part.itemDesc,
      qty: qty,
      price: part.mrp || 0,
      status: "New",
    };
    setParts((prev) => [...prev, newPart]);
  };

  const handleRemoveFromParts = (partNo: string) => {
    setParts((prev) => prev.filter((p) => p.partNo !== partNo));
  };

  // --------------------- SUBMIT HANDLER ---------------------
  const handleSubmit = async () => {
    if (parts.length === 0) {
      alert("No parts to submit");
      return;
    }
    alert("Submitting estimate!");

    const details: SubmitDetail[] = Array.from(parts.values()).map((item) => ({
      partNo: item.partNo!,
      Description: item.description!,
      Price: String(item.price) ?? "",
      Quantity: item.qty!,
    }));

    const payload: SubmitPayload = {
      ServiceRequestId: serviceRequestId ? parseInt(serviceRequestId) : 1,
      Details: details,
    };

    const response = await postFinalJobCard(payload);
    if (response) {
      alert(" submitted successfully!");

      router.back();
    }

    // const submitpayload =
  };

  // --------------------- RESPONSIVE ---------------------
  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 431);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --------------------- LOADING STATES ---------------------
  if (isLoading || loading)
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="80vh"
      >
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="80vh"
      >
        <Typography color="error">{error}</Typography>
      </Box>
    );

  // --------------------- TOTALS ---------------------
  const totalItems = parts.reduce((sum, p) => sum + (p.qty ?? 1), 0);
  const totalPrice = parts.reduce(
    (sum, p) => sum + (p.price ?? 0) * (p.qty ?? 1),
    0
  );

  // --------------------- RENDER ---------------------
  return (
    <div className="max-w-full bg-gray-50 border-t-1 relative border-t-green-600 shadow-xl min-h-[100%] rounded-xl">
      <Container maxWidth="md" sx={{ py: 4 }}>
        <TiArrowBackOutline
          className={`text-4xl ${
            isMobileView ? "" : "absolute left-[10px]"
          } text-green-600 hover:text-green-800 cursor-pointer`}
          onClick={() => router.back()}
        />
        <h1 className="text-2xl font-semibold text-gray-800 pl-3 mb-10 border-l-5 border-l-red-500">
          Service Request Estimate
        </h1>

        {/* ---------------- Parts List ---------------- */}
        <div className="max-h-[430px] overflow-auto p-3 border-l-3 border-r-3 rounded-2xl border-green-700">
          {parts.length === 0 ? (
            <Typography>No parts selected yet.</Typography>
          ) : (
            parts.map((item, i) => (
              <EstimateDetailsCard
                key={i}
                item={item}
                onRemove={handleRemoveFromParts}
              />
            ))
          )}
        </div>

        {/* Total Summary */}
        <Paper
          elevation={5}
          sx={{
            p: 2,
            mt: 3,
            borderRadius: 2,
            borderTop: 3,
            borderTopColor: "green",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography color="text.secondary">Total Items</Typography>
            <Typography fontWeight="bold">{totalItems}</Typography>
          </Box>
          <Box>
            <Typography color="text.secondary">Total Price</Typography>
            <Typography fontWeight="bold" color="green">
              ₹{totalPrice.toFixed(2)}
            </Typography>
          </Box>
        </Paper>

        {/* Submit */}
        <Box display="flex" justifyContent="flex-end" mt={3}>
          <Button
            variant="contained"
            color="success"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Estimate"}
          </Button>
        </Box>

        {/* ---------------- Tool Parts List ---------------- */}
        <div className="flex items-center justify-between gap-6 mt-10 mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            {brand} - {modelNo} Available Parts
          </h2>
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by part no or description"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredToolParts.length === 0 ? (
            <Typography className="col-span-full text-center text-gray-500">
              {searchQuery
                ? "No matching parts found"
                : "No available tool parts"}
            </Typography>
          ) : (
            filteredToolParts.map((part) => {
              const quantity = getQuantity(part.id);
              const maxQuantity = part.pc ?? 1;

              return (
                <div
                  key={part.id}
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:border-green-300 transition-all"
                >
                  <h3 className="text-lg font-semibold mb-1">
                    {part.itemDesc}
                  </h3>
                  <p className="text-sm text-gray-500 mb-2">
                    Part No: {part.partNo}
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    Item: {part.item}
                  </p>
                  <p className="text-green-600 font-medium mb-2">
                    ₹{part.mrp?.toFixed(2) || "N/A"}
                  </p>
                  <p className="text-sm text-gray-500 mb-3">
                    Available: {maxQuantity} pcs
                  </p>

                  {/* ✅ Custom Quantity Selector */}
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
                        disabled={quantity <= 1}
                        className={`w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-full transition-colors ${
                          quantity <= 1
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        <span className="text-lg font-bold text-gray-600">
                          −
                        </span>
                      </button>

                      <span className="text-lg font-bold text-gray-900 w-8 text-center">
                        {quantity}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (quantity < Number(maxQuantity))
                            handleQuantityChange(part.id, 1);
                        }}
                        disabled={quantity >= Number(maxQuantity)}
                        className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
                          quantity >= Number(maxQuantity)
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-green-600 text-white hover:bg-green-700"
                        }`}
                      >
                        <span className="text-lg font-bold">+</span>
                      </button>
                    </div>
                  </div>

                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={() => handleAddToParts(part, quantity)}
                    sx={{ mt: 2 }}
                  >
                    Add to Estimate
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </Container>
    </div>
  );
}

// --------------------- PART CARD COMPONENT ---------------------
const EstimateDetailsCard: React.FC<{
  item: EstimateDetails;
  onRemove?: (partNo: string) => void;
}> = ({ item, onRemove }) => {
  const totalItemPrice = (item.price ?? 0) * (item.qty ?? 1);

  return (
    <Card variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography fontWeight="600">
            {item.description ?? "No description"}
          </Typography>
          <Typography color="primary" fontWeight="bold">
            ₹{totalItemPrice.toFixed(2)}
          </Typography>
        </Box>

        <Typography variant="body2" color="text.secondary">
          Part No: {item.partNo ?? "N/A"}
        </Typography>

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mt={1}
        >
          <Typography>Qty: {item.qty ?? 0}</Typography>
          <Typography>Unit Price: ₹{item.price ?? 0}</Typography>
        </Box>

        {onRemove && (
          <Button
            onClick={() => onRemove(item.partNo!)}
            variant="outlined"
            color="error"
            sx={{ mt: 2 }}
          >
            Remove
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
