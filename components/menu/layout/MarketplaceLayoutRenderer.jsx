export default function MarketplaceLayoutRenderer({ children, templateProps }) {
  const isBuilder = !!templateProps?.builder?.enabled;
  if (isBuilder) {
    return <div className="layout-engine marketplace-layout contents">{children}</div>;
  }
  return (
    <div className="layout-engine marketplace-layout h-[100dvh] max-h-[100dvh] overflow-hidden">
      {children}
    </div>
  );
}
