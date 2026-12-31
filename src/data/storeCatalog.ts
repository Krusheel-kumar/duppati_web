import { Product } from "@/data/products";

export interface StoreCategoryTab {
  id: string;
  label: string;
}

export interface StoreCategoryRecord {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  coverImage?: string;
  presetSizes: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface ProductVariant {
  size: string;
  price: number;
  originalPrice: number;
  stockQty: number;
  inStock?: boolean;
}

export const STORE_CATEGORY_TABS: StoreCategoryTab[] = [
  { id: "all", label: "All Creations" },
  { id: "bed-sheets", label: "Bed Sheets" },
  { id: "mal-dohars", label: "Mal Dohars" },
  { id: "dohars", label: "Dohars" },
  { id: "quilts", label: "Quilts" },
  { id: "kalamkari-toranals", label: "Kalamkari Toranals" },
  { id: "tissue-holders", label: "Tissue Holders" },
  { id: "frames", label: "Frames" },
  { id: "block-print-books", label: "Block Print Books" },
];

export interface StoreProduct extends Product {
  storeCategory: string;
  sizes: string[];
  variants?: ProductVariant[];
  imagePosition?: string;
}

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "st-bed-01",
    storeCategory: "bed-sheets",
    name: "Marigold Haveli Block-Print Bedsheet",
    tagline: "Sunlit Jaipur floral percale with 2 matching pillow shams",
    department: "bed_sanctuary",
    departmentLabel: "Bed Sheets",
    subcategory: "Bed Sheets",
    category: "bed-sheets",
    categoryLabel: "Bed Sheets",
    price: 2199,
    originalPrice: 2899,
    discountPercent: 24,
    rating: 4.9,
    reviewsCount: 142,
    craft: "Sanganeri Handblock",
    fabric: "400 TC Organic Cotton",
    dimensions: "King 108 x 108 in",
    inStock: true,
    isBestseller: true,
    badge: "Bestseller",
    images: [
      "/assets/bedsheets/warm-floral-bedding.png",
      "/assets/bedsheets/floral-linen-bedroom.png",
    ],
    colors: [
      { name: "Marigold Ochre", hex: "#D49B35" },
      { name: "Sandstone Cream", hex: "#E7DAC6" },
    ],
    sizes: ["Queen (90×108 in)", "King (108×108 in)", "Super King"],
    description:
      "Hand-stamped by master artisans in Sanganer using natural botanical dyes on breathable 400 thread count combed organic cotton.",
    details: [
      "100% Pure Organic Cotton Percale (400 TC)",
      "Includes 1 Bedsheet + 2 Standard Pillow Covers",
      "Pre-washed for zero shrinkage & lasting color",
      "Gentle machine wash cold, dry in shade",
    ],
  },
  {
    id: "st-bed-02",
    storeCategory: "bed-sheets",
    name: "Rosewood Bagru Botanical Bedsheet",
    tagline: "Crisp ivory cotton with hand-carved rose motif borders",
    department: "bed_sanctuary",
    departmentLabel: "Bed Sheets",
    subcategory: "Bed Sheets",
    category: "bed-sheets",
    categoryLabel: "Bed Sheets",
    price: 1899,
    originalPrice: 2499,
    discountPercent: 24,
    rating: 4.8,
    reviewsCount: 96,
    craft: "Bagru Woodblock",
    fabric: "350 TC Pure Cotton",
    dimensions: "Queen 90 x 108 in",
    inStock: true,
    isNew: true,
    badge: "New Arrival",
    images: [
      "/assets/bedsheets/floral-cream-collage.png",
      "/assets/bedsheets/floral-linen-bedroom.png",
    ],
    colors: [
      { name: "Crimson Rose", hex: "#9E2A3B" },
      { name: "Sage Leaf", hex: "#6B8068" },
    ],
    sizes: ["Single (60×90 in)", "Queen (90×108 in)", "King (108×108 in)"],
    description:
      "Crisp, cool-to-the-touch cotton sheeting featuring traditional Bagru floral motifs and mitered contrast borders.",
    details: [
      "350 TC Breathable Combed Cotton",
      "AZO-free botanical pigments",
      "Includes 2 coordinated pillow shams",
    ],
  },
  {
    id: "st-mal-01",
    storeCategory: "mal-dohars",
    name: "Indigo Cloud Pure Mal Dohar",
    tagline: "Whisper-soft triple-layer mulmul with hand-piped border",
    department: "bed_sanctuary",
    departmentLabel: "Mal Dohars",
    subcategory: "Mal Dohars",
    category: "mal-dohars",
    categoryLabel: "Mal Dohars",
    price: 2699,
    originalPrice: 3499,
    discountPercent: 23,
    rating: 4.9,
    reviewsCount: 184,
    craft: "Jaipur Mulmul Craft",
    fabric: "100% Combed Mulmul",
    dimensions: "Double 90 x 108 in",
    inStock: true,
    isBestseller: true,
    badge: "Cloud Soft",
    images: [
      "/assets/hero/jaipur-chic-bedroom.png",
      "/assets/heroimages/Sunlit mul dohars in a nursery-2.png",
    ],
    colors: [
      { name: "Indigo Mist", hex: "#4E6B85" },
      { name: "Ivory Petal", hex: "#EFE7DA" },
    ],
    sizes: ["Single (60×90 in)", "Double (90×108 in)"],
    description:
      "Three ultra-fine layers of breathable Jaipur mulmul cotton, softening naturally with every wash for effortless summer sleep.",
    details: [
      "3-Layer 100% Pure Combed Mulmul",
      "Reversible handblock-printed faces",
      "Finished with contrast cotton piping",
    ],
  },
  {
    id: "st-mal-02",
    storeCategory: "mal-dohars",
    name: "Nursery Breeze Baby Mal Dohar",
    tagline: "Hypoallergenic organic mulmul for delicate infant skin",
    department: "kids_atelier",
    departmentLabel: "Mal Dohars",
    subcategory: "Mal Dohars",
    category: "mal-dohars",
    categoryLabel: "Mal Dohars",
    price: 1599,
    originalPrice: 1999,
    discountPercent: 20,
    rating: 5.0,
    reviewsCount: 74,
    craft: "Organic Mulmul",
    fabric: "3-Layer Baby Mulmul",
    dimensions: "Baby 45 x 60 in",
    inStock: true,
    badge: "Baby Safe",
    images: [
      "/assets/kids/baby_dohars.png",
      "/assets/heroimages/Sunlit mul dohars in a nursery-2.png",
    ],
    colors: [
      { name: "Sky Blue", hex: "#7692A8" },
      { name: "Warm Sand", hex: "#DCCBB6" },
    ],
    sizes: ["Crib (45×60 in)", "Toddler (60×90 in)"],
    description:
      "Zero synthetic fibers—pure carded cotton mulmul gently hand-printed with non-toxic botanical dyes for nurseries.",
    details: [
      "100% Hypoallergenic Organic Mulmul",
      "Featherlight & breathable for AC or fan rooms",
      "Softens with every wash",
    ],
  },
  {
    id: "st-doh-01",
    storeCategory: "dohars",
    name: "Neelkamal Reversible Cotton Dohar",
    tagline: "Classic 3-layer Jaipur summer cover with flannel core",
    department: "bed_sanctuary",
    departmentLabel: "Dohars",
    subcategory: "Dohars",
    category: "dohars",
    categoryLabel: "Dohars",
    price: 2499,
    originalPrice: 3199,
    discountPercent: 22,
    rating: 4.8,
    reviewsCount: 118,
    craft: "Jaipur Block Print",
    fabric: "Pure Cotton + Flannel",
    dimensions: "Double 90 x 108 in",
    inStock: true,
    isBestseller: true,
    badge: "Bestseller",
    images: [
      "/assets/duppatis/blue-green-floral-print.png",
      "/assets/bedcovers/blue-collection.png",
    ],
    colors: [
      { name: "Peacock Blue", hex: "#2F6676" },
      { name: "Mint Sage", hex: "#799B8E" },
    ],
    sizes: ["Single (60×90 in)", "Double (90×108 in)"],
    description:
      "Engineered for Indian summers—an inner cotton flannel layer sandwiched between two crisp handblock-printed sheeting layers.",
    details: [
      "3-Layer Cotton Construction",
      "Reversible dual-print styling",
      "Hand-stitched striped border",
    ],
  },
  {
    id: "st-qlt-01",
    storeCategory: "quilts",
    name: "Olive Pomegranate Hand-Tagai Quilt",
    tagline: "Heirloom Jaipur razai filled with pure carded cotton wool",
    department: "bed_sanctuary",
    departmentLabel: "Quilts",
    subcategory: "Quilts",
    category: "quilts",
    categoryLabel: "Quilts",
    price: 3999,
    originalPrice: 4999,
    discountPercent: 20,
    rating: 4.9,
    reviewsCount: 165,
    craft: "Hand-Tagai Quilting",
    fabric: "Organic Cotton + Cotton Fill",
    dimensions: "King 90 x 108 in",
    inStock: true,
    isBestseller: true,
    badge: "Heirloom",
    images: [
      "/assets/bedcovers/forest-green-suite.png",
      "/assets/bedcovers/charcoal-floral-montage.png",
    ],
    colors: [
      { name: "Olive Pomegranate", hex: "#5A6B47" },
      { name: "Charcoal Indigo", hex: "#353A42" },
    ],
    sizes: ["Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"],
    description:
      "Traditional Jaipur razai filled with airy carded natural cotton and hand-tacked (tagai) by women artisans for even warmth.",
    details: [
      "100% Natural Carded Cotton Filling",
      "Hand-tacked tagai stitches prevent clumping",
      "Reversible olive border finish",
    ],
  },
  {
    id: "st-qlt-02",
    storeCategory: "quilts",
    name: "Royal Indigo Geometric Kantha Quilt",
    tagline: "Reversible hand-stitched cotton bedspread & winter quilt",
    department: "bed_sanctuary",
    departmentLabel: "Quilts",
    subcategory: "Quilts",
    category: "quilts",
    categoryLabel: "Quilts",
    price: 4299,
    originalPrice: 5499,
    discountPercent: 22,
    rating: 4.9,
    reviewsCount: 89,
    craft: "Kantha + Block Print",
    fabric: "100% Handloom Cotton",
    dimensions: "King 108 x 108 in",
    inStock: true,
    images: [
      "/assets/bedcovers/royal-blue-geometric.png",
      "/assets/bedcovers/charcoal-bedspread.png",
    ],
    colors: [
      { name: "Royal Indigo", hex: "#233C63" },
      { name: "Deep Charcoal", hex: "#29251F" },
    ],
    sizes: ["Queen (90×108 in)", "King (108×108 in)"],
    description:
      "Rich indigo handblock geometry paired with running Kantha quilting stitches for all-season luxury.",
    details: [
      "All-season medium weight warmth",
      "Doubles as a luxury bedspread",
      "Artisan hand-finished edges",
    ],
  },
  {
    id: "st-kal-01",
    storeCategory: "kalamkari-toranals",
    name: "Auspicious Peacock Kalamkari Toranal",
    tagline: "Hand-painted narrative doorway hanging with festive borders",
    department: "wall_decor",
    departmentLabel: "Kalamkari Toranals",
    subcategory: "Kalamkari Toranals",
    category: "kalamkari-toranals",
    categoryLabel: "Kalamkari Toranals",
    price: 1299,
    originalPrice: 1699,
    discountPercent: 24,
    rating: 4.9,
    reviewsCount: 62,
    craft: "Srikalahasti Kalamkari",
    fabric: "Handspun Cotton",
    dimensions: "36 in / 42 in Doorway",
    inStock: true,
    isNew: true,
    badge: "Festive Pick",
    imagePosition: "object-[78%_center]",
    images: [
      "/assets/heroimages/Kalamkari welcome at a Jaipur doorway-6.png",
      "/assets/livingroom/living_door_curtains.png",
    ],
    colors: [
      { name: "Sindoor & Peacock", hex: "#9E2A2B" },
      { name: "Mustard Ochre", hex: "#C28A42" },
    ],
    sizes: ["Standard Door (36 in)", "Main Entrance (42 in)", "Double Door (54 in)"],
    description:
      "Celebrate timeless Indian thresholds with hand-crafted Kalamkari toranalu painted with natural vegetable and mineral pigments.",
    details: [
      "Authentic Kalamkari motif detailing",
      "Reinforced cotton loops for easy hanging",
      "Hand-embroidered scallop drops",
    ],
  },
  {
    id: "st-tis-01",
    storeCategory: "tissue-holders",
    name: "Sindoor Floral Quilted Tissue Holder",
    tagline: "Handblock-printed cotton tissue box cover for dining & vanity",
    department: "kitchen_dining",
    departmentLabel: "Tissue Holders",
    subcategory: "Tissue Holders",
    category: "tissue-holders",
    categoryLabel: "Tissue Holders",
    price: 599,
    originalPrice: 799,
    discountPercent: 25,
    rating: 4.8,
    reviewsCount: 112,
    craft: "Quilted Block Print",
    fabric: "Quilted Pure Cotton",
    dimensions: "9.5 x 5 x 3.5 in",
    inStock: true,
    badge: "Gift Favorite",
    imagePosition: "object-[76%_center]",
    images: [
      "/assets/heroimages/Botanical tissue holder on travertine-3.png",
      "/assets/kitchen/kitchen_clothnapkins.png",
    ],
    colors: [
      { name: "Sindoor Crimson", hex: "#B0252A" },
      { name: "Indigo Vine", hex: "#2E4765" },
    ],
    sizes: ["Standard Box", "Set of 2 (Gift Pack)"],
    description:
      "Add an effortless splash of Jaipur craft to your dining table, bedside, or car with our washable quilted tissue box covers.",
    details: [
      "Fits standard 100/200-pull tissue boxes",
      "Concealed Velcro base strap",
      "Machine washable quilted cotton",
    ],
  },
  {
    id: "st-frm-01",
    storeCategory: "frames",
    name: "Jaipur Arch Textile Wall Frame Set",
    tagline: "Handcrafted wooden frames showcasing Sanganeri block prints",
    department: "wall_decor",
    departmentLabel: "Frames",
    subcategory: "Frames",
    category: "frames",
    categoryLabel: "Frames",
    price: 1499,
    originalPrice: 1999,
    discountPercent: 25,
    rating: 4.9,
    reviewsCount: 48,
    craft: "Sheesham + Block Print",
    fabric: "Wood & Handloom Textile",
    dimensions: "12 x 16 in (Set / Single)",
    inStock: true,
    imagePosition: "object-[78%_center]",
    images: [
      "/assets/heroimages/Rajasthani textiles in elegant frames-5.png",
      "/assets/craft/artisan-stamp-craft.png",
    ],
    colors: [
      { name: "Teak & Indigo", hex: "#5C4033" },
      { name: "Olive & Terracotta", hex: "#6B7045" },
    ],
    sizes: ["Single Frame (12×16 in)", "Trio Gallery Set (3 Frames)"],
    description:
      "Original hand-stamped Sanganeri cotton textile panels mounted in seasoned hardwood frames with protective glass.",
    details: [
      "Seasoned teakwood finish frame",
      "Original handblock-printed cotton insert",
      "Ready-to-hang brass hook included",
    ],
  },
  {
    id: "st-bok-01",
    storeCategory: "block-print-books",
    name: "Sanganeri Lotus Block-Print Journal",
    tagline: "Cloth-bound keepsake notebook with handmade cotton rag pages",
    department: "wall_decor",
    departmentLabel: "Block Print Books",
    subcategory: "Block Print Books",
    category: "block-print-books",
    categoryLabel: "Block Print Books",
    price: 699,
    originalPrice: 899,
    discountPercent: 22,
    rating: 4.9,
    reviewsCount: 93,
    craft: "Hand-Bound Textile",
    fabric: "Block Print Cotton + Rag Paper",
    dimensions: "A5 (6 x 8.5 in) • 160 Pages",
    inStock: true,
    badge: "Artisan Craft",
    imagePosition: "object-[76%_center]",
    images: [
      "/assets/heroimages/Jaipur block-print journals, beautifully styled-8.png",
      "/assets/craft/blockprint-details.png",
    ],
    colors: [
      { name: "Mustard Lotus", hex: "#C89538" },
      { name: "Indigo & Rose", hex: "#2F4562" },
    ],
    sizes: ["A5 Single Journal", "Collector Trio Gift Box"],
    description:
      "Wrapped in hand-stamped Sanganeri cotton and filled with acid-free handmade Kagzi paper for writing, sketching, or gifting.",
    details: [
      "160 unruled handmade cotton-rag pages",
      "Lay-flat Smyth-sewn binding",
      "Ribbon bookmark & gift-ready wrap",
    ],
  },
];
