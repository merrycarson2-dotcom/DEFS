/**
 * مدل پیکربندی گزارش‌های Stimulsoft
 * این مدل برای ساخت گزارش‌های پویا استفاده می‌شود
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
