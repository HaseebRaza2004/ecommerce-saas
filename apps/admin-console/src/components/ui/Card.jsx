export function Card({ children, className = "", padded = true }) {
  return (
    <section
      className={`rounded-2xl border border-line bg-surface shadow-card transition-colors ${padded ? "p-5" : ""} ${className}`}
    >
      {children}
    </section>
  );
};