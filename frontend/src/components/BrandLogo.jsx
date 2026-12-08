const BrandLogo = ({ variant = 'light', size = 'md' }) => {
  const isDarkBg = variant === 'dark';
  const dim = size === 'lg' ? 40 : 34;

  return (
    <span className={`brand-lockup ${isDarkBg ? 'brand-lockup--dark' : 'brand-lockup--light'}`}>
      <span
        className="brand-emblem"
        style={{ width: dim, height: dim }}
        aria-hidden="true"
      >
        <svg
          width={dim * 0.56}
          height={dim * 0.56}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 4V20M4 12H20"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="#16A6A1" />
        </svg>
      </span>
      <span className="brand-wordmark">
        Medi<span className="brand-wordmark-accent">Slot</span>
      </span>
    </span>
  );
};

export default BrandLogo;
