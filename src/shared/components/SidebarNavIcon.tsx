export type SidebarIconName =
  | "apps"
  | "ai-mode"
  | "analytics"
  | "reviews"
  | "evaluation"
  | "recommendations"
  | "cs-queue"
  | "data"
  | "upload"
  | "kamus-data"
  | "log";

export function SidebarNavIcon({
  name,
  className = "h-[18px] w-[18px] shrink-0",
}: {
  name: SidebarIconName;
  className?: string;
}) {
  switch (name) {
    case "apps":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M0.839877 0.839628H8.16798V8.16773H0.839877V0.839628ZM11.832 0.839628H19.1601V8.16773H11.832V0.839628ZM0.839877 11.8318H8.16798V19.1599H0.839877V11.8318ZM11.832 11.8318H19.1601V19.1599H11.832V11.8318Z"
            stroke="currentColor"
            strokeWidth="1.67936"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "data":
      return (
        <svg
          viewBox="0 0 19 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M0.839898 4.36286C0.839898 -0.334755 17.7513 -0.334755 17.7513 4.36286M0.839898 4.36286C0.839898 9.06048 17.7513 9.06048 17.7513 4.36286M0.839898 4.36286V15.6371C0.839898 20.3348 17.7513 20.3348 17.7513 15.6371V4.36286M0.839898 10C0.839898 14.6976 17.7513 14.6976 17.7513 10"
            stroke="currentColor"
            strokeWidth="1.6794"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "upload":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M10 12.7478V0.839628M15.4961 6.3357L10 0.839628L4.50393 6.3357M0.839877 11.8318V16.4118C0.839877 18.2439 1.75589 19.1599 3.58791 19.1599H16.4121C18.2441 19.1599 19.1601 18.2439 19.1601 16.4118V11.8318"
            stroke="currentColor"
            strokeWidth="1.67936"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "log":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M0.839981 8.14666C1.7516 -1.8811 19.0723 -1.8811 19.0723 9.96989C19.0723 19.9977 6.30967 21.8209 2.66321 15.4396M0.839981 3.58859V9.05828H6.30967M9.95613 4.5002V9.96989L13.6026 12.7047"
            stroke="currentColor"
            strokeWidth="1.67956"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "kamus-data":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M3.5 2.5H15.5C16.3284 2.5 17 3.17157 17 4V16C17 16.8284 16.3284 17.5 15.5 17.5H3.5C2.67157 17.5 2 16.8284 2 16V4C2 3.17157 2.67157 2.5 3.5 2.5ZM6 7H13M6 10.5H13M6 14H10"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "ai-mode":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M10 2L11.9 7.1L17 9L11.9 10.9L10 16L8.1 10.9L3 9L8.1 7.1L10 2ZM15.5 14L16.2 15.8L18 16.5L16.2 17.2L15.5 19L14.8 17.2L13 16.5L14.8 15.8L15.5 14Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "analytics":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M2 2V18H18M5.5 12.5L9.5 8.5L12.5 11L17.5 5M17.5 9V5H13.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "reviews":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M3 4C3 2.89543 3.89543 2 5 2H15C16.1046 2 17 2.89543 17 4V12C17 13.1046 16.1046 14 15 14H8L4 17.5V14H5C3.89543 14 3 13.1046 3 12V4Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "evaluation":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M9 11.5L11.5 14L17 7.5M17 10V15.5C17 16.6046 16.1046 17.5 15 17.5H4.5C3.39543 17.5 2.5 16.6046 2.5 15.5V5C2.5 3.89543 3.39543 3 4.5 3H12.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "recommendations":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M7.5 14.5H12.5M8 17.5H12M10 2.5C6.96243 2.5 4.5 4.96243 4.5 8C4.5 9.93 5.5 11.63 7 12.6V14.5H13V12.6C14.5 11.63 15.5 9.93 15.5 8C15.5 4.96243 13.0376 2.5 10 2.5Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "cs-queue":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M2 12V9.5C2 3.5 18 3.5 18 9.5M2 9.5H5.2V15.2H2.8C2.2 15.2 2 14.9 2 14.4V9.5ZM18 9.5V12M18 9.5H14.8V15.2H17.2C17.8 15.2 18 14.9 18 14.4V9.5ZM16.4 15.2C16.4 17.3 14.5 18.4 10.8 18.4"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
