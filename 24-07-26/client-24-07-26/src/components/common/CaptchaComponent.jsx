import React, { useState, useEffect, useCallback } from "react";
import CaptchaAPI from "../../api/captchaApi";

const CaptchaComponent = ({ onCaptchaChange, error, resetCaptcha }) => {
  const [captchaData, setCaptchaData] = useState(null);
  const [captchaInput, setCaptchaInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const generateCaptcha = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await CaptchaAPI.generateCaptcha();
      if (result.success) {
        setCaptchaData(result.data);
        setCaptchaInput("");
        // Pass captcha data to parent
        if (onCaptchaChange) {
          onCaptchaChange({
            captchaId: result.data.captchaId,
            captchaInput: "",
          });
        }
      } else {
        console.error("Failed to generate CAPTCHA:", result.error);
      }
    } catch (error) {
      console.error("CAPTCHA generation error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [onCaptchaChange]);

  // Generate initial CAPTCHA on component mount
  useEffect(() => {
    generateCaptcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset CAPTCHA when resetCaptcha prop changes
  useEffect(() => {
    if (resetCaptcha) {
      generateCaptcha();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetCaptcha]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setCaptchaInput(value);

    // Pass updated data to parent
    if (onCaptchaChange && captchaData) {
      onCaptchaChange({
        captchaId: captchaData.captchaId,
        captchaInput: value,
      });
    }
  };

  const handleRefresh = () => {
    generateCaptcha();
  };

  return (
    <div>
      <label
        htmlFor="captcha"
        className="block mb-2 text-sm text-gray-700 font-medium"
      >
        CAPTCHA
      </label>

      <div className="flex items-center space-x-3 mb-3">
        {/* CAPTCHA Image */}
        <div className="flex-shrink-0">
          {isLoading ? (
            <div className="w-[300px] h-[50px] bg-gray-200 border-2 border-gray-300 rounded flex items-center justify-center">
              <span className="text-gray-500 text-sm">Loading...</span>
            </div>
          ) : captchaData?.image ? (
            <img
              src={captchaData.image}
              alt="CAPTCHA"
              className="border-2 border-gray-300 rounded"
              style={{ width: "300px", height: "50px" }}
            />
          ) : (
            <div className="w-[150px] h-[50px] bg-gray-100 border-2 border-gray-300 rounded flex items-center justify-center">
              <span className="text-gray-500 text-sm">Failed to load</span>
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="px-3 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:cursor-not-allowed border border-gray-300 rounded text-sm text-gray-700 transition"
          title="Refresh CAPTCHA"
        >
          ↻
        </button>
      </div>

      {/* CAPTCHA Input */}
      <input
        id="captcha"
        type="text"
        placeholder="Enter CAPTCHA"
        value={captchaInput}
        onChange={handleInputChange}
        required
        className={`w-full px-4 py-3 border-2 rounded focus:outline-none placeholder-gray-400 ${
          error
            ? "border-red-500 focus:border-red-500"
            : "border-gray-200 focus:border-[#8B4A47]"
        }`}
      />

      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default CaptchaComponent;
