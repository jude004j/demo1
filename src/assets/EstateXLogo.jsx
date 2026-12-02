/**
 * Minimal architectural EstateX wordmark & geometric emblem.
 */
export default function EstateXLogo({ className = '', inverted = false }) {
  const textColor = inverted ? 'text-white' : 'text-[#14171A]';
  const strokeColor = inverted ? '#FFFFFF' : '#14171A';
  const accentColor = inverted ? '#93B4D8' : '#2D537E';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="24"
          height="24"
          stroke={strokeColor}
          strokeWidth="1.5"
        />
        <path
          d="M8 20V11L14 6.5L20 11V20"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <path
          d="M11.5 20V14.5H16.5V20"
          stroke={accentColor}
          strokeWidth="1.5"
        />
      </svg>
      <span
        className={`text-[19px] font-semibold tracking-[-0.02em] ${textColor}`}
        style={{ fontFamily: 'var(--font-sans)' }}
      >
        Estate<span className={inverted ? 'text-[#93B4D8]' : 'text-[#2D537E]'}>X</span>
      </span>
    </span>
  );
}
