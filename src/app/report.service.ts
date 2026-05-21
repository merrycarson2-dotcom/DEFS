import { Injectable } from '@angular/core';
import { ReportConfig, ReportColumn, ReportFilter, ReportType, ReportDisplayConfig, Asset, AssetStatus } from './models';
import { JalaaliService } from './jalaali.service';
import { AssetService } from './asset.service';

/**
 * سرویس مدیریت و ایجاد گزارش‌های Stimulsoft
 * بدون استفاده از فایل‌های MRT
 */
@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private reportConfigs: ReportConfig[] = [];
  private nextReportId = 1;

  constructor(
    private jalaali: JalaaliService,
    private assetService: AssetService
  ) {
    this.initializeDefaultReports();
  }

  /**
   * دریافت تمام گزارش‌های پیکربندی‌شده
   */
  getAllReports(): ReportConfig[] {
    return this.reportConfigs;
  }

  /**
   * دریافت گزارش براساس ID
   */
  getReport(id: string): ReportConfig | undefined {
    return this.reportConfigs.find(r => r.id === id);
  }

  /**
   * ایجاد گزارش جدید
   */
  createReport(config: Omit<ReportConfig, 'id' | 'createdDate' | 'modifiedDate'>): ReportConfig {
    const newReport: ReportConfig = {
      ...config,
      id: `RPT-${this.nextReportId++}`,
      createdDate: new Date(),
      modifiedDate: new Date()
    };
    this.reportConfigs.push(newReport);
    return newReport;
  }

  /**
   * بروزرسانی گزارش
   */
  updateReport(id: string, updates: Partial<ReportConfig>): ReportConfig | null {
    const index = this.reportConfigs.findIndex(r => r.id === id);
    if (index === -1) return null;

    const updated: ReportConfig = {
      ...this.reportConfigs[index],
      ...updates,
      id,
      modifiedDate: new Date()
    };

    this.reportConfigs[index] = updated;
    return updated;
  }

  /**
   * حذف گزارش
   */
  deleteReport(id: string): boolean {
    const index = this.reportConfigs.findIndex(r => r.id === id);
    if (index === -1) return false;
    this.reportConfigs.splice(index, 1);
    return true;
  }

  /**
   * دریافت داده‌های گزارش براساس پیکربندی
   * این متد داده‌های واقعی را برای گزارش فراهم می‌کند
   */
  getReportData(reportId: string): any[] {
    const report = this.getReport(reportId);
    if (!report) return [];

    const assets = this.assetService.getAssets()();

    let data = this.applyReportFilters(assets, report.filters);

    // اعمال فیلترهای کاستم
    if (report.groupBy) {
      data = this.groupData(data, report.groupBy);
    }

    // مرتب‌سازی
    if (report.sortBy) {
      data = this.sortData(data, report.sortBy, report.sortDirection || 'asc');
    }

    // انتخاب ستون‌های مرئی
    return this.selectColumns(data, report.columns);
  }

  /**
   * دریافت داده‌های گزارش برای Stimulsoft
   * فرمت مناسب برای کتابخانه Stimulsoft
   */
  getReportDataForStimulsoft(reportId: string): any {
    const data = this.getReportData(reportId);
    const report = this.getReport(reportId);

    if (!report) return null;

    return {
      reportName: report.name,
      title: report.title,
      timestamp: this.jalaali.formatDate(new Date()),
      data: data,
      columns: report.columns.filter(c => c.visible),
      totalCount: data.length,
      summary: this.calculateSummary(data, report.type)
    };
  }

  /**
   * اعمال فیلترها
   */
  private applyReportFilters(assets: Asset[], filters: ReportFilter[]): Asset[] {
    if (!filters || filters.length === 0) return assets;

    return assets.filter(asset => {
      return filters.every(filter => {
        const value = (asset as any)[filter.fieldName];

        switch (filter.operator) {
          case 'equal':
            return value === filter.value;
          case 'contains':
            return value?.toString().includes(filter.value);
          case 'startsWith':
            return value?.toString().startsWith(filter.value);
          case 'greater':
            return value > filter.value;
          case 'less':
            return value < filter.value;
          case 'between':
            return value >= filter.value && value <= filter.value2;
          default:
            return true;
        }
      });
    });
  }

  /**
   * گروه‌بندی داده‌ها
   */
  private groupData(data: any[], groupBy: string): any[] {
    const grouped = data.reduce((acc, item) => {
      const key = item[groupBy];
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    return Object.entries(grouped).map(([key, items]) => ({
      [groupBy]: key,
      items: items,
      count: (items as any[]).length
    }));
  }

  /**
   * مرتب‌سازی داده‌ها
   */
  private sortData(data: any[], sortBy: string, direction: 'asc' | 'desc'): any[] {
    return data.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];

      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  /**
   * انتخاب ستون‌های مرئی
   */
  private selectColumns(data: any[], columns: ReportColumn[]): any[] {
    const visibleFields = columns.filter(c => c.visible).map(c => c.fieldName);

    return data.map(item => {
      const result: any = {};
      visibleFields.forEach(field => {
        result[field] = item[field];
      });
      return result;
    });
  }

  /**
   * محاسبه خلاصه برای گزارش
   */
  private calculateSummary(data: any[], type: ReportType): any {
    switch (type) {
      case ReportType.ASSET_LIST:
        return { totalAssets: data.length };
      case ReportType.ASSET_VALUE_REPORT:
        const totalValue = data.reduce((sum, item) => sum + (item.value || 0), 0);
        return { totalValue, averageValue: totalValue / data.length };
      default:
        return {};
    }
  }

  /**
   * دریافت پیکربندی نمایش پیش‌فرض
   */
  getDefaultDisplayConfig(): ReportDisplayConfig {
    return {
      showHeader: true,
      showFooter: true,
      showPageNumbers: true,
      paperSize: 'A4',
      orientation: 'portrait',
      marginTop: 10,
      marginBottom: 10,
      marginLeft: 10,
      marginRight: 10
    };
  }

  /**
   * تهیه گزارش‌های پیش‌فرض
   */
  private initializeDefaultReports(): void {
    // گزارش لیست اموال
    this.createReport({
      name: 'لیست اموال',
      title: 'گزارش لیست اموال تخویلی',
      description: 'لیست تمام اموال تخویلی',
      type: ReportType.ASSET_LIST,
      dataSource: 'Assets',
      columns: [
        { fieldName: 'code', title: 'کد اموال', visible: true, sortable: true, filterable: true },
        { fieldName: 'name', title: 'نام اموال', visible: true, sortable: true, filterable: true },
        { fieldName: 'type', title: 'نوع', visible: true, sortable: true, filterable: true },
        { fieldName: 'status', title: 'وضعیت', visible: true, sortable: true, filterable: true },
        { fieldName: 'custodian', title: 'سپردگیر', visible: true, sortable: true, filterable: true },
        { fieldName: 'location', title: 'محل انبار', visible: true, sortable: true, filterable: true },
        { fieldName: 'value', title: 'ارزش (ریال)', visible: true, format: '#,##0', sortable: true }
      ],
      filters: [],
      sortBy: 'code',
      sortDirection: 'asc',
      isActive: true
    });

    // گزارش براساس وضعیت
    this.createReport({
      name: 'اموال براساس وضعیت',
      title: 'گزارش اموال براساس وضعیت',
      description: 'توزیع اموال براساس وضعیت',
      type: ReportType.ASSET_BY_STATUS,
      dataSource: 'Assets',
      columns: [
        { fieldName: 'status', title: 'وضعیت', visible: true },
        { fieldName: 'name', title: 'نام اموال', visible: true },
        { fieldName: 'custodian', title: 'سپردگیر', visible: true }
      ],
      filters: [],
      groupBy: 'status',
      sortBy: 'status',
      sortDirection: 'asc',
      isActive: true
    });

    // گزارش ارزشی
    this.createReport({
      name: 'گزارش ارزشی اموال',
      title: 'گزارش ارزش کل اموال',
      description: 'ارزیابی کل اموال تخویلی',
      type: ReportType.ASSET_VALUE_REPORT,
      dataSource: 'Assets',
      columns: [
        { fieldName: 'code', title: 'کد اموال', visible: true },
        { fieldName: 'name', title: 'نام اموال', visible: true },
        { fieldName: 'quantity', title: 'تعداد', visible: true },
        { fieldName: 'value', title: 'ارزش واحد', visible: true, format: '#,##0' },
        { fieldName: 'custodian', title: 'سپردگیر', visible: true }
      ],
      filters: [{ fieldName: 'status', operator: 'equal', value: AssetStatus.ACTIVE }],
      sortBy: 'value',
      sortDirection: 'desc',
      isActive: true
    });
  }
}

