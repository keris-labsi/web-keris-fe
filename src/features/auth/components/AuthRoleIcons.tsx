import type { RoleId } from "../types";

export function AuthRoleIcon({
  roleId,
  className,
}: {
  roleId: RoleId;
  className?: string;
}) {
  if (roleId === "analyst-pm") {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 21 21"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M0.838994 0.838994V20.161H20.161M4.7034 13.3983L9.5339 8.5678L13.3983 11.4661L20.161 3.7373M20.161 8.5678V3.7373H15.3305"
          stroke="currentColor"
          strokeWidth="1.67796"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (roleId === "customer-service") {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 21 21"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M0.838994 12.4322V9.5339M0.838994 9.5339C0.838994 -2.05931 20.161 -2.05931 20.161 9.5339M0.838994 9.5339H4.7034V16.2966H1.8051C1.16103 16.2966 0.838994 15.9746 0.838994 15.3305V9.5339ZM20.161 9.5339V12.4322M20.161 9.5339H16.2966V16.2966H19.1949C19.839 16.2966 20.161 15.9746 20.161 15.3305V9.5339ZM18.2288 16.2966C18.2288 18.8729 15.9746 20.161 11.4661 20.161"
          stroke="currentColor"
          strokeWidth="1.67796"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="21"
      viewBox="0 0 20 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0.838932 4.55477C0.838932 -0.399596 18.6746 -0.399596 18.6746 4.55477M0.838932 4.55477C0.838932 9.50913 18.6746 9.50913 18.6746 4.55477M0.838932 4.55477V16.4452C0.838932 21.3996 18.6746 21.3996 18.6746 16.4452V4.55477M0.838932 10.5C0.838932 15.4544 18.6746 15.4544 18.6746 10.5"
        stroke="currentColor"
        strokeWidth="1.67796"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      width="10"
      height="8"
      viewBox="0 0 12 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0.849796 4.64468L4.64468 8.43957L11.1502 0.849796"
        stroke="currentColor"
        strokeWidth="1.69957"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
