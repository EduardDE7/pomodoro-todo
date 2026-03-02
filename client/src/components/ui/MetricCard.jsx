export const MetricCard = ({ title, value, accent = '', children, className = '' }) => {
  return (
    <div className={`metric-card card bg-base-100 shadow-xl ${className}`}>
      <div className="card-body items-center text-center">
        <h3 className={`card-title text-lg ${accent}`}>{title}</h3>
        {value && <p className="text-4xl font-bold">{value}</p>}
        {children}
      </div>
    </div>
  );
};
