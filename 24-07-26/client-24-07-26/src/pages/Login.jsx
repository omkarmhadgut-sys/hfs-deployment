import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import CaptchaComponent from "../components/common/CaptchaComponent";
import { useAuth } from "../hooks/authHooks";
import hfsLogo from "../assets/images/hfs-logo.png";

export default function LoginPage() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [module] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaData, setCaptchaData] = useState(null);
  const [captchaError, setCaptchaError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetCaptcha, setResetCaptcha] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleCaptchaChange = useCallback((data) => {
    setCaptchaData(data);
    setCaptchaError("");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setCaptchaError("");

    if (!id) {
      setError("Please enter User ID");
      return;
    }

    if (!captchaData?.captchaId || !captchaData?.captchaInput) {
      setCaptchaError("Please enter CAPTCHA");
      return;
    }

    setLoading(true);

    try {
      const result = await login({
        user_id: id,
        password,
        module,
        captchaId: captchaData.captchaId,
        captchaInput: captchaData.captchaInput,
      });

      if (result.success) {
        navigate("/dashboard");
      } else {
        if (result.error?.toLowerCase().includes("captcha")) {
          setCaptchaError(result.error);
          setResetCaptcha((prev) => !prev);
        } else {
          setError(result.error || "Login failed");
        }
      }
    } catch (err) {
      setError(err.message || "Login failed");
      setResetCaptcha((prev) => !prev);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-primary overflow-hidden">
      {/* LEFT PANEL */}
      <div className="relative flex-1 flex items-center justify-center px-8 lg:px-16 py-12 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0))]" />

        <div className="relative z-10 max-w-xl text-center lg:text-left">
          {/* UPDATED LOGO CONTAINER */}
          <img
            src={hfsLogo}
            alt="HFS"
            className="h-16 w-auto object-contain bg-white p-2 rounded-lg mb-6 shadow-md"
          />

          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-5">
            Loan Disbursement Control Portal
          </h1>

          <p className="text-lg text-gray-300 mb-4 leading-relaxed">
            Monitor bot processing, pull incomplete loan cases for manual
            handling, and keep month-end disbursement work moving.
          </p>

          <p className="text-sm text-gray-500 mb-8">
            Secure access for operations users with CAPTCHA verification,
            JWT-based sessions, and audit-ready workflows.
          </p>

          <button
            onClick={() => document.getElementById("id")?.focus()}
            className="bg-accent text-primary font-semibold px-8 py-3 rounded-md shadow-lg hover:bg-accent-light transition-all duration-300"
          >
            Sign in
          </button>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div
          className="
            w-full
            max-w-[540px]
            bg-white/95
            backdrop-blur-xl
            rounded-3xl
            shadow-[0_20px_60px_rgba(0,0,0,0.25)]
            p-8 lg:p-10
          "
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Login to LDCP
          </h2>

          <p className="text-gray-500 mb-6">Sign in to continue securely</p>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* USER ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User ID
              </label>

              <input
                id="id"
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="Enter User ID"
                className="
                  w-full
                  h-12
                  px-4
                  rounded-xl
                  border border-gray-300
                  focus:outline-none
                  focus:ring-2
                  focus:ring-primary/20
                  focus:border-primary
                "
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  className="
                    w-full
                    h-12
                    px-4
                    pr-12
                    rounded-xl
                    border border-gray-300
                    focus:outline-none
                    focus:ring-2
                    focus:ring-primary/20
                    focus:border-primary
                  "
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="
                    absolute
                    right-4
                    top-1/2
                    -translate-y-1/2
                    text-gray-500
                    hover:text-primary
                  "
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* CAPTCHA */}
            <CaptchaComponent
              onCaptchaChange={handleCaptchaChange}
              error={captchaError}
              resetCaptcha={resetCaptcha}
            />

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                h-12
                rounded-xl
                bg-primary
                text-white
                font-semibold
                shadow-lg
                hover:opacity-95
                transition
                disabled:opacity-50
              "
            >
              {loading ? "Authenticating..." : "Login"}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs text-gray-400">
              Secure Access | HFS Loan Operations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
