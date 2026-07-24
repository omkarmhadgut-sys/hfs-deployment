import React, { useState, useEffect } from "react";
import {
  UserCheck,
  UserX,
  Shield,
  User,
  Search,
  Filter,
  UserPlus,
  Edit2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/common/Pagination";

// Simulated API import wrappers matching your architecture
// import { getUsers, updateStatus } from "@/api/user.service";

const handlePageSizeChange = (newSize) => {
  setPageSize(newSize);
  setPageNo(1);
};

export default function UsersManagementTable() {
  // State matching database backend query fields
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filtering & Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Load implementation matching your controller setup
  const loadUsers = async () => {
    try {
      setLoading(true);

      // Constructing query params for router.get("/") -> userController.getUsers
      const queryParams = {
        page: pageNo,
        limit: pageSize,
        search: searchTerm,
        role: roleFilter || undefined,
        status: statusFilter !== "" ? statusFilter === "active" : undefined,
      };

      // Simulated network call mimicking your custom service layer response
      // const res = await getUsers(queryParams);
      // setUsers(res.data.data);
      // setTotalRecords(res.data.pagination.totalRecords);

      // Mock data matching your explicit user model definition
      setUsers([
        {
          user_id: "EMP1024",
          full_name: "Aarav Sharma",
          email: "aarav.sharma@hfsportal.com",
          role: "Admin",
          is_active: true,
          created_at: "2026-02-15T09:30:00Z",
        },
        {
          user_id: "EMP3081",
          full_name: "Priya Patel",
          email: "priya.patel@hfsportal.com",
          role: "User",
          is_active: true,
          created_at: "2026-04-12T14:15:00Z",
        },
        {
          user_id: "EMP0942",
          full_name: "Rohan Das",
          email: "rohan.das@hfsportal.com",
          role: "User",
          is_active: false,
          created_at: "2026-01-10T11:05:00Z",
        },
      ]);
      setTotalRecords(3);
    } catch (error) {
      toast.error("Failed to load active user registry");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [pageNo, pageSize, roleFilter, statusFilter]);

  // Handler calling router.patch("/:id/status") -> userController.updateStatus
  const handleToggleStatus = async (userId, currentStatus) => {
    const nextStatus = !currentStatus;
    try {
      // await updateStatus(userId, { is_active: nextStatus });

      // Local optimistic state transformation
      setUsers((prev) =>
        prev.map((u) =>
          u.user_id === userId ? { ...u, is_active: nextStatus } : u,
        ),
      );

      toast.success(
        `User successfully ${nextStatus ? "activated" : "deactivated"}`,
      );
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Status execution routine failed.",
      );
    }
  };

  const getInitials = (name) => {
    return name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .substring(0, 2)
      : "??";
  };

  return (
    <div className="space-y-6 antialiased">
      {/* Search and Action Dashboard Filtering Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search User ID, Name or Email..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadUsers()}
            />
          </div>
          <Button
            onClick={loadUsers}
            size="sm"
            className="bg-slate-800 text-white hover:bg-slate-700 h-9"
          >
            Search
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <select
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPageNo(1);
            }}
          >
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="User">User</option>
          </select>

          <select
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPageNo(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active Accounts</option>
            <option value="inactive">Suspended Accounts</option>
          </select>

          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-sm flex items-center gap-2 h-9 transition-all">
            <UserPlus className="h-4 w-4" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Main Framework User Directory Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              System Users Directory
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage permissions, profile routing, and authorization
              credentials.
            </p>
          </div>
          <button
            onClick={loadUsers}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider pl-6">
                  Identity Reference
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  User ID
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  System Role
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Security State
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right pr-6">
                  Management Scope
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {users.map((item) => (
                <tr
                  key={item.user_id}
                  className="hover:bg-slate-50/40 transition-colors group"
                >
                  {/* Identity Column containing Avatar Profile */}
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-xs text-indigo-700 shadow-inner">
                        {getInitials(item.full_name)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          {item.full_name}
                        </div>
                        <div className="text-xs text-slate-400 font-medium">
                          {item.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* ID Profile */}
                  <td className="p-4 text-sm font-mono font-medium text-slate-600">
                    {item.user_id}
                  </td>

                  {/* Operational Security Level */}
                  <td className="p-4">
                    {item.role === "Admin" ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700 border border-purple-100">
                        <Shield className="h-3 w-3" />
                        Administrator
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 border border-slate-200">
                        <User className="h-3 w-3" />
                        Standard Op
                      </span>
                    )}
                  </td>

                  {/* Live Database Active Bitwise Flag */}
                  <td className="p-4">
                    {item.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Active Profile
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 border border-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        Suspended
                      </span>
                    )}
                  </td>

                  {/* Operational Callbacks (Status toggles map to Express Patch endpoint) */}
                  <td className="p-4 text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-slate-500 hover:text-slate-800 border border-slate-200 bg-white h-8 w-8 p-0 rounded-lg shadow-2xs"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        onClick={() =>
                          handleToggleStatus(item.user_id, item.is_active)
                        }
                        className={`h-8 px-3 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                          item.is_active
                            ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                            : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {item.is_active ? (
                          <>
                            <UserX className="h-3.5 w-3.5" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5" />
                            Activate Account
                          </>
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination Hook */}
        <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/30">
          <Pagination
            page={pageNo}
            total={totalRecords}
            limit={pageSize}
            onPageChange={setPageNo}
            onPageSizeChange={
              handlePageSizeChange || ((val) => setPageSize(val))
            }
          />
        </div>
      </div>
    </div>
  );
}
