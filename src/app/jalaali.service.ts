import { Injectable } from '@angular/core';
import * as momentJalaali from 'moment-jalaali';
const jalaali = (momentJalaali as any).default || momentJalaali;

/**
 * سرویس تبدیل تاریخ میلادی به تاریخ شمسی
 * استفاده از moment-jalaali
 */
@Injectable({
  providedIn: 'root'
})
export class JalaaliService {
  /**
   * تبدیل تاریخ میلادی به شمسی
   * @param date تاریخ میلادی
   * @param format فرمت خروجی (پیش‌فرض: YYYY/MM/DD)
   * @returns رشته تاریخ شمسی
   */
  gregorianToJalaali(date: Date | string, format = 'YYYY/MM/DD'): string {
    if (!date) return '';
    return jalaali(date).format(format);
  }

  /**
   * تبدیل تاریخ شمسی به میلادی
   * @param jalaaliDate رشته تاریخ شمسی (فرمت: YYYY/MM/DD)
   * @returns Date میلادی
   */
  jalaaliToGregorian(jalaaliDate: string): Date {
    if (!jalaaliDate) return new Date();
    const j = jalaali(jalaaliDate, 'YYYY/MM/DD');
    return j.toDate();
  }

  /**
   * دریافت تاریخ امروز به صورت شمسی
   * @returns رشته تاریخ شمسی امروز
   */
  today(format = 'YYYY/MM/DD'): string {
    return jalaali().format(format);
  }

  /**
   * تبدیل تاریخ شامل ساعت
   * @param date تاریخ میلادی
   * @param format فرمت خروجی
   * @returns رشته تاریخ و ساعت شمسی
   */
  gregorianToJalaaliWithTime(date: Date | string, format = 'YYYY/MM/DD HH:mm:ss'): string {
    if (!date) return '';
    return jalaali(date).format(format);
  }

  /**
   * دریافت نام ماه شمسی
   * @param month شماره ماه (1-12)
   * @returns نام ماه
   */
  getJalaaliMonthName(month: number): string {
    const monthNames = [
      'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
      'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
    ];
    return monthNames[month - 1] || '';
  }

  /**
   * دریافت نام روز شمسی
   * @param dayOfWeek شماره روز (0-6)
   * @returns نام روز
   */
  getJalaaliDayName(dayOfWeek: number): string {
    const dayNames = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
    return dayNames[dayOfWeek] || '';
  }

  /**
   * تبدیل رشته تاریخ ساده (بدون ساعت)
   * @param date تاریخ
   * @returns تاریخ به فرمت YYYY/MM/DD
   */
  formatDate(date: Date): string {
    if (!date) return '';
    return this.gregorianToJalaali(date, 'YYYY/MM/DD');
  }
}
