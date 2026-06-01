export default function StoryLayoutRenderer({ children, templateProps }) {
  // Story layout is full-screen paginated cards
  const isBuilder = Boolean(templateProps?.builder);
  const layoutClasses = isBuilder 
    ? "relative w-full h-full bg-black text-white overflow-hidden flex flex-col"
    : "fixed inset-0 w-full h-full bg-black text-white overflow-hidden flex flex-col z-50";

  return (
    <div className={`layout-engine story-layout ${layoutClasses}`}>
      {children}
    </div>
  );
}
