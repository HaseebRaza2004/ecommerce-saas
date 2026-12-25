export function Card({ muted = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-ui border ${muted ? "sf-surface-muted" : "sf-surface"} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};