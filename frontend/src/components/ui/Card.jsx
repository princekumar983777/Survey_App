const Card = ({ className = '', children, ...props }) => (
  <div
    className={`rounded-xl2 border border-ink-100 bg-white p-5 shadow-soft dark:border-ink-600 dark:bg-ink-700 ${className}`}
    {...props}
  >
    {children}
  </div>
);

export default Card;
