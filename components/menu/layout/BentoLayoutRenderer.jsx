export default function BentoLayoutRenderer({ children, templateProps }) {
  // Bento layout uses dynamic grid boxes
  return (
    <div className="layout-engine bento-layout">
      {children}
    </div>
  );
}
