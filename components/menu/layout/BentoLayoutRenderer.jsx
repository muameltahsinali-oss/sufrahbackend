export default function BentoLayoutRenderer({ children, templateProps }) {
  return (
    <div className="layout-engine bento-layout">
      {children}
    </div>
  );
}
