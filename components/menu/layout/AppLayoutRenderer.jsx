export default function AppLayoutRenderer({ children, templateProps }) {
  const isBuilder = !!templateProps?.builder?.enabled;
  if (isBuilder) {
    return <div className="layout-engine app-layout contents">{children}</div>;
  }
  return <div className="layout-engine app-layout min-h-dvh">{children}</div>;
}
