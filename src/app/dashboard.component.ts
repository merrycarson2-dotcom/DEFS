import { Component, signal, effect } from '@angular/core';
import { RouterLink, RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
    <div class="dashboard-layout">
      <!-- نوار بالایی -->
      <header class="app-header" dir="rtl">
        <div class="header-content">
          <div class="app-title">
            <h1>📦 سیستم مدیریت انبار اموال تخویلی</h1>
            <p>Stimulsoft Demo - Kendo UI Integration</p>
          </div>
          <div class="header-date">
            <span>{{ currentDateShamsi }}</span>
          </div>
        </div>
      </header>

      <div class="dashboard-body">
        <!-- منو کناری -->
        <aside class="sidebar" dir="rtl">
          <nav class="nav-menu">
            <h3>منو</h3>
            <ul>
              <li>
                <a
                  routerLink="/inventory"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{exact: true}">
                  📋 مدیریت انبار
                </a>
              </li>
              <li>
                <a
                  routerLink="/reports"
                  routerLinkActive="active">
                  📊 گزارش‌ها
                </a>
              </li>
              <li>
                <a href="#">
                  ⚙️ تنظیمات گزارش‌ها
                </a>
              </li>
              <li>
                <a href="#">
                  👥 کاربران
                </a>
              </li>
            </ul>
          </nav>

          <div class="sidebar-footer">
            <p>نسخه 1.0</p>
            <p>Kendo UI v24</p>
            <p>Stimulsoft 2026.2</p>
          </div>
        </aside>

        <!-- محتوای اصلی -->
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .dashboard-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #f5f5f5;
    }

    .app-header {
      background: linear-gradient(135deg, #0078d4 0%, #0063b1 100%);
      color: white;
      padding: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1400px;
      margin: 0 auto;
    }

    .app-title h1 {
      font-size: 28px;
      margin-bottom: 5px;
      font-weight: 600;
    }

    .app-title p {
      font-size: 13px;
      opacity: 0.9;
    }

    .header-date {
      font-size: 16px;
      font-weight: 600;
      padding: 10px 15px;
      background: rgba(255,255,255,0.2);
      border-radius: 4px;
    }

    .dashboard-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    .sidebar {
      width: 260px;
      background: white;
      border-left: 1px solid #ddd;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      box-shadow: -2px 0 4px rgba(0,0,0,0.05);
    }

    .nav-menu {
      flex: 1;
      padding: 20px 0;
    }

    .nav-menu h3 {
      padding: 10px 20px;
      color: #666;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      border-bottom: 1px solid #eee;
    }

    .nav-menu ul {
      list-style: none;
    }

    .nav-menu li {
      border-bottom: 1px solid #f0f0f0;
    }

    .nav-menu a {
      display: block;
      padding: 12px 20px;
      color: #333;
      text-decoration: none;
      transition: all 0.3s ease;
      border-right: 3px solid transparent;
    }

    .nav-menu a:hover {
      background: #f5f5f5;
      color: #0078d4;
    }

    .nav-menu a.active {
      background: #e7f3ff;
      color: #0078d4;
      border-right-color: #0078d4;
      font-weight: 600;
    }

    .sidebar-footer {
      padding: 20px;
      border-top: 1px solid #eee;
      text-align: center;
      font-size: 12px;
      color: #999;
    }

    .sidebar-footer p {
      margin: 5px 0;
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
      background: white;
    }

    /* Scrollbar styling */
    ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    ::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    ::-webkit-scrollbar-thumb {
      background: #888;
      border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: #555;
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 200px;
      }

      .header-content {
        flex-direction: column;
        gap: 15px;
      }

      .app-title h1 {
        font-size: 20px;
      }
    }
  `]
})
export class DashboardComponent {
  currentDateShamsi = '';

  constructor(private router: Router) {
    // تنظیم تاریخ (بعداً از سرویس Jalaali استفاده خواهیم کرد)
    const today = new Date();
    this.currentDateShamsi = this.formatDateShamsi(today);
  }

  private formatDateShamsi(date: Date): string {
    // فرمت موقت - بعداً جایگزین با JalaaliService می‌شود
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    };
    return date.toLocaleDateString('fa-IR', options);
  }
}
