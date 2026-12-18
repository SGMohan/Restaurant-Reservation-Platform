import { useId } from "react";

const PasswordEyeIcon = ({ isOpen = false, className = "w-5 h-5" }) => {
  const maskId = useId();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle cx="14.2" cy="12.1" r="1.95" fill="black" />
          {!isOpen && (
            <line
              x1="4.5"
              y1="19.5"
              x2="19.5"
              y2="4.5"
              stroke="black"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
          )}
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        <path
          d="M3.6 10.7C6.4 6.6 17.6 6.6 20.4 10.7"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="butt"
        />
        <circle cx="12" cy="14.3" r="4.3" fill="currentColor" />
      </g>

      {!isOpen && (
        <line
          x1="4.5"
          y1="19.5"
          x2="19.5"
          y2="4.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

export default PasswordEyeIcon;
