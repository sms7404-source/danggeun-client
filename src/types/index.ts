export interface User {
  id: string;
  nickname: string;
  profileImage: string | null;
  regionId: number | null;
  mannerTemp: string;
  createdAt: string;
}

export interface Region {
  id: number;
  name: string;
  fullName: string;
}

export interface Category {
  id: number;
  name: string;
  sortOrder: number;
}

export interface PriceOffer {
  id: number;
  productId: number;
  buyerId: string;
  sellerId: string;
  chatRoomId: number;
  messageId: number | null;
  offerPrice: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  respondedAt: string | null;
}

export interface Product {
  id: number;
  sellerId: string;
  title: string;
  description: string | null;
  price: number | null;
  isFree: boolean;
  categoryId: number | null;
  status: string;
  regionId: number | null;
  locationText: string | null;
  allowOffer: boolean;
  viewCount: number;
  createdAt: string;
  bumpedAt: string;
  thumbnailUrl?: string;
  regionName?: string;
  likeCount?: number;
  chatCount?: number;
}
