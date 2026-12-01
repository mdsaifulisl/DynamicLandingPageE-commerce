export type CategoryType = 'clothing' | 'fruit' | 'other';

export interface Product {
  id: string;
  title: string;
  price: number;
  discountPrice?: number;
  categoryType: CategoryType;
  categoryLabel: string;
  image: string[];
  description: string;
  stock: number;
  sizes?: string[];       // শুধু clothing-এর জন্য
  colors?: string[];      // শুধু clothing-এর জন্য
  unitOptions?: string[]; // fruit বা অন্যান্য পণ্যের জন্য (যেমন '1 kg', '500 gm')
}

export interface SelectedAttributes {
  size?: string;
  color?: string;
  unit?: string;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  selectedAttributes: SelectedAttributes;
}