export const PageContainer = ({ children, className = '' }) => {
  return (
    <div className={`page-container w-full px-4 md:px-8 py-6 ${className}`}>
      {children}
    </div>
  );
};
