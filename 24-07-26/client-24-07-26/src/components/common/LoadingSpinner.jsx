// src/components/common/LoadingSpinner.jsx
import React from "react";
import PropTypes from "prop-types";

const LoadingSpinner = ({
  size = "md",
  color = "primary",
  text = "Loading...",
  showText = true,
  className = "",
  center = true,
}) => {
  // Size configurations
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  // Color configurations
  const colorClasses = {
    primary: "border-[#832625]",
    white: "border-white",
    gray: "border-gray-600",
    blue: "border-blue-600",
    green: "border-green-600",
    red: "border-red-600",
  };

  const spinnerClass = `
    animate-spin rounded-full border-2 border-t-transparent
    ${sizeClasses[size] || sizeClasses.md}
    ${colorClasses[color] || colorClasses.primary}
    ${className}
  `.trim();

  const containerClass = `
    ${
      center ? "flex flex-col items-center justify-center" : "flex items-center"
    }
    ${showText ? "space-y-2" : ""}
  `.trim();

  return (
    <div className={containerClass}>
      <div className={spinnerClass} role="status" aria-label="Loading">
        <span className="sr-only">Loading...</span>
      </div>
      {showText && <p className="text-sm text-gray-600 font-medium">{text}</p>}
    </div>
  );
};

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(["sm", "md", "lg", "xl"]),
  color: PropTypes.oneOf(["primary", "white", "gray", "blue", "green", "red"]),
  text: PropTypes.string,
  showText: PropTypes.bool,
  className: PropTypes.string,
  center: PropTypes.bool,
};

export default LoadingSpinner;
