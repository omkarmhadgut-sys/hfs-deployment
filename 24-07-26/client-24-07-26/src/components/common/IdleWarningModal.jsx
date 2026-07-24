import React from "react";
import { AlertCircle, RefreshCcw } from "lucide-react";

const IdleWarningModal = ({
  isOpen,
  timeLeft,
  onStayLoggedIn,
  onLogoutNow,
  disabled = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center mb-4">
          <div className="flex-shrink-0">
            <AlertCircle className="h-8 w-8 text-orange-500" />
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-medium text-gray-900">
              Session Timeout Warning
            </h3>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-3">
            You will be automatically logged out due to inactivity in:
          </p>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600 mb-2">
              {timeLeft}
            </div>
            <p className="text-xs text-gray-500">
              Click "Stay Logged In" to continue your session
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onStayLoggedIn}
            disabled={disabled}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-[#832625] text-white font-medium rounded-lg hover:bg-[#6d1f1d] focus:outline-none focus:ring-2 focus:ring-[#832625] focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Stay Logged In
          </button>

          <button
            onClick={onLogoutNow}
            disabled={disabled}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Logout Now
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            For your security, we automatically log you out after periods of
            inactivity.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IdleWarningModal;
