export default function MarketplaceLayoutRenderer({ children, templateProps }) {
  const isBuilder = !!templateProps?.builder?.enabled;
  if (isBuilder) {
    return <div className="layout-engine marketplace-layout contents">{children}</div>;
  }
  return <div className="layout-engine marketplace-layout min-h-dvh">{children}</div>;
}
