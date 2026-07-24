import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { KeyRound, Eye, EyeOff, Check, X, ShieldAlert } from "lucide-react";
import api from "@/api";
import { toast } from "sonner";

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live password validation rules
  const validations = {
    minLength: formData.newPassword.length >= 8,
    hasUpper: /[A-Z]/.test(formData.newPassword),
    hasNumber: /[0-9]/.test(formData.newPassword),
    hasSpecial: /[!@#$%^&*(),.?":{}|<> ]/.test(formData.newPassword),
    matches:
      formData.newPassword && formData.newPassword === formData.confirmPassword,
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if everything is valid before processing
    const allValid = Object.values(validations).every(Boolean);
    if (!allValid) return;

    setIsSubmitting(true);

    try {
      // Simulate API delay
      // await new Promise((resolve) => setTimeout(resolve, 1500));
      console.log("Password updated payload:", formData);
      const response = await api.patch(`/users/change-password`, {
        user_id: "",
        newPassword: formData.newPassword,
        currentPassword: formData.currentPassword,
      });

      if (response.data?.success) {
        toast.success(`Password updated.`);
      }
      // Reset & close on success
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      onClose();
    } catch (error) {
      console.log({ error });
      console.log({ "error?.message": error?.message });
      console.error("Administrative password adjustment error:", error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to modify security parameters.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[440px] bg-surface border-border shadow-xl p-6 rounded-xl animate-in fade-in-50 zoom-in-95">
        {/* Header */}
        <DialogHeader className="flex flex-col gap-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
            <KeyRound className="h-5 w-5" />
          </div>
          <DialogTitle className="text-xl font-semibold text-text-primary tracking-tight">
            Change Password
          </DialogTitle>
          <DialogDescription className="text-sm text-text-muted">
            Ensure your account stays secure by picking a robust, unique
            password phrase.
          </DialogDescription>
        </DialogHeader>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 my-2">
          {/* Current Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-text-secondary uppercase">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2 text-sm outline-none transition duration-150 placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10 text-text-primary"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="h-px bg-border my-2" />

          {/* New Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-text-secondary uppercase">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2 text-sm outline-none transition duration-150 placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10 text-text-primary"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-text-secondary uppercase">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2 text-sm outline-none transition duration-150 placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10 text-text-primary"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Real-time Requirement List Indicator panel */}
          <div className="rounded-lg border border-border bg-canvas/40 p-3 mt-3 space-y-2">
            <div className="flex items-center gap-1.5 text-2xs font-bold text-text-secondary uppercase tracking-wider mb-1">
              <ShieldAlert className="h-3.5 w-3.5 text-text-muted" />
              Security Requirements
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
              <ValidationRule
                isValid={validations.minLength}
                label="At least 8 characters"
              />
              <ValidationRule
                isValid={validations.hasUpper}
                label="One uppercase letter"
              />
              <ValidationRule
                isValid={validations.hasNumber}
                label="One number code"
              />
              <ValidationRule
                isValid={validations.hasSpecial}
                label="One special symbol"
              />
            </div>

            {formData.confirmPassword && (
              <div className="pt-1.5 border-t border-border mt-1.5">
                <ValidationRule
                  isValid={validations.matches}
                  label="Passwords match accurately"
                />
              </div>
            )}
          </div>

          {/* Action Footer */}
          <DialogFooter className="pt-2 sm:space-x-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition hover:bg-canvas hover:text-text-primary disabled:opacity-50 select-none cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSubmitting || !Object.values(validations).every(Boolean)
              }
              className="w-full sm:w-auto rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-accent shadow transition hover:bg-[#072453] hover:text-[#ecaa37] disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Sub-component helper for neat dynamic list generation
const ValidationRule = ({ isValid, label }) => (
  <div
    className={`flex items-center gap-2 transition-colors duration-200 ${isValid ? "text-success" : "text-text-muted"}`}
  >
    <div
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-all border ${
        isValid
          ? "bg-success/10 border-success text-success"
          : "bg-transparent border-border text-text-muted"
      }`}
    >
      {isValid ? (
        <Check className="h-2.5 w-2.5 stroke-[3]" />
      ) : (
        <X className="h-2.5 w-2.5" />
      )}
    </div>
    <span className="truncate">{label}</span>
  </div>
);

export default ChangePasswordModal;
