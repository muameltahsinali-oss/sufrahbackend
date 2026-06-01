export default function StoryLayoutRenderer({ children, templateProps }) {
  // Story layout is full-screen paginated cards
  return (
    <div className="layout-engine story-layout fixed inset-0 w-full h-full bg-black text-white overflow-hidden flex flex-col z-50">
      {children}
    </div>
  );
}
