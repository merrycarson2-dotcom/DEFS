import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GridModule, SelectableSettings, PageChangeEvent } from '@progress/kendo-angular-grid';
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';
import { DateInputsModule } from '@progress/kendo-angular-dateinputs';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { InputsModule } from '@progress/kendo-angular-inputs';

import { Asset, AssetStatus, AssetType } from './models';
import { AssetService } from './asset.service';
import { JalaaliService } from './jalaali.service';

@Component({
  selector: 'app-inventory-grid',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GridModule,
    DropDownListModule,
    DateInputsModule,
    ButtonsModule,
    InputsModule
  ],
  template: `
    <div class="inventory-container">
      <h1>مدیریت انبار اموال تخویلی</h1>

      <!-- فیلترها -->
      <div class="filters">
        <div class="filter-row">
          <kendo-textbox
            [(ngModel)]="searchText"
            placeholder="جستجو: نام، کد، سپردگیر"
            (input)="onSearch()">
          </kendo-textbox>

          <kendo-dropdownlist
            [data]="assetTypes"
            [textField]="'text'"
            [valueField]="'value'"
            [(ngModel)]="selectedType"
            (change)="onFilterChange()"
            placeholder="نوع اموال">
          </kendo-dropdownlist>

          <kendo-dropdownlist
            [data]="assetStatuses"
            [textField]="'text'"
            [valueField]="'value'"
            [(ngModel)]="selectedStatus"
            (change)="onFilterChange()"
            placeholder="وضعیت">
          </kendo-dropdownlist>

          <kendo-dropdownlist
            [data]="locations"
            [(ngModel)]="selectedLocation"
            (change)="onFilterChange()"
            placeholder="محل انبار">
          </kendo-dropdownlist>

          <button kendoButton themeColor="primary" (click)="refreshData()">
            تازه‌کردن
          </button>
          <button kendoButton (click)="clearFilters()">
            پاک‌کردن فیلترها
          </button>
        </div>
      </div>

      <!-- جدول Kendo -->
      <div class="grid-container">
        <kendo-grid
          [data]="gridData()"
          [pageSize]="10"
          [pageable]="true"
          [sortable]="true"
          [filterable]="true"
          [resizable]="true"
          [reorderable]="true"
          [selectable]="selectableSettings"
          (selectionChange)="onSelectionChange($event)"
          (pageChange)="pageChange($event)"
          dir="rtl">
          
          <kendo-grid-column
            field="code"
            title="کد اموال"
            [width]="120">
          </kendo-grid-column>

          <kendo-grid-column
            field="name"
            title="نام اموال"
            [width]="180">
          </kendo-grid-column>

          <kendo-grid-column
            field="type"
            title="نوع"
            [width]="100">
            <ng-template kendoGridCellTemplate let-dataItem>
              {{ getTypeLabel(dataItem.type) }}
            </ng-template>
          </kendo-grid-column>

          <kendo-grid-column
            field="status"
            title="وضعیت"
            [width]="100">
            <ng-template kendoGridCellTemplate let-dataItem>
              <span [ngClass]="'status-' + dataItem.status">
                {{ getStatusLabel(dataItem.status) }}
              </span>
            </ng-template>
          </kendo-grid-column>

          <kendo-grid-column
            field="custodian"
            title="سپردگیر"
            [width]="150">
          </kendo-grid-column>

          <kendo-grid-column
            field="location"
            title="محل انبار"
            [width]="120">
          </kendo-grid-column>

          <kendo-grid-column
            field="quantity"
            title="تعداد"
            [width]="80"
            format="{0:0}">
          </kendo-grid-column>

          <kendo-grid-column
            field="value"
            title="ارزش (ریال)"
            [width]="140"
            format="{0:n0}">
          </kendo-grid-column>

          <kendo-grid-column
            field="acquireDateShamsi"
            title="تاریخ تحویل"
            [width]="120">
          </kendo-grid-column>

          <kendo-grid-column title="عملیات" [width]="120" [sortable]="false" [filterable]="false">
            <ng-template kendoGridCellTemplate let-dataItem>
              <button kendoButton fill="flat" themeColor="primary"
                (click)="editAsset(dataItem)">
                ویرایش
              </button>
              <button kendoButton fill="flat" themeColor="warning"
                (click)="deleteAsset(dataItem.id)">
                حذف
              </button>
            </ng-template>
          </kendo-grid-column>
        </kendo-grid>
      </div>

      <!-- آمار -->
      <div class="statistics">
        <h3>آمار اموال</h3>
        <div class="stat-cards">
          <div class="stat-card">
            <h4>کل اموال</h4>
            <p>{{ statistics().total }}</p>
          </div>
          <div class="stat-card active">
            <h4>فعال</h4>
            <p>{{ statistics().active }}</p>
          </div>
          <div class="stat-card damaged">
            <h4>آسیب‌دیده</h4>
            <p>{{ statistics().damaged }}</p>
          </div>
          <div class="stat-card lost">
            <h4>گم‌شده</h4>
            <p>{{ statistics().lost }}</p>
          </div>
          <div class="stat-card">
            <h4>مجموع ارزش</h4>
            <p>{{ statistics().totalValue | number:'1.0-0' }} ریال</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .inventory-container {
      padding: 20px;
      direction: rtl;
      text-align: right;
    }

    h1 {
      color: #333;
      margin-bottom: 20px;
      border-bottom: 3px solid #0078d4;
      padding-bottom: 10px;
    }

    .filters {
      background: #f5f5f5;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }

    .filter-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 10px;
      align-items: end;
    }

    .grid-container {
      margin-bottom: 30px;
      border: 1px solid #ddd;
      border-radius: 4px;
      overflow: hidden;
    }

    .statistics {
      margin-top: 30px;
    }

    .statistics h3 {
      color: #333;
      margin-bottom: 15px;
    }

    .stat-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 15px;
    }

    .stat-card {
      background: #f0f0f0;
      padding: 15px;
      border-radius: 4px;
      text-align: center;
      border-left: 4px solid #999;
    }

    .stat-card.active {
      border-left-color: #28a745;
      background: #f0f8f5;
    }

    .stat-card.damaged {
      border-left-color: #ffc107;
      background: #fffbf0;
    }

    .stat-card.lost {
      border-left-color: #dc3545;
      background: #fff0f0;
    }

    .stat-card h4 {
      margin: 0 0 10px 0;
      color: #666;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .stat-card p {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
      color: #333;
    }

    .status-active { color: #28a745; font-weight: bold; }
    .status-damaged { color: #ffc107; font-weight: bold; }
    .status-lost { color: #dc3545; font-weight: bold; }
    .status-disposed { color: #999; font-weight: bold; }
    .status-returned { color: #0078d4; font-weight: bold; }

    ::ng-deep .k-grid {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    ::ng-deep .k-grid .k-grid-header {
      background: #0078d4;
      color: white;
    }

    ::ng-deep .k-grid .k-grid-header th {
      color: white;
      font-weight: 600;
    }

    ::ng-deep .k-grid .k-grid-content tbody tr:hover {
      background: #f5f5f5;
    }
  `]
})
export class InventoryGridComponent implements OnInit {
  gridData = signal<Asset[]>([]);
  statistics = signal({ total: 0, active: 0, damaged: 0, lost: 0, disposed: 0, returned: 0, totalValue: 0 });

