export default function BentoLayoutRenderer({ children, templateProps }) {
  return (
    <div className="layout-engine bento-layout min-h-full bg-[#fff8ef]">
      {children}
    </div>
  );
}
