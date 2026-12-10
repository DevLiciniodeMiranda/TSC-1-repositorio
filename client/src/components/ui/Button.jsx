export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`nl-btn nl-btn--${variant} nl-btn--${size} ${className}`.trim()}
      {...props}
    >
      {loading && <span className="nl-btn-spinner" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
