export type Product = {
  id: number;
  name: string;
  productType: string;
  basePrice: number;
  dynamicPrice: number | null;
  stock: number;
  image?: string | null;
  imageUrls?: string[];
};
