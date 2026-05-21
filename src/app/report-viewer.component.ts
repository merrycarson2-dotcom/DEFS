import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';
import { ButtonsModule } from '@progress/kendo-angular-buttons';

import { ReportConfig } from './models';
import { ReportService } from './report.service';
import { JalaaliService } from './jalaali.service';

declare let Stimulsoft: any;

@Component({
  selector: 'app-report-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule, DropDownListModule, ButtonsModule],
  template: `
    <div class="report-viewer-container">
      <div class="report-controls">
        <h2>مشاهده گزارش‌ها</h2>

        <div class="control-row">
          <kendo-dropdownlist
            [data]="reports()"
            textField="name"
            valueField="id"
            [(ngModel)]="selectedReportId"
            (change)="onReportChange()"
            placeholder="انتخاب گزارش">
          </kendo-dropdownlist>

          <button kendoButton themeColor="primary" (click)="generateReport()">
            تولید گزارش
          </button>

          <button kendoButton (click)="exportToPdf()">
            دانلود PDF
          </button>

          <button kendoButton (click)="refreshReport()">
            تازه‌کردن
          </button>
        </div>

        <!-- اطلاعات گزارش -->
        <div class="report-info" *ngIf="selectedReport()">
          <p><strong>نام:</strong> {{ selectedReport()?.name }}</p>
          <p><strong>عنوان:</strong> {{ selectedReport()?.title }}</p>
          <p><strong>توضیحات:</strong> {{ selectedReport()?.description }}</p>
          <p><strong>تاریخ گزارش:</strong> {{ jalaaliToday }}</p>
        </div>
      </div>

      <!-- نمایشگر گزارش -->
      <div id="reportViewer" class="report-viewer"></div>

      <!-- جدول داده‌ها (برای نمایش موقت) -->
      <div class="report-data-table" *ngIf="reportData().length > 0">
        <h3>داده‌های گزارش</h3>
        <table>
          <thead>
            <tr>
              <th *ngFor="let col of getTableColumns()">{{ col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of reportData()">
              <td *ngFor="let col of getTableColumns()">{{ row[col] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .report-viewer-container {
      padding: 20px;
      direction: rtl;
      text-align: right;
    }

    .report-controls {
      background: #f5f5f5;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }

    .report-controls h2 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #0078d4;
      padding-bottom: 10px;
    }

    .control-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
      margin-bottom: 15px;
      align-items: end;
    }

    .report-info {
      background: white;
      padding: 10px;
      border-radius: 4px;
      border-right: 4px solid #0078d4;
    }

    .report-info p {
      margin: 8px 0;
      font-size: 14px;
    }

    .report-viewer {
      min-height: 600px;
      border: 1px solid #ddd;
      background: white;
      margin-bottom: 30px;
      padding: 20px;
      border-radius: 4px;
    }

    .report-data-table {
      background: white;
      padding: 20px;
      border-radius: 4px;
      border: 1px solid #ddd;
    }

    .report-data-table h3 {
      margin-top: 0;
      color: #333;
    }

    .report-data-table table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .report-data-table thead {
      background: #0078d4;
      color: white;
    }

    .report-data-table th,
    .report-data-table td {
      padding: 12px;
      text-align: right;
      border-bottom: 1px solid #ddd;
    }

    .report-data-table tbody tr:hover {
      background: #f5f5f5;
    }

    ::ng-deep .k-dropdownlist {
      width: 100%;
    }
  `]
})
export class ReportViewerComponent implements OnInit {
  reports = signal<ReportConfig[]>([]);
  selectedReportId: string = '';
  selectedReport = signal<ReportConfig | null>(null);
  reportData = signal<any[]>([]);
  jalaaliToday = '';

  private reportViewer: any;

  constructor(
    private reportService: ReportService,
    private jalaali: JalaaliService
  ) {
    this.jalaaliToday = this.jalaali.today();
  }

  ngOnInit(): void {
    this.loadReports();
    this.initializeStimulsoft();
  }

  private loadReports(): void {
    const allReports = this.reportService.getAllReports();
    this.reports.set(allReports);
    if (allReports.length > 0) {
      this.selectedReportId = allReports[0].id;
      this.selectedReport.set(allReports[0]);
    }
  }

  private initializeStimulsoft(): void {
    // بارگذاری کتابخانه Stimulsoft
    if (typeof Stimulsoft !== 'undefined') {
      Stimulsoft.Base.Localization.localizationParams = 'fa';
      this.setupViewer();
    } else {
      console.warn('Stimulsoft بارگذاری نشد. لطفاً کتابخانه را به index.html اضافه کنید.');
    }
  }

  private setupViewer(): void {
    // راه‌اندازی نمایشگر Stimulsoft
    const options = new Stimulsoft.Viewer.StiViewerOptions();
    options.toolbar.showViewModeButton = true;
    options.appearance.fullScreenMode = false;

    // نمایشگر می‌تواند در اینجا راه‌اندازی شود
    // this.reportViewer = new Stimulsoft.Viewer.StiViewer(options, 'reportViewer');
  }

  onReportChange(): void {
    const report = this.reports().find(r => r.id === this.selectedReportId);
    this.selectedReport.set(report || null);
  }

  generateReport(): void {
    if (!this.selectedReportId) {
      alert('لطفاً یک گزارش انتخاب کنید');
      return;
    }

    const data = this.reportService.getReportDataForStimulsoft(this.selectedReportId);
    this.reportData.set(data?.data || []);

    console.log('گزارش تولید شد:', data);
    // در اینجا می‌توان گزارش را به Stimulsoft فرستاد

    // برای نمایش موقت داده‌ها در جدول
    const container = document.getElementById('reportViewer');
    if (container) {
      container.innerHTML = `
        <div style="padding: 20px; background: white;">
          <h3>${data?.title}</h3>
          <p><strong>نام گزارش:</strong> ${data?.reportName}</p>
          <p><strong>تاریخ:</strong> ${data?.timestamp}</p>
          <p><strong>تعداد رکورد:</strong> ${data?.totalCount}</p>
        </div>
      `;
    }
  }

  exportToPdf(): void {
    alert('صادرات PDF در حال توسعه است...');
  }

  refreshReport(): void {
    this.generateReport();
  }

  getTableColumns(): string[] {
    if (this.reportData().length === 0) return [];
    return Object.keys(this.reportData()[0]);
  }
}
