export function Container({ children, className }) {
  return <div className={`w-full max-w-7xl mx-auto px-4 ${className || ""}`}>{children}</div>;
}

export function Stack({ children, className, spacing = "4" }) {
  return <div className={`flex flex-col space-y-${spacing} ${className || ""}`}>{children}</div>;
}

export function Grid({ children, className, cols = "1", md = "2", lg = "3" }) {
  return (
    <div className={`grid grid-cols-${cols} md:grid-cols-${md} lg:grid-cols-${lg} gap-4 ${className || ""}`}>
      {children}
    </div>
  );
}

// These are placeholders for the Experience Engine primitives
export const Carousel = ({ children }) => <div className="carousel">{children}</div>;
export const Bento = ({ children }) => <div className="bento-grid">{children}</div>;
export const Masonry = ({ children }) => <div className="masonry-layout">{children}</div>;
export const StoryRail = ({ children }) => <div className="story-rail">{children}</div>;
export const SplitLayout = ({ left, right }) => <div className="split-layout"><div>{left}</div><div>{right}</div></div>;
export const FloatingCards = ({ children }) => <div className="floating-cards">{children}</div>;
export const Tabs = ({ children }) => <div className="tabs-container">{children}</div>;
