import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0z" transform="translate(5, 2)"/>
      <path d="M12 2v2" transform="translate(5, 2)"/>
      <path d="m4.93 4.93 1.41 1.41" transform="translate(5, 2)"/>
      <path d="M2 12h2" transform="translate(5, 2)"/>
      <path d="m6.34 17.66-1.41-1.41" transform="translate(5, 2)"/>
      <path d="M3 16s2-2 5-2 5 2 5 2" />
      <path d="M14 16s2-2 5-2 5 2 5 2" />
    </svg>
  );
}
