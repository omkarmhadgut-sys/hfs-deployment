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
  Save,
  KeyRound, // Added for the change password trigger icon
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import AdminChangePasswordModal from "./AdminChangePasswordModal";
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

  // Create User Panel
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    user_id: "",
    full_name: "",
    email: "",
    role: "User",
    password: "",
  });

  // --- Inline Row Editing States ---
  const [editingRowId, setEditingRowId] = useState(null);
  const [inlineFormData, setInlineFormData] = useState({
    full_name: "",
    email: "",
    role: "User",
  });

  // --- Change Password Modal States ---
  const [passwordModalState, setPasswordModalState] = useState({
    isOpen: false,
    targetUser: null, // Holds { user_id, full_name }
  });

  // 1. GET API Integration: Fetch all users
  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page: pageNo,
        limit: pageSize,
        search: searchTerm || undefined,
        role: roleFilter || undefined,
        status: statusFilter !== "" ? statusFilter === "active" : undefined,
      };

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

  // Activate Inline Editing Mode for a row
  const startInlineEdit = (user) => {
    setEditingRowId(user.user_id);
    setInlineFormData({
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });
  };

  const cancelInlineEdit = () => {
    setEditingRowId(null);
  };

  // 2. PUT API Integration: Submit Inline Row Modifications
  const handleInlineSave = async (userId) => {
    if (!inlineFormData.full_name.trim() || !inlineFormData.email.trim()) {
      toast.error("Name and Email fields are required parameters.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await api.put(`/users/${userId}`, inlineFormData);

      if (response.data?.success) {
        toast.success("User metrics updated successfully");
        setEditingRowId(null);
        loadUsers();
      }
    } catch (error) {
      console.error("Inline save operation failure:", error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to finalize changes.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 3. POST API Integration: Submit Create Panel Payload
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (
      !createFormData.user_id.trim() ||
      !createFormData.full_name.trim() ||
      !createFormData.email.trim() ||
      !createFormData.password.trim()
    ) {
      toast.error("Please populate all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      // const response = await axios.post("/users", createFormData);
      const response = await api.post("/users", createFormData);
      if (response.data?.success) {
        toast.success("User successfully registered");
        setCreateFormData({
          user_id: "",
          full_name: "",
          email: "",
          role: "User",
          password: "",
        });
        setIsCreateOpen(false);
        setPageNo(1);
        loadUsers();
      }
    } catch (error) {
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Profile assignment failed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 4. PATCH API Integration: Toggle active state parameters
  const handleToggleStatus = async (userId, currentStatus) => {
    const nextStatus = !currentStatus;
    try {
      const response = await api.patch(`/users/${userId}/status`, {
        is_active: nextStatus,
      });
      if (response.data?.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.user_id === userId ? { ...u, is_active: nextStatus } : u,
          ),
        );
        toast.success("Access profile updated.");
      }
    } catch (error) {
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Toggle parameter rejected.",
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
    <div className="space-y-6 antialiased max-w-[1600px] mx-auto px-1 py-1">
      {/* Top Filter Dashboard Actions */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search User ID, Name or Email..."
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm font-medium text-slate-700 focus:outline-none"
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

      {/* Top Creation Panel */}
      {/* {isCreateOpen && (
        <div className="bg-gradient-to-b from-slate-50 to-white p-6 rounded-xl border-2 border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-4">
          <form
            onSubmit={handleCreateSubmit}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                User ID *
              </label>
              <div className="relative">
                <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g., EMP4092"
                  className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800"
                  value={createFormData.user_id}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      user_id: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="First and last name"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800"
                value={createFormData.full_name}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    full_name: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Email *
              </label>
              <input
                type="type"
                required
                placeholder="username@hfsportal.com"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800"
                value={createFormData.email}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    email: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                value={createFormData.password}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    password: e.target.value,
                  })
                }
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <select
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 h-[38px]"
                  value={createFormData.role}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      role: e.target.value,
                    })
                  }
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-600 text-white rounded-lg text-sm h-[38px] font-bold"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )} */}

      {/* Top Creation Panel */}
      {isCreateOpen && (
        <div className="bg-gradient-to-b from-slate-50 to-white p-6 rounded-xl border-2 border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-4">
          <form
            onSubmit={handleCreateSubmit}
            className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                User ID *
              </label>
              <div className="relative">
                <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g., EMP4092"
                  className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800"
                  value={createFormData.user_id}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      user_id: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="First and last name"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800"
                value={createFormData.full_name}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    full_name: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Email *
              </label>
              <input
                type="email"
                required
                placeholder="username@hfsportal.com"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800"
                value={createFormData.email}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    email: e.target.value,
                  })
                }
              />
            </div>

            {/* NEW: Password Field Block */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase">
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                value={createFormData.password}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    password: e.target.value,
                  })
                }
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <select
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 h-[38px]"
                  value={createFormData.role}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      role: e.target.value,
                    })
                  }
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-600 text-white rounded-lg text-sm h-[38px] font-bold transition-colors hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Table Wrapper */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              System Users Directory
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage permission roles and configuration metrics inside row
              views.
            </p>
          </div>
          <button
            onClick={loadUsers}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider pl-6 w-[30%]">
                  Identity Reference
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-[15%]">
                  User ID
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-[18%]">
                  System Role
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-[15%]">
                  Security State
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right pr-6 w-[22%]">
                  Management Scope
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {users.map((item) => {
                const isEditingThisRow = editingRowId === item.user_id;

                return (
                  <tr
                    key={item.user_id}
                    className={`transition-colors ${isEditingThisRow ? "bg-indigo-50/30" : "hover:bg-slate-50/40"}`}
                  >
                    {/* Identity Reference */}
                    <td className="p-4 pl-6">
                      {isEditingThisRow ? (
                        <div className="space-y-2 max-w-sm">
                          <input
                            type="text"
                            className="w-full bg-white border border-slate-300 rounded-md px-2.5 py-1 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={inlineFormData.full_name}
                            onChange={(e) =>
                              setInlineFormData({
                                ...inlineFormData,
                                full_name: e.target.value,
                              })
                            }
                            placeholder="Full Name"
                          />
                          <input
                            type="email"
                            className="w-full bg-white border border-slate-300 rounded-md px-2.5 py-1 text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={inlineFormData.email}
                            onChange={(e) =>
                              setInlineFormData({
                                ...inlineFormData,
                                email: e.target.value,
                              })
                            }
                            placeholder="Corporate Email"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-xs text-indigo-700 shrink-0">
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
                      )}
                    </td>

                    {/* User ID */}
                    <td className="p-4 text-sm font-mono font-medium text-slate-600">
                      {item.user_id}
                    </td>

                    {/* System Role */}
                    <td className="p-4">
                      {isEditingThisRow ? (
                        <select
                          className="bg-white border border-slate-300 rounded-md px-2 py-1 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          value={inlineFormData.role}
                          onChange={(e) =>
                            setInlineFormData({
                              ...inlineFormData,
                              role: e.target.value,
                            })
                          }
                        >
                          <option value="User">User</option>
                          <option value="Admin">Admin</option>
                        </select>
                      ) : item.role === "Admin" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700 border border-purple-100">
                          <Shield className="h-3 w-3" /> Administrator
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 border border-slate-200">
                          <User className="h-3 w-3" /> Standard Op
                        </span>
                      )}
                    </td>

                    {/* Security Account Status */}
                    <td className="p-4">
                      {item.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />{" "}
                          Active Profile
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 border border-slate-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />{" "}
                          Suspended
                        </span>
                      )}
                    </td>

                    {/* Management Actions Scope */}
                    <td className="p-4 text-right pr-6">
                      {isEditingThisRow ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            disabled={submitting}
                            onClick={() => handleInlineSave(item.user_id)}
                            className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm"
                          >
                            <Save className="h-3.5 w-3.5" /> Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={cancelInlineEdit}
                            className="h-8 px-2.5 border border-slate-200 text-slate-500 hover:bg-slate-100 text-xs font-semibold rounded-lg"
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          {/* NEW: Admin Key/Password Override Trigger Button */}
                          <Button
                            size="sm"
                            variant="ghost"
                            title="Reset User Password"
                            onClick={() =>
                              setPasswordModalState({
                                isOpen: true,
                                targetUser: {
                                  user_id: item.user_id,
                                  full_name: item.full_name,
                                },
                              })
                            }
                            className="text-slate-500 hover:text-amber-600 hover:bg-amber-50 border border-slate-200 bg-white h-8 w-8 p-0 rounded-lg transition-colors"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startInlineEdit(item)}
                            className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 bg-white h-8 w-8 p-0 rounded-lg transition-colors"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            size="sm"
                            onClick={() =>
                              handleToggleStatus(item.user_id, item.is_active)
                            }
                            className={`h-8 px-2.5 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all ${
                              item.is_active
                                ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {item.is_active ? (
                              <>
                                <UserX className="h-3.5 w-3.5" /> Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" /> Activate
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Component */}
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

      {/* RENDER PASSING TARGET CONTEXT DOWN TO INTERACTION MODAL CONTAINER */}
      <AdminChangePasswordModal
        isOpen={passwordModalState.isOpen}
        targetUser={passwordModalState.targetUser}
        onClose={() =>
          setPasswordModalState({ isOpen: false, targetUser: null })
        }
      />
    </div>
  );
}
