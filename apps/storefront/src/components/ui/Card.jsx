export function Card({ muted = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-ui border border-border-subtle ${muted ? "bg-surface-muted" : "bg-surface"} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};