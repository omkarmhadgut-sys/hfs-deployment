import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { KeyRound, Eye, EyeOff, Check, X, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import api from "@/api";

export default function AdminChangePasswordModal({
  isOpen,
  targetUser,
  onClose,
}) {
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Strength validation rules
  const validations = {
    minLength: passwords.newPassword.length >= 8,
    hasUpper: /[A-Z]/.test(passwords.newPassword),
    hasNumber: /[0-9]/.test(passwords.newPassword),
    hasSpecial: /[!@#$%^&*(),.?":{}|<> ]/.test(passwords.newPassword),
    matches:
      passwords.newPassword &&
      passwords.newPassword === passwords.confirmPassword,
  };

  const handleInputChange = (e) => {
    setPasswords((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!Object.values(validations).every(Boolean)) return;

    try {
      setSubmitting(true);

      // Axios update query (PATCH routing to change password administrative controls)
      const response = await api.patch(`/users/change-password`, {
        user_id: targetUser.user_id,
        newPassword: passwords.newPassword,
        currentPassword: "",
      });

      if (response.data?.success) {
        toast.success(`Password updated for ${targetUser.full_name}`);
        setPasswords({ newPassword: "", confirmPassword: "" });
        onClose();
      }
    } catch (error) {
      console.error("Administrative password adjustment error:", error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to modify security parameters.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/* <DialogContent className="sm:max-w-[420px] bg-white border border-slate-200 shadow-xl p-6 rounded-xl animate-in fade-in-50 zoom-in-95"> */}
      <DialogContent className="sm:max-w-md w-full bg-white border border-slate-200 shadow-xl p-6 rounded-xl animate-in fade-in-50 ">
        <DialogHeader className="flex flex-col gap-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 mb-1 border border-amber-100">
            <KeyRound className="h-5 w-5" />
          </div>
          <DialogTitle className="text-lg font-bold text-slate-800 tracking-tight">
            Force Reset Password
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-400 font-medium">
            Modifying authorization parameters for{" "}
            <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
              {targetUser?.full_name || targetUser?.user_id}
            </span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4 mt-3">
          {/* New Password Input Field */}
          <div className="space-y-1.5">
            <label className="text-2xs font-bold tracking-wider text-slate-500 uppercase">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                name="newPassword"
                value={passwords.newPassword}
                onChange={handleInputChange}
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 text-slate-800"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password Input Field */}
          <div className="space-y-1.5">
            <label className="text-2xs font-bold tracking-wider text-slate-500 uppercase">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handleInputChange}
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 text-slate-800"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Checklist Feedback Blocks */}
          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-2xs font-bold text-slate-500 uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
              Portal Security Rules
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs font-medium">
              <CheckRule
                isValid={validations.minLength}
                label="Min. 8 characters"
              />
              <CheckRule
                isValid={validations.hasUpper}
                label="Uppercase letter"
              />
              <CheckRule
                isValid={validations.hasNumber}
                label="Numeric digit"
              />
              <CheckRule
                isValid={validations.hasSpecial}
                label="Special character"
              />
            </div>

            {passwords.confirmPassword && (
              <div className="pt-1.5 border-t border-slate-200/60 mt-1.5">
                <CheckRule
                  isValid={validations.matches}
                  label="Password inputs match exactly"
                />
              </div>
            )}
          </div>

          {/* Modal Action Controls footer */}
          <DialogFooter className="pt-2 gap-2 sm:gap-0">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full sm:w-auto rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            {/* <button
              type="submit"
              className="w-full sm:w-auto rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-accent shadow transition hover:bg-[#072453] hover:text-[#ecaa37] disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer flex items-center justify-center gap-2"
            >
              (<span>Update Password</span>)
            </button> */}
            <button
              type="submit"
              disabled={
                submitting || !Object.values(validations).every(Boolean)
              }
              className="w-full sm:w-auto rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-amber-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Force Reset</span>
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Internal CheckRule Helper Indicator
const CheckRule = ({ isValid, label }) => (
  <div
    className={`flex items-center gap-1.5 transition-colors ${isValid ? "text-emerald-700" : "text-slate-400"}`}
  >
    <div
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all ${
        isValid
          ? "bg-emerald-50 border-emerald-300 text-emerald-600"
          : "bg-white border-slate-200 text-slate-300"
      }`}
    >
      {isValid ? (
        <Check className="h-2.5 w-2.5 stroke-[3]" />
      ) : (
        <X className="h-2.5 w-2.5" />
      )}
    </div>
    <span className="truncate text-2xs">{label}</span>
  </div>
);
