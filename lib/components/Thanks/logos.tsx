export type StackName =
  | "WordPress"
  | "MySQL"
  | "Tailwind CSS"
  | "React"
  | "TypeScript"
  | "PHP"
  | "Symfony"
  | "Next.js";

/** Renders an inline 24x24 vector logo mark inside the Thanks badge SVG. */
export function StackLogo({ name, bg }: { name: StackName; bg: string }) {
  switch (name) {
    case "WordPress":
      return (
        <>
          <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M5.6 9.2h2.7M10.4 9.2h2.6M6.9 9.2l2.9 8.2 2.1-5.6 2.1 5.6 2.6-7.6c.4-1.1-.2-2-.9-2.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );

    case "MySQL":
      return (
        <path
          fill="currentColor"
          d="M3.5 14.8C4.2 11.2 6.2 8.8 8.8 8.2L9.6 5.6C11.2 6.2 12 7.6 12.4 8.6C14.8 9.8 16.4 13.2 18.8 14.8L20.8 13.8L19.8 15.6L21.2 17.2L18.6 16.2C15.5 15.8 13.6 13.6 12.2 11.8C10.8 10.1 8.8 10.2 7.2 11.8C6.1 12.9 5.6 14 5.4 14.8C4.6 15.1 3.9 15.1 3.5 14.8Z"
        />
      );

    case "Tailwind CSS":
      return (
        <path
          fill="currentColor"
          d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.84 14.52 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.16 14.48 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.91 1.35C8.39 16.84 9.52 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C10.61 13.16 9.48 12 7 12Z"
        />
      );

    case "React":
      return (
        <>
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="currentColor" strokeWidth="1.45" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.45"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.45"
            transform="rotate(120 12 12)"
          />
        </>
      );

    case "TypeScript":
      return (
        <>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="currentColor" />
          <path
            d="M7.5 13.2h5.2M10.1 13.2v5.8"
            fill="none"
            stroke={bg}
            strokeWidth="1.9"
            strokeLinecap="square"
          />
          <path
            d="M18.3 14.3c0-.9-.7-1.3-1.6-1.3-.9 0-1.6.4-1.6 1.2 0 .8.6 1.1 1.6 1.4 1.1.3 1.8.7 1.8 1.7 0 1-.8 1.6-2 1.6-1 0-1.8-.4-2-1.2"
            fill="none"
            stroke={bg}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      );

    case "PHP":
      return (
        <>
          <ellipse cx="12" cy="12" rx="10.5" ry="6.2" fill="currentColor" />
          <path
            d="M5.6 15.2V10h1.6a1.5 1.5 0 0 1 0 3H5.6M10.4 8.4v4.6M10.4 10.6c.4-.7 1.1-.9 1.7-.7.6.2.9.7.9 1.5V13M15 15.2V10h1.6a1.5 1.5 0 0 1 0 3H15"
            fill="none"
            stroke={bg}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );

    case "Symfony":
      return (
        <>
          <circle cx="12" cy="12" r="9.5" fill="currentColor" />
          <path
            d="M15.6 8.3c-.6-.6-1.6-.7-2.4-.2-1 .6-1.4 1.8-1.5 3.3-.2 2-.6 3.7-1.9 4.5-.8.5-1.9.4-2.5-.2M8.8 11.4c1.3-.9 3.6-.5 5.4.1"
            fill="none"
            stroke={bg}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </>
      );

    case "Next.js":
      return (
        <>
          <circle cx="12" cy="12" r="9.5" fill="currentColor" />
          <path
            d="M8.8 15.8V8.4L16.8 18.6M15.2 8.4V13"
            fill="none"
            stroke={bg}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
  }
}
