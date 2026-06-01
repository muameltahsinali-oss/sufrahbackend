export default function FeedLayoutRenderer({ children, templateProps }) {
  // Feed layout is the classic top-down scrolling menu
  return (
    <div className="layout-engine feed-layout">
      {children}
    </div>
  );
}
