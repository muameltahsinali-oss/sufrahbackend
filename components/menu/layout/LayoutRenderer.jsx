import FeedLayoutRenderer from "./FeedLayoutRenderer";
import MagazineLayoutRenderer from "./MagazineLayoutRenderer";
import BentoLayoutRenderer from "./BentoLayoutRenderer";
import MarketplaceLayoutRenderer from "./MarketplaceLayoutRenderer";
import StoryLayoutRenderer from "./StoryLayoutRenderer";
import AppLayoutRenderer from "./AppLayoutRenderer";

export default function LayoutRenderer({ layoutType, templateProps, children }) {
  switch (layoutType) {
    case "magazine":
      return <MagazineLayoutRenderer templateProps={templateProps}>{children}</MagazineLayoutRenderer>;
    case "bento":
      return <BentoLayoutRenderer templateProps={templateProps}>{children}</BentoLayoutRenderer>;
    case "marketplace":
      return <MarketplaceLayoutRenderer templateProps={templateProps}>{children}</MarketplaceLayoutRenderer>;
    case "story":
      return <StoryLayoutRenderer templateProps={templateProps}>{children}</StoryLayoutRenderer>;
    case "app":
    case "showcase":
      return <AppLayoutRenderer templateProps={templateProps}>{children}</AppLayoutRenderer>;
    case "feed":
    default:
      return <FeedLayoutRenderer templateProps={templateProps}>{children}</FeedLayoutRenderer>;
  }
}
