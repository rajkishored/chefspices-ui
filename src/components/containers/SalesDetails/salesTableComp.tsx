"use client";

import { getUsers } from "@/src/pages/api/api";
import { useEffect, useState } from "react";

interface Sales {
  id: number;
  address: string;
  dob: string;
  aadhaarNo: string;
  panNo: string;
}

interface Role {
  id: number;
  roleName: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  sales?: Sales;
  role: Role;
}

export default function SaleTableLists() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH USERS
  // =========================
  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      const data: User[] = res.users;

      // ✅ keep only salesMan users
      const salesUsers = data.filter(
        (item) => item.role?.roleName === "salesMan"
      );

      setUsers(salesUsers);
    } catch (error) {
      console.error("Error fetching users", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // =========================
  // SEARCH FILTER
  // =========================
  const filteredData = users.filter((item) =>
    `${item.name} ${item.email} ${item.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // =========================
  // UI
  // =========================
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-9xl mx-auto bg-white shadow-xl rounded-xl border border-red-100">

        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-red-200">
          <h2 className="text-2xl font-bold text-red-600">
            Sales Management
          </h2>

          <input
            type="text"
            placeholder="Search name, email, phone..."
            className="border border-red-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-red-50 text-red-700">
                <th className="px-6 py-3">#</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3">Role</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-6">
                    Loading...
                  </td>
                </tr>
              ) : filteredData.length > 0 ? (
                filteredData.map((user, index) => (
                  <tr
                    key={user.id}
                    className="border-t hover:bg-red-50 transition"
                  >
                    <td className="px-6 py-4">{index + 1}</td>
                    <td className="px-6 py-4 font-medium">{user.name}</td>
                    <td className="px-6 py-4 text-gray-600">{user.email}</td>
                    <td className="px-6 py-4">{user.phone}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                        {user.role.roleName}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-500">
                    No sales users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 text-sm text-gray-500 text-right">
          Showing {filteredData.length} of {users.length} users
        </div>
      </div>
    </div>
  );
}
