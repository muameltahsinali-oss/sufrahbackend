export default function MarketplaceLayoutRenderer({ children, templateProps }) {
  // Marketplace layout focuses on dense discovery
  return (
    <div className="layout-engine marketplace-layout">
      {children}
    </div>
  );
}
