/**
 * مدل داده برای اموال تخویلی
 * نمایش‌دهنده یک دارایی با تمام جزئیات آن
 */
export interface Asset {
  id: string;
  code: string; // کد یکتا اموال
  name: string; // نام اموال
  description: string; // توضیحات
  type: AssetType;
  quantity: number;
  unit: string; // واحد شمارش
  acquireDate: Date; // تاریخ تحویل
  acquireDateShamsi: string; // تاریخ شمسی (YYYY/MM/DD)
  location: string; // مکان نگهداری (کد انبار)
  status: AssetStatus;
  custodian: string; // نام سپردگیر
  custodianCode: string; // کد سپردگیر
  value: number; // ارزش ریالی
  notes: string;
  lastModifiedDate: Date;
  lastModifiedDateShamsi: string;
  createdDate: Date;
  createdDateShamsi: string;
}

/**
 * انواع اموال
 */
export enum AssetType {
  EQUIPMENT = 'equipment', // تجهیزات
  FURNITURE = 'furniture', // اثاثیه
  VEHICLE = 'vehicle', // خودرو
  CONSUMABLE = 'consumable', // مصرفی
  IT = 'it', // IT و کامپیوتر
  OTHER = 'other' // سایر
}

/**
 * وضعیت اموال
 */
export enum AssetStatus {
  ACTIVE = 'active', // فعال
  DAMAGED = 'damaged', // آسیب‌دیده
  LOST = 'lost', // گم‌شده
  DISPOSED = 'disposed', // معدوم‌شده
  RETURNED = 'returned' // بازگردانده‌شده
}

/**
 * Interface برای فیلتری و جستجو
 */
export interface AssetFilter {
  search?: string; // جستجو در نام، کد، سپردگیر
  type?: AssetType;
  status?: AssetStatus;
  location?: string;
  custodian?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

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

/**
 * مدل پیکربندی گزارش‌های Stimulsoft
 */
export interface ReportConfig {
  id: string;
  name: string; // نام گزارش
  title: string; // عنوان نمایش در گزارش
  description: string;
  type: ReportType;
  dataSource: string; // نام Source داده
  columns: ReportColumn[]; // ستون‌های نمایش
  filters: ReportFilter[]; // فیلترهای پیش‌فرض
  groupBy?: string; // گروه‌بندی براساس فیلد
  sortBy?: string; // مرتب‌سازی براساس فیلد
  sortDirection?: 'asc' | 'desc';
  isActive: boolean;
  createdDate: Date;
  modifiedDate: Date;
}

/**
 * انواع گزارش
 */
export enum ReportType {
  ASSET_LIST = 'assetList', // لیست اموال
  INVENTORY_SUMMARY = 'inventorySummary', // خلاصه انبار
  ASSET_BY_TYPE = 'assetByType', // اموال براساس نوع
  ASSET_BY_STATUS = 'assetByStatus', // اموال براساس وضعیت
  ASSET_BY_CUSTODIAN = 'assetByCustodian', // اموال براساس سپردگیر
  ASSET_VALUE_REPORT = 'assetValueReport' // گزارش ارزشی
}

/**
 * تعریف ستون در گزارش
 */
export interface ReportColumn {
  fieldName: string; // نام فیلد مدل
  title: string; // عنوان ستون
  width?: number; // عرض ستون
  visible: boolean; // نمایش یا عدم نمایش
  format?: string; // فرمت نمایش (برای تاریخ، عدد، پول)
  sortable?: boolean;
  filterable?: boolean;
}

/**
 * فیلتر پیش‌فرض در گزارش
 */
export interface ReportFilter {
  fieldName: string;
  operator: 'equal' | 'contains' | 'startsWith' | 'greater' | 'less' | 'between';
  value: any;
  value2?: any; // برای between
}

/**
 * تنظیمات نمایش گزارش
 */
export interface ReportDisplayConfig {
  showHeader: boolean;
  showFooter: boolean;
  showPageNumbers: boolean;
  paperSize: 'A4' | 'A3' | 'Letter';
  orientation: 'portrait' | 'landscape';
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
}
