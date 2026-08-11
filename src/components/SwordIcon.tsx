import React from "react";

interface IconProps {
  size?: number;
  color?: string;
  glow?: boolean;
  glowColor?: string;
  className?: string;
}

export const SwordIcon: React.FC<IconProps> = ({
  size = 24,
  color = "#9D00FF",
  glow = false,
  glowColor = "rgba(157, 0, 255, 0.4)",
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
        d="M14.5 17.5L3 6V3H6L17.5 14.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 13L11 15"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M19 19L21 21M17 21L21 17"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 20L20 14"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
