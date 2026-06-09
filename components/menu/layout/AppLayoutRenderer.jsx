export default function AppLayoutRenderer({ children, templateProps }) {
  // App layout manages complex multi-view state and app-like transitions
  return (
    <div className="layout-engine app-layout min-h-[100dvh]">
      {children}
    </div>
  );
}
