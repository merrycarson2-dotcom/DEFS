/**
 * مدل انبار و مکان‌های نگهداری
 */
export interface Inventory {
  id: string;
  code: string; // کد انبار
  name: string; // نام انبار
  location: string; // موقعیت جغرافیایی
  capacity: number; // ظرفیت
  currentUsage: number; // استفاده فعلی
  manager: string; // مسئول انبار
  notes: string;
}

/**
 * مدل برای جمع‌آوری اموال انبار
 */
export interface InventorySummary {
  inventoryId: string;
  inventoryName: string;
  totalAssets: number;
  activeAssets: number;
  damagedAssets: number;
  lostAssets: number;
  totalValue: number;
  lastUpdated: Date;
}
