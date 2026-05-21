import { Injectable, signal } from '@angular/core';
import { Asset, AssetFilter, AssetStatus, AssetType } from './models';
import { JalaaliService } from './jalaali.service';

/**
 * سرویس مدیریت اموال
 * مسئول CRUD و فیلتری اموال
 */
@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private assets = signal<Asset[]>([]);
  private nextId = 1;

  constructor(private jalaali: JalaaliService) {
    this.initializeSampleData();
  }

  /**
   * دریافت تمام اموال
   */
  getAssets() {
    return this.assets.asReadonly();
  }

  /**
   * دریافت اموال بر اساس فیلتر
   */
  getFilteredAssets(filter: AssetFilter): Asset[] {
    let filtered = this.assets();

    if (filter.search) {
      const search = filter.search.toLowerCase();
      filtered = filtered.filter(a =>
        a.name.toLowerCase().includes(search) ||
        a.code.toLowerCase().includes(search) ||
        a.custodian.toLowerCase().includes(search)
      );
    }

    if (filter.type) {
      filtered = filtered.filter(a => a.type === filter.type);
    }

    if (filter.status) {
      filtered = filtered.filter(a => a.status === filter.status);
    }

    if (filter.location) {
      filtered = filtered.filter(a => a.location === filter.location);
    }

    if (filter.custodian) {
      filtered = filtered.filter(a => a.custodian === filter.custodian);
    }

    if (filter.dateFrom) {
      filtered = filtered.filter(a => a.acquireDate >= filter.dateFrom!);
    }

    if (filter.dateTo) {
      filtered = filtered.filter(a => a.acquireDate <= filter.dateTo!);
    }

    return filtered;
  }

  /**
   * دریافت یک اموال براساس ID
   */
  getAsset(id: string): Asset | undefined {
    return this.assets().find(a => a.id === id);
  }

  /**
   * اضافه کردن اموال جدید
   */
  addAsset(asset: Omit<Asset, 'id' | 'createdDate' | 'createdDateShamsi' | 'lastModifiedDate' | 'lastModifiedDateShamsi'>): Asset {
    const now = new Date();
    const newAsset: Asset = {
      ...asset,
      id: `AST-${this.nextId++}`,
      createdDate: now,
      createdDateShamsi: this.jalaali.formatDate(now),
      lastModifiedDate: now,
      lastModifiedDateShamsi: this.jalaali.formatDate(now),
      acquireDateShamsi: this.jalaali.formatDate(asset.acquireDate)
    };
    this.assets.update(assets => [...assets, newAsset]);
    return newAsset;
  }

  /**
   * بروزرسانی اموال
   */
  updateAsset(id: string, updates: Partial<Asset>): Asset | null {
    const index = this.assets().findIndex(a => a.id === id);
    if (index === -1) return null;

    const now = new Date();
    const updated: Asset = {
      ...this.assets()[index],
      ...updates,
      id, // آیدی تغییر نکند
      lastModifiedDate: now,
      lastModifiedDateShamsi: this.jalaali.formatDate(now),
      acquireDateShamsi: this.jalaali.formatDate(updates.acquireDate || this.assets()[index].acquireDate)
    };

    this.assets.update(assets => {
      const newAssets = [...assets];
      newAssets[index] = updated;
      return newAssets;
    });

    return updated;
  }

  /**
   * حذف اموال
   */
  deleteAsset(id: string): boolean {
    const initial = this.assets().length;
    this.assets.update(assets => assets.filter(a => a.id !== id));
    return this.assets().length < initial;
  }

  /**
   * آمار اموال
   */
  getAssetStatistics() {
    const all = this.assets();
    return {
      total: all.length,
      active: all.filter(a => a.status === AssetStatus.ACTIVE).length,
      damaged: all.filter(a => a.status === AssetStatus.DAMAGED).length,
      lost: all.filter(a => a.status === AssetStatus.LOST).length,
      disposed: all.filter(a => a.status === AssetStatus.DISPOSED).length,
      returned: all.filter(a => a.status === AssetStatus.RETURNED).length,
      totalValue: all.reduce((sum, a) => sum + a.value, 0)
    };
  }

  /**
   * دریافت لیست انبارها
   */
  getLocations(): string[] {
    return [...new Set(this.assets().map(a => a.location))];
  }

  /**
   * دریافت لیست سپردگیران
   */
  getCustodians(): string[] {
    return [...new Set(this.assets().map(a => a.custodian))];
  }

  /**
   * داده نمونه برای تست
   */
  private initializeSampleData(): void {
    const sampleAssets: Omit<Asset, 'id' | 'createdDate' | 'createdDateShamsi' | 'lastModifiedDate' | 'lastModifiedDateShamsi'>[] = [
      {
        code: 'AST-2026-001',
        name: 'کامپیوتر دسکتاپ',
        description: 'کامپیوتر دسکتاپ Dell',
        type: AssetType.IT,
        quantity: 2,
        unit: 'دستگاه',
        acquireDate: new Date('2024-01-15'),
        acquireDateShamsi: '',
        location: 'انبار A',
        status: AssetStatus.ACTIVE,
        custodian: 'رضا محمدی',
        custodianCode: 'EMP001',
        value: 50000000,
        notes: 'کامپیوتر برای استفاده اداری'
      },
      {
        code: 'AST-2026-002',
        name: 'میز اداری',
        description: 'میز اداری چوبی',
        type: AssetType.FURNITURE,
        quantity: 5,
        unit: 'عدد',
        acquireDate: new Date('2024-03-20'),
        acquireDateShamsi: '',
        location: 'انبار B',
        status: AssetStatus.ACTIVE,
        custodian: 'علی احمدی',
        custodianCode: 'EMP002',
        value: 10000000,
        notes: 'مبلمان اداری'
      },
      {
        code: 'AST-2026-003',
        name: 'دوربین مراقبتی',
        description: 'دوربین مراقبتی HD',
        type: AssetType.EQUIPMENT,
        quantity: 4,
        unit: 'دستگاه',
        acquireDate: new Date('2024-06-10'),
        acquireDateShamsi: '',
        location: 'انبار A',
        status: AssetStatus.ACTIVE,
        custodian: 'فرزاد کریمی',
        custodianCode: 'EMP003',
        value: 8000000,
        notes: 'سیستم امنیتی'
      }
    ];

    sampleAssets.forEach(asset => this.addAsset(asset));
  }
}
