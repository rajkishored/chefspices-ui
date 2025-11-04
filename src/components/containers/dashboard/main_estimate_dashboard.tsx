import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { Package, Truck, Clock, CheckCircle } from "lucide-react";
import {
  getASCDeliveryPending,
  getASCPickupPending,
  getDeliveryPending,
  getPickupPending,
} from "@/src/pages/api/api";
import { RequestItem } from "@/src/types/logistics_pending_update";
import { useRouter } from "next/navigation";

export default function EstimateDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    pickupPending: 0,
    ascDeliveryPending: 0,
    ascPickupPending: 0,
    deliveryPending: 0,
  });
  const [rawData, setRawData] = useState<{
    pickup: RequestItem[];
    ascDelivery: RequestItem[];
    ascPickup: RequestItem[];
    delivery: RequestItem[];
  }>({
    pickup: [],
    ascDelivery: [],
    ascPickup: [],
    delivery: [],
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [pickup, ascDelivery, ascPickup, delivery] = await Promise.all([
        getPickupPending(),
        getASCDeliveryPending(),
        getASCPickupPending(),
        getDeliveryPending(),
      ]);

      setRawData({
        pickup: pickup.data || [],
        ascDelivery: ascDelivery.data || [],
        ascPickup: ascPickup.data || [],
        delivery: delivery.data || [],
      });

      setDashboardData({
        pickupPending: pickup.data?.length || 0,
        ascDeliveryPending: ascDelivery.data?.length || 0,
        ascPickupPending: ascPickup.data?.length || 0,
        deliveryPending: delivery.data?.length || 0,
      });
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      name: "Pending",
      value: dashboardData.pickupPending,
      icon: Package,
      color: "bg-blue-500",
      bgLight: "bg-blue-50",
      textColor: "text-blue-600",
      path: "/logistics_update_status",
    },
    {
      name: "Delivery",
      value: dashboardData.ascDeliveryPending,
      icon: Truck,
      color: "bg-green-500",
      bgLight: "bg-green-50",
      textColor: "text-green-600",
      path: "/logistics_delivered_status",
    },
    {
      name: "Pickup",
      value: dashboardData.ascPickupPending,
      icon: Clock,
      color: "bg-orange-500",
      bgLight: "bg-orange-50",
      textColor: "text-orange-600",
      path: "/logistics_pickup_status",
    },
    {
      name: "Customer",
      value: dashboardData.deliveryPending,
      icon: CheckCircle,
      color: "bg-purple-500",
      bgLight: "bg-purple-50",
      textColor: "text-purple-600",
      path: "/logistics_customer_status",
    },
  ];

  if (loading) {
    return (
      <div className="w-full bg-gray-50 border-t-4 border-t-green-600 shadow-xl min-h-screen rounded-xl">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-50 border-t-4 border-t-green-600 shadow-xl min-h-screen rounded-xl">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Estimate Dashboard
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                onClick={() => router.push(card.path)}
                className={`${card.bgLight} rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">
                      {card.name}
                    </p>
                    <p className={`text-3xl font-bold ${card.textColor} mt-2`}>
                      {card.value}
                    </p>
                  </div>
                  <div className={`${card.color} p-3 rounded-full`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
