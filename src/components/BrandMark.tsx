export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#171D1A" />
      <path d="M14 18H36V32H24V48H14V18Z" stroke="#F4F0E8" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M36 18H50V46H32V32" stroke="#CCBDA7" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M24 32L36 22V36L24 46V32Z" fill="#B76E52" fillOpacity="0.9" />
      <circle cx="43" cy="25" r="2.2" fill="#F4F0E8" />
    </svg>
  )
}
