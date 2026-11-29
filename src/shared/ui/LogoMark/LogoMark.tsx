import styles from "./LogoMark.module.scss";

const LogoMark = () => {
  return (
    <span className={styles.mark} aria-hidden="true">
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M7.5 16.5v-6m0 0L1.75 6.667M7.5 10.5l8.787-5.272M16.5 10.5a1.5 1.5 0 0 1-.728 1.286l-7.5 4.5a1.5 1.5 0 0 1-1.604-.037l-4.5-3a1.5 1.5 0 0 1-.668-1.249V7.5a1.5 1.5 0 0 1 .728-1.286l7.5-4.5a1.5 1.5 0 0 1 1.604.037l4.5 3A1.5 1.5 0 0 1 16.5 6v4.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};

export default LogoMark;