  searchText = '';
  selectedType: AssetType | null = null;
  selectedStatus: AssetStatus | null = null;
  selectedLocation: string | null = null;

  locations = signal<string[]>([]);
  selectableSettings: SelectableSettings = { mode: 'multiple', drag: true };

  assetTypes = [
    { text: 'تجهیزات', value: AssetType.EQUIPMENT },
    { text: 'اثاثیه', value: AssetType.FURNITURE },
    { text: 'خودرو', value: AssetType.VEHICLE },
    { text: 'مصرفی', value: AssetType.CONSUMABLE },
    { text: 'IT', value: AssetType.IT },
    { text: 'سایر', value: AssetType.OTHER }
  ];

  assetStatuses = [
    { text: 'فعال', value: AssetStatus.ACTIVE },
    { text: 'آسیب‌دیده', value: AssetStatus.DAMAGED },
    { text: 'گم‌شده', value: AssetStatus.LOST },
    { text: 'معدوم‌شده', value: AssetStatus.DISPOSED },
    { text: 'بازگردانده‌شده', value: AssetStatus.RETURNED }
  ];

  constructor(
    private assetService: AssetService,
    private jalaali: JalaaliService
  ) {}

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.locations.set(this.assetService.getLocations());
    this.updateGrid();
    this.updateStatistics();
  }

  onSearch(): void {
    this.updateGrid();
  }

  onFilterChange(): void {
    this.updateGrid();
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedType = null;
    this.selectedStatus = null;
    this.selectedLocation = null;
    this.updateGrid();
  }

  private updateGrid(): void {
    const filtered = this.assetService.getFilteredAssets({
      search: this.searchText,
      type: this.selectedType || undefined,
      status: this.selectedStatus || undefined,
      location: this.selectedLocation || undefined
    });
    this.gridData.set(filtered);
  }

  private updateStatistics(): void {
    this.statistics.set(this.assetService.getAssetStatistics());
  }

  getTypeLabel(type: AssetType): string {
    const labels: Record<AssetType, string> = {
      [AssetType.EQUIPMENT]: 'تجهیزات',
      [AssetType.FURNITURE]: 'اثاثیه',
      [AssetType.VEHICLE]: 'خودرو',
      [AssetType.CONSUMABLE]: 'مصرفی',
      [AssetType.IT]: 'IT',
      [AssetType.OTHER]: 'سایر'
    };
    return labels[type] || type;
  }

  getStatusLabel(status: AssetStatus): string {
    const labels: Record<AssetStatus, string> = {
      [AssetStatus.ACTIVE]: 'فعال',
      [AssetStatus.DAMAGED]: 'آسیب‌دیده',
      [AssetStatus.LOST]: 'گم‌شده',
      [AssetStatus.DISPOSED]: 'معدوم‌شده',
      [AssetStatus.RETURNED]: 'بازگردانده‌شده'
    };
    return labels[status] || status;
  }

  editAsset(asset: Asset): void {
    console.log('ویرایش:', asset);
    // بعداً کامپوننت فرم را فراخوانی خواهیم کرد
  }

  deleteAsset(id: string): void {
    if (confirm('آیا مطمئن از حذف این اموال هستید؟')) {
      this.assetService.deleteAsset(id);
      this.updateGrid();
      this.updateStatistics();
    }
  }

  onSelectionChange(event: any): void {
    console.log('انتخاب تغییر کرد:', event.selected);
  }

  pageChange(event: PageChangeEvent): void {
    console.log('صفحه تغییر کرد:', event.skip);
  }
}
