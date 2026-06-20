export default function AppLayoutRenderer({ children, templateProps }) {
  const isBuilder = !!templateProps?.builder?.enabled;
  const heightClass = isBuilder
    ? "h-[760px] min-h-[760px] max-h-[760px]"
    : "h-[100dvh] max-h-[100dvh]";

  return (
    <div className={`layout-engine app-layout flex ${heightClass} flex-col overflow-hidden`}>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
