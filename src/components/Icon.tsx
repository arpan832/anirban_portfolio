import type { SVGProps } from 'react'

const paths = {
  'arrow-up-right': <path d="M5.5 18.5 18.5 5.5M8 5.5h10.5V16" />,
  'arrow-down': <path d="M12 4v16M5.5 13.5 12 20l6.5-6.5" />,
  'arrow-left': <path d="M19.5 12H4.5M10.5 5.5 4 12l6.5 6.5" />,
  'arrow-right': <path d="M4.5 12h15M13.5 5.5 20 12l-6.5 6.5" />,
  'arrow-up': <path d="M12 20V4M5.5 10.5 12 4l6.5 6.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  expand: <path d="M9 3.5H3.5V9M15 20.5h5.5V15M20.5 9V3.5H15M3.5 15v5.5H9" />,
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.3" />
      <path d="m4.2 6.6 7.8 5.9 7.8-5.9" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.7 7.4l-4.3 1.1 1.1-4.2a8.5 8.5 0 1 1 15.9-4.3Z" />
      <path d="M8.9 11.8h.01M12 11.8h.01M15.1 11.8h.01" />
    </>
  ),
  'sound-on': (
    <>
      <path d="M4 9.4h3.1L11.8 5.6v12.8L7.1 14.6H4z" />
      <path d="M15.3 9.4a3.6 3.6 0 0 1 0 5.2" />
      <path d="M17.8 7a7 7 0 0 1 0 10" />
    </>
  ),
  'sound-off': (
    <>
      <path d="M4 9.4h3.1L11.8 5.6v12.8L7.1 14.6H4z" />
      <path d="m15.6 9.7 4.8 4.6M20.4 9.7l-4.8 4.6" />
    </>
  ),
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path d="M7 4.5 19.5 12 7 19.5Z" />,
  'chevron-left': <path d="M15 5 8 12l7 7" />,
  'chevron-right': <path d="m9 5 7 7-7 7" />,
} as const

export type IconName = keyof typeof paths

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName
  size?: number
}

export const Icon = ({ name, size = 16, ...props }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    {paths[name]}
  </svg>
)
