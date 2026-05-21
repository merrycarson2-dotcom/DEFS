import { Component, OnInit, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';
import { DateInputsModule } from '@progress/kendo-angular-dateinputs';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { DialogModule } from '@progress/kendo-angular-dialog';

import { Asset, AssetStatus, AssetType } from './models';
import { AssetService } from './asset.service';
import { JalaaliService } from './jalaali.service';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputsModule,
    DropDownListModule,
    DateInputsModule,
    ButtonsModule,
    DialogModule
  ],
  template: `
    <kendo-dialog
      *ngIf="isOpen()"
      [title]="editingAsset() ? 'ویرایش اموال' : 'افزودن اموال جدید'"
      (close)="close()">

      <form [formGroup]="form" (ngSubmit)="onFormSubmit()">
        <div class="form-grid">
          <!-- سمت راست -->
          <div class="form-column">
            <div class="form-group">
              <label>کد اموال</label>
              <input kendoTextBox formControlName="code" placeholder="مثال: AST-2026-001" />
            </div>

            <div class="form-group">
              <label>نام اموال *</label>
              <input kendoTextBox formControlName="name" required />
            </div>

            <div class="form-group">
              <label>توضیحات</label>
              <textarea kendoTextBox formControlName="description" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label>نوع اموال *</label>
              <kendo-dropdownlist
                formControlName="type"
                [data]="assetTypes"
                textField="text"
                valueField="value"
                [value]="form.get('type')?.value"
                required>
              </kendo-dropdownlist>
            </div>

            <div class="form-group">
              <label>تعداد *</label>
              <input kendoNumericTextBox formControlName="quantity" [min]="1" required />
            </div>

            <div class="form-group">
              <label>واحد شمارش</label>
              <input kendoTextBox formControlName="unit" placeholder="دستگاه، عدد، ..." />
            </div>
          </div>

          <!-- سمت چپ -->
          <div class="form-column">
            <div class="form-group">
              <label>تاریخ تحویل *</label>
              <kendo-datepicker
                formControlName="acquireDate"
                required>
              </kendo-datepicker>
            </div>

            <div class="form-group">
              <label>محل انبار *</label>
              <kendo-dropdownlist
                formControlName="location"
                [data]="locations()"
                required>
              </kendo-dropdownlist>
            </div>

            <div class="form-group">
              <label>وضعیت *</label>
              <kendo-dropdownlist
                formControlName="status"
                [data]="assetStatuses"
                textField="text"
                valueField="value"
                required>
              </kendo-dropdownlist>
            </div>

            <div class="form-group">
              <label>نام سپردگیر *</label>
              <input kendoTextBox formControlName="custodian" required />
            </div>

            <div class="form-group">
              <label>کد سپردگیر</label>
              <input kendoTextBox formControlName="custodianCode" />
            </div>

            <div class="form-group">
              <label>ارزش (ریال) *</label>
              <input kendoNumericTextBox formControlName="value" [min]="0" required />
            </div>

            <div class="form-group">
              <label>یادداشت</label>
              <textarea kendoTextBox formControlName="notes" rows="2"></textarea>
            </div>
          </div>
        </div>

        <!-- دکمه‌های اقدام -->
        <div class="form-actions">
          <button kendoButton type="submit" themeColor="primary" [disabled]="form.invalid">
            {{ editingAsset() ? 'ذخیره تغییرات' : 'افزودن' }}
          </button>
          <button kendoButton type="button" (click)="close()">
            لغو
          </button>
        </div>
      </form>
    </kendo-dialog>
  `,
  styles: [`
    :host ::ng-deep .k-dialog {
      direction: rtl;
      text-align: right;
      max-width: 900px;
    }

    form {
      padding: 20px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
    }

    .form-group label::after {
      content: '';
    }

    .form-group input,
    .form-group textarea,
    .form-group :deep(.k-dropdown),
    .form-group :deep(.k-datepicker) {
      width: 100%;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      border-top: 1px solid #ddd;
      padding-top: 15px;
    }

    .form-actions button {
      min-width: 100px;
    }

    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AssetFormComponent implements OnInit {
  isOpen = signal(false);
  editingAsset = signal<Asset | null>(null);
  locations = signal<string[]>([]);

  form!: FormGroup;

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
    private fb: FormBuilder,
    private assetService: AssetService,
    private jalaali: JalaaliService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.locations.set(this.assetService.getLocations());
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      description: [''],
      type: [AssetType.EQUIPMENT, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unit: ['دستگاه'],
      acquireDate: [new Date(), Validators.required],
      location: ['', Validators.required],
      status: [AssetStatus.ACTIVE, Validators.required],
      custodian: ['', Validators.required],
      custodianCode: [''],
      value: [0, [Validators.required, Validators.min(0)]],
      notes: ['']
    });
  }

  openNew(): void {
    this.editingAsset.set(null);
    this.initializeForm();
    this.isOpen.set(true);
  }

  openEdit(asset: Asset): void {
    this.editingAsset.set(asset);
    this.form.patchValue({
      code: asset.code,
      name: asset.name,
      description: asset.description,
      type: asset.type,
      quantity: asset.quantity,
      unit: asset.unit,
      acquireDate: asset.acquireDate,
      location: asset.location,
      status: asset.status,
      custodian: asset.custodian,
      custodianCode: asset.custodianCode,
      value: asset.value,
      notes: asset.notes
    });
    this.isOpen.set(true);
  }

  onFormSubmit(): void {
    if (!this.form.valid) return;

    const formValue = this.form.value;
    const asset: Asset | Omit<Asset, 'id' | 'createdDate' | 'createdDateShamsi' | 'lastModifiedDate' | 'lastModifiedDateShamsi'> = {
      ...formValue,
      acquireDateShamsi: this.jalaali.formatDate(formValue.acquireDate)
    };

    if (this.editingAsset()) {
      this.assetService.updateAsset(this.editingAsset()!.id, asset as any);
    } else {
      this.assetService.addAsset(asset as any);
    }

    this.close();
  }

  close(): void {
    this.isOpen.set(false);
    this.editingAsset.set(null);
    this.initializeForm();
  }

  handleCancel(): void {
    this.close();
  }
}
