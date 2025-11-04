// /app/estimate/[serviceRequestId]/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Paper,
} from "@mui/material";
import { Card, CardContent, Chip } from "@mui/material";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { getEstimateDetails, postapproval } from "@/src/pages/api/api";
import { log } from "node:console";
import { GiCancel } from "react-icons/gi";
import { TiArrowBackOutline } from "react-icons/ti";

interface EstimateDetails {
  partNo?: string;
  description?: string;
  qty?: number;
  price?: number;
  status?: string;
}

export interface ApprovalPayload {
  SRId: number;
  // Password: string;
  MStatus: string;
  Remarks: string;
}

export default function AprovalEstimatePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [parts, setParts] = useState<EstimateDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [agreeDialog, setAgreeDialog] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const serviceRequestId = searchParams.get("serviceRequestId");

  const fetchParts = async () => {
    try {
      const reponse = await getEstimateDetails(serviceRequestId);
      console.log("getEstimateDetails", reponse.data);

      setParts(reponse.data);
    } catch (e) {
      console.error("Error fetching parts:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchParts();
  }, []);

  const totalItems = parts.reduce((sum, p) => sum + (p.qty ?? 1), 0);
  const totalPrice = parts.reduce(
    (sum, p) => sum + (p.price ?? 0) * (p.qty ?? 1),
    0
  );

  const handleCancelConfirm = async () => {
    if (!remarks.trim()) {
      setError("Please provide remarks before cancelling.");
      return;
    }
    try {
      const payload = {
        SRId: Number(serviceRequestId),
        MStatus: "Rejected",
        Remarks: remarks,
      };
      const reponse = await postapproval(payload);
      alert("Cancelled");
      setAgreeDialog(false);
      router.back();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAgreeConfirm = async () => {
    try {
      const payload = {
        SRId: Number(serviceRequestId),
        MStatus: "Approved",
        Remarks: "N/A",
      };
      const reponse = await postapproval(payload);
      alert("Approved");
      setAgreeDialog(false);
      router.back();
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 431);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isLoading)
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

  return (
    <div className="max-w-full bg-gray-50 border-t-1 relative border-t-green-600 shadow-xl min-h-[100%] rounded-xl">
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <TiArrowBackOutline
          className={`text-4xl ${isMobileView ? "" : " absolute left-[10px] "}  text-green-600 hover:text-green-800 cursor-pointer`}
          onClick={() => router.back()}
        />
        <h1 className="text-2xl font-semibold text-gray-800 pl-3 mb-10 border-l-5 border-l-red-500">
          Service Requests
        </h1>

        {parts.length === 0 ? (
          <Typography>No parts found.</Typography>
        ) : (
          <>
            <div className="max-h-[430px] overflow-auto p-3  border-l-3 border-r-3 rounded-2xl border-green-700 ">
              {parts.map((item, i) => (
                <EstimateDetailsCard key={i} item={item} />
              ))}
            </div>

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

            <Box display="flex" justifyContent="space-evenly" mt={3}>
              <button
                className="bg-red-600 text-white px-5 py-2 text-lg rounded-md hover:bg-red-500"
                onClick={() => setCancelDialog(true)}
              >
                Reject
              </button>
              <button
                className="bg-green-600 text-white px-5 py-2 rounded-md text-lg hover:bg-green-500"
                onClick={() => setAgreeDialog(true)}
              >
                Approve
              </button>
            </Box>
          </>
        )}

        {/* Cancel Dialog */}

        <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)}>
          <div className="px-15 py-7">
            <h1 className="font-bold text-xl text-left border-l-4 pl-2 border-l-red-500 ">
              Reject Confirmation
            </h1>
            <div className="mt-5">
              {/* <Typography></Typography> */}
              <h2 className="text-left">Are you sure you want to Reject?</h2>
              <TextField
                margin="dense"
                label="Remarks (required)"
                fullWidth
                multiline
                minRows={3}
                value={remarks}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  setError(null);
                }}
                error={!!error}
                helperText={error}
              />
            </div>

            <DialogActions>
              <button
                className="text-gray-700 mr-3"
                onClick={() => setCancelDialog(false)}
              >
                No{" "}
              </button>
              <Button
                onClick={handleCancelConfirm}
                variant="contained"
                color="error"
              >
                Confirm
              </Button>
            </DialogActions>
          </div>
        </Dialog>

        {/* Agree Dialog */}
        <Dialog open={agreeDialog} onClose={() => setAgreeDialog(false)}>
          <div className="px-15 py-7">
            <h1 className="font-bold text-xl text-left border-l-4 pl-2 border-l-green-500 ">
              Approve Confirmation
            </h1>
            <div className="mt-5 mb-3">
              <Typography>
                Are you sure you want to continue with this?
              </Typography>
            </div>

            <DialogActions>
              <Button onClick={() => setAgreeDialog(false)}>No</Button>
              <Button
                onClick={handleAgreeConfirm}
                variant="contained"
                color="success"
              >
                Confirm
              </Button>
            </DialogActions>
          </div>
        </Dialog>
      </Container>
    </div>
  );
}

// /components/EstimateDetailsCard.tsx

interface EstimateDetails {
  partNo?: string;
  description?: string;
  qty?: number;
  price?: number;
  status?: string;
}

const EstimateDetailsCard: React.FC<{ item: EstimateDetails }> = ({ item }) => {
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
      </CardContent>
    </Card>
  );
};
