import React from "react";

interface IconProps {
  size?: number;
  color?: string;
  glow?: boolean;
  glowColor?: string;
  className?: string;
}

export const WingIcon: React.FC<IconProps> = ({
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
        d="M2 10C2 10 7 4 15 4C19 4 22 7 22 10C22 14 16 20 12 20C9 20 5 18 2 10Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 11C7 11 11 9 14 6"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7 14C10 14 13 11 16 9"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9 17C12 16 15 13 17 12"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
