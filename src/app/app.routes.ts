import { Routes } from '@angular/router';
import { InventoryGridComponent } from './inventory-grid.component';
import { ReportViewerComponent } from './report-viewer.component';

export const routes: Routes = [
  { path: '', redirectTo: 'inventory', pathMatch: 'full' },
  {
    path: 'inventory',
    component: InventoryGridComponent,
    data: { title: 'مدیریت انبار اموال' }
  },
  {
    path: 'reports',
    component: ReportViewerComponent,
    data: { title: 'مشاهده گزارش‌ها' }
  },
  { path: '**', redirectTo: 'inventory' }
];
