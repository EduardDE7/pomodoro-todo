export const SectionCard = ({ children, className = '' }) => {
  return (
    <div className={`section-card w-full bg-base-200 shadow-xl rounded-2xl p-5 md:p-6 h-full ${className}`}>
      {children}
    </div>
  );
};
