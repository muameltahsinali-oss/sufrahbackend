export const GENERIC_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&h=800&q=80";

const JUICE_IMAGE =
  "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&h=800&q=80";

export const CATEGORY_FALLBACKS = [
  {
    keys: ["burger", "burgers", "برجر", "سندويش", "sandwich"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pizza", "بيتزا"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["grill", "grills", "kebab", "shawarma", "مشاوي", "شاورما", "كباب", "لحم"],
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: [
      "drink",
      "drinks",
      "juice",
      "juices",
      "coffee",
      "مشروبات",
      "عصير",
      "عصائر",
      "العصائر",
      "عصائر طبيعية",
      "قهوة",
      "شاي",
      "tea",
      "smoothie",
      "سموذي",
    ],
    url: JUICE_IMAGE,
  },
  {
    keys: ["dessert", "desserts", "cake", "sweet", "حلويات", "كيك", "حلى"],
    url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["salad", "سلطات", "سلطة"],
    url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pasta", "معكرونة", "مكرونة"],
    url: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["rice", "أرز", "رز", "برياني", "برياني"],
    url: "https://images.unsplash.com/photo-1604908554027-4f6a7f6b3fb2?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["fries", "بطاطا", "potato"],
    url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["breakfast", "فطور", "بيض", "egg"],
    url: "https://images.unsplash.com/photo-1481931715705-36f8e3118594?auto=format&fit=crop&w=800&h=800&q=80",
  },
];

export const ITEM_KEYWORD_FALLBACKS = [
  {
    keys: ["burger", "برجر"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["cheese", "جبن", "cheeseburger"],
    url: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["bbq", "smash", "دبل"],
    url: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["cola", "كولا", "soda", "pepsi"],
    url: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=800&q=80",
  },
  {
    keys: ["coffee", "قهوة", "latte", "espresso"],
    url: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80",
  },
  {
    keys: ["lemon", "mint", "ليمون", "نعناع"],
    url: JUICE_IMAGE,
  },
  {
    keys: ["pineapple", "اناناس", "أناناس"],
    url: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["orange", "برتقال"],
    url: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["watermelon", "بطيخ"],
    url: "https://images.unsplash.com/photo-1595475207225-428b62bda831?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["strawberry", "فراولة", "فراوله"],
    url: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["mango", "مانجو"],
    url: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["apple", "تفاح"],
    url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["coconut", "جوز", "هند"],
    url: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pomegranate", "رمان"],
    url: "https://images.unsplash.com/photo-1615485500507-68fe5c8f7c85?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["grape", "عنب"],
    url: "https://images.unsplash.com/photo-1537640538964-79f369143f8f?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["kiwi", "كيوي"],
    url: "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["banana", "موز"],
    url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["carrot", "جزر"],
    url: "https://images.unsplash.com/photo-1598170845058-32b9d6ade563?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["shawarma", "شاورما"],
    url: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["pizza", "بيتزا"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["fries", "بطاطا"],
    url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&h=800&q=80",
  },
  {
    keys: ["slider", "sliders"],
    url: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&h=800&q=80",
  },
];

const AR_TO_EN_HINTS = [
  ["برجر", "burger"],
  ["بيتزا", "pizza"],
  ["شاورما", "shawarma"],
  ["مشاوي", "grilled meat"],
  ["كباب", "kebab"],
  ["فلافل", "falafel"],
  ["حمص", "hummus"],
  ["سلطة", "salad"],
  ["عصير", "juice"],
  ["عصائر", "juice"],
  ["العصائر", "juice"],
  ["قهوة", "coffee"],
  ["شاي", "tea"],
  ["كولا", "cola"],
  ["بطاطا", "fries"],
  ["أرز", "rice"],
  ["رز", "rice"],
  ["دجاج", "chicken"],
  ["لحم", "beef"],
  ["سمك", "fish"],
  ["كيك", "cake"],
  ["حلويات", "dessert"],
  ["معكرونة", "pasta"],
  ["سندويش", "sandwich"],
  ["فطور", "breakfast"],
  ["اناناس", "pineapple"],
  ["أناناس", "pineapple"],
  ["برتقال", "orange"],
  ["بطيخ", "watermelon"],
  ["فراولة", "strawberry"],
  ["مانجو", "mango"],
  ["تفاح", "apple"],
  ["رمان", "pomegranate"],
  ["موز", "banana"],
];

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function hasLatinChars(value) {
  return /[a-z]/i.test(String(value || ""));
}

function translateHints(text) {
  const source = cleanText(text).toLowerCase();
  if (!source) return "";
  const parts = [];
  for (const [ar, en] of AR_TO_EN_HINTS) {
    if (source.includes(ar)) parts.push(en);
  }
  if (hasLatinChars(source)) parts.push(source);
  return parts.join(" ").trim();
}

function matchFallback(list, ...values) {
  const haystack = values
    .map((value) => cleanText(value).toLowerCase())
    .filter(Boolean)
    .join(" ");
  if (!haystack) return null;
  for (const entry of list) {
    if (entry.keys.some((key) => haystack.includes(String(key).toLowerCase()))) {
      return entry.url;
    }
  }
  return null;
}

export function buildPlaceholderSearchQuery(itemName, categoryName = "") {
  const item = cleanText(itemName);
  const category = cleanText(categoryName);
  const translated = translateHints(`${item} ${category}`);
  if (translated) return `${translated} food`;
  if (hasLatinChars(item)) return `${item} food`;
  if (hasLatinChars(category)) return `${category} food`;
  return "restaurant food dish";
}

export function resolveStaticPlaceholderImage(itemName, categoryName = "") {
  return (
    matchFallback(ITEM_KEYWORD_FALLBACKS, itemName, categoryName) ||
    matchFallback(CATEGORY_FALLBACKS, categoryName, itemName) ||
    GENERIC_FOOD_IMAGE
  );
}
