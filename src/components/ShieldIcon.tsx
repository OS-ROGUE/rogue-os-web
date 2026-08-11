import React from "react";

interface IconProps {
  size?: number;
  color?: string;
  glow?: boolean;
  glowColor?: string;
  className?: string;
}

export const ShieldIcon: React.FC<IconProps> = ({
  size = 24,
  color = "#10B981",
  glow = false,
  glowColor = "rgba(16, 185, 129, 0.4)",
  className = "",
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={glow ? { filter: `drop-shadow(0 0 6px ${glowColor})` } : {}}
    >
      <path
        d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 6V18"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 11H16"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
