import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/common/Pagination";
import {
  UserCheck,
  UserX,
  Shield,
  User,
  Search,
  UserPlus,
  Edit2,
  RefreshCw,
  X,
  Check,
  Mail,
  Fingerprint,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios"; // Ensure axios or your custom API wrapper is available
import api from "@/api";

export default function UsersManagementTable() {
  // Directory Core State Data
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filtering & Search Inputs
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Create User Panel Visibility & Form Fields
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    user_id: "",
    full_name: "",
    email: "",
    role: "User",
  });

  // 1. GET API Integration: Fetch users from Express backend
  const loadUsers = async () => {
    try {
      setLoading(true);

      const params = {
        page: pageNo,
        limit: pageSize,
        search: searchTerm || undefined,
        role: roleFilter || undefined,
        status:
          statusFilter !== ""
            ? statusFilter === "active"
              ? true
              : false
            : undefined,
      };

      // Calls router.get("/", userController.getUsers)
      const response = await api.get("/users", { params });

      if (response.data?.success) {
        setUsers(response.data.data);
        setTotalRecords(
          response.data.pagination?.totalRecords || response.data.data.length,
        );
      }
    } catch (error) {
      console.error("API error loading users:", error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to sync system users directory.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [pageNo, pageSize, roleFilter, statusFilter]);

  // 2. POST API Integration: Submit Creation Form payload
  const handleCreateSubmit = async (e) => {
    e.preventDefault();

    // Quick validation checks
    if (
      !formData.user_id.trim() ||
      !formData.full_name.trim() ||
      !formData.email.trim()
    ) {
      toast.error(
        "Please populate all required fields before registry allocation.",
      );
      return;
    }

    try {
      setSubmitting(true);

      // Calls router.post("/", userController.createUser)
      const response = await api.post("/users", formData);

      if (response.data?.success) {
        toast.success("User successfully registered");

        // Reset form dashboard variables
        setFormData({ user_id: "", full_name: "", email: "", role: "User" });
        setIsCreateOpen(false);

        // Refresh grid matrix
        setPageNo(1);
        loadUsers();
      }
    } catch (error) {
      console.error("API error creating user:", error);
      toast.error(
        error?.response?.data?.message || "Profile assignment failed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 3. PATCH API Integration: Toggle Status flag
  const handleToggleStatus = async (userId, currentStatus) => {
    const nextStatus = !currentStatus;
    try {
      // Calls router.patch("/:id/status", userController.updateStatus)
      const response = await api.patch(`/users/${userId}/status`, {
        is_active: nextStatus,
      });

      if (response.data?.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.user_id === userId ? { ...u, is_active: nextStatus } : u,
          ),
        );
        toast.success(`User access configuration successfully changed.`);
      }
    } catch (error) {
      console.error("API error updating user status:", error);
      toast.error(
        error?.response?.data?.message ||
          "Access parameter modification rejected.",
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
    <div className="space-y-6 antialiased max-w-[1600px] mx-auto px-4 py-6">
      {/* Search & Action Dashboard Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search User ID, Name or Email..."
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadUsers()}
            />
          </div>
          <Button
            onClick={loadUsers}
            size="sm"
            className="bg-slate-800 text-white hover:bg-slate-700 h-9 shrink-0"
          >
            Search
          </Button>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 focus:outline-none"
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
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 focus:outline-none"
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

          <Button
            onClick={() => setIsCreateOpen(!isCreateOpen)}
            className={`font-semibold text-sm px-4 py-2 rounded-lg shadow-sm flex items-center gap-2 h-9 transition-all duration-200 ${
              isCreateOpen
                ? "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300"
                : "bg-indigo-600 hover:bg-indigo-700 text-white"
            }`}
          >
            {isCreateOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {isCreateOpen ? "Close Panel" : "Add Employee"}
          </Button>
        </div>
      </div>

      {/* Inline Create User Interface Form Block */}
      {isCreateOpen && (
        <div className="bg-gradient-to-b from-slate-50 to-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm transition-all duration-300 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Register New Employee Account
              </h3>
              <p className="text-xs text-slate-400">
                Initialize a database record matching local internal
                credentials.
              </p>
            </div>
            <button
              onClick={() => setIsCreateOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={handleCreateSubmit}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                User ID / Employee Code *
              </label>
              <div className="relative">
                <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g., EMP4092"
                  className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={formData.user_id}
                  onChange={(e) =>
                    setFormData({ ...formData, user_id: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="First and last name"
                  className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Corporate Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="username@hfsportal.com"
                  className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                  System Role
                </label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all h-[38px]"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                >
                  <option value="User">Standard Op (User)</option>
                  <option value="Admin">Administrator (Admin)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white font-bold rounded-lg text-sm h-[38px] flex items-center justify-center gap-1 shadow-sm shadow-emerald-600/10 transition-all cursor-pointer"
              >
                {submitting ? "..." : <Check className="h-4 w-4" />}
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Grid User Directory Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              System Users Directory
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage parameters, update configurations, and revoke routing keys.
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
              {loading && users.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-sm font-medium text-slate-400"
                  >
                    Querying backend authorization tables...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-sm font-medium text-slate-400"
                  >
                    No matching user identities found in this system partition.
                  </td>
                </tr>
              ) : (
                users.map((item) => (
                  <tr
                    key={item.user_id}
                    className="hover:bg-slate-50/40 transition-colors group"
                  >
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-xs text-indigo-700 shadow-inner shrink-0">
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

                    <td className="p-4 text-sm font-mono font-medium text-slate-600">
                      {item.user_id}
                    </td>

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

                    <td className="p-4 text-right pr-6">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-slate-500 hover:text-slate-800 border border-slate-200 bg-white h-8 w-8 p-0 rounded-lg"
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
                              Activate
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Component Block */}
        <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/30">
          <Pagination
            page={pageNo}
            total={totalRecords}
            limit={pageSize}
            onPageChange={setPageNo}
            onPageSizeChange={(val) => {
              setPageSize(val);
              setPageNo(1);
            }}
          />
        </div>
      </div>
    </div>
  );
}
