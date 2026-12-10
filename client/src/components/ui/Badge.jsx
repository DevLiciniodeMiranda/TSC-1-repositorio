export function Badge({ children, variant = 'neutral' }) {
  return <span className={`nl-badge nl-badge--${variant}`}>{children}</span>;
}
