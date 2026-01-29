/**
 * Date and time utilities
 */

class DateUtils {
  /**
   * Format date for display
   * @param {Date|string} date - Date to format
   * @param {string} format - Format string
   * @returns {string} Formatted date
   */
  static format(date, format = 'MMM DD, YYYY') {
    const d = new Date(date);
    
    if (isNaN(d.getTime())) {
      return 'Invalid Date';
    }
    
    const replacements = {
      YYYY: d.getFullYear(),
      YY: String(d.getFullYear()).slice(-2),
      MMMM: d.toLocaleString('default', { month: 'long' }),
      MMM: d.toLocaleString('default', { month: 'short' }),
      MM: String(d.getMonth() + 1).padStart(2, '0'),
      M: d.getMonth() + 1,
      DD: String(d.getDate()).padStart(2, '0'),
      D: d.getDate(),
      HH: String(d.getHours()).padStart(2, '0'),
      H: d.getHours(),
      hh: String(d.getHours() % 12 || 12).padStart(2, '0'),
      h: d.getHours() % 12 || 12,
      mm: String(d.getMinutes()).padStart(2, '0'),
      m: d.getMinutes(),
      ss: String(d.getSeconds()).padStart(2, '0'),
      s: d.getSeconds(),
      A: d.getHours() < 12 ? 'AM' : 'PM',
      a: d.getHours() < 12 ? 'am' : 'pm'
    };
    
    return format.replace(/YYYY|YY|MMMM|MMM|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|A|a/g, match => replacements[match]);
  }

  /**
   * Get start of period
   * @param {string} period - Period type (day, week, month, quarter, year)
   * @param {Date} date - Reference date
   * @returns {Date} Start of period
   */
  static getStartOfPeriod(period, date = new Date()) {
    const d = new Date(date);
    
    switch (period.toLowerCase()) {
      case 'day':
        d.setHours(0, 0, 0, 0);
        return d;
      
      case 'week':
        // Start of week (Monday)
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        d.setDate(diff);
        d.setHours(0, 0, 0, 0);
        return d;
      
      case 'month':
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
      
      case 'quarter':
        const quarter = Math.floor(d.getMonth() / 3);
        d.setMonth(quarter * 3, 1);
        d.setHours(0, 0, 0, 0);
        return d;
      
      case 'year':
        d.setMonth(0, 1);
        d.setHours(0, 0, 0, 0);
        return d;
      
      default:
        throw new Error(`Unsupported period: ${period}`);
    }
  }

  /**
   * Get end of period
   * @param {string} period - Period type
   * @param {Date} date - Reference date
   * @returns {Date} End of period
   */
  static getEndOfPeriod(period, date = new Date()) {
    const start = this.getStartOfPeriod(period, date);
    
    switch (period.toLowerCase()) {
      case 'day':
        start.setHours(23, 59, 59, 999);
        return start;
      
      case 'week':
        start.setDate(start.getDate() + 6);
        start.setHours(23, 59, 59, 999);
        return start;
      
      case 'month':
        start.setMonth(start.getMonth() + 1, 0);
        start.setHours(23, 59, 59, 999);
        return start;
      
      case 'quarter':
        start.setMonth(start.getMonth() + 3, 0);
        start.setHours(23, 59, 59, 999);
        return start;
      
      case 'year':
        start.setFullYear(start.getFullYear() + 1, 0, 0);
        start.setHours(23, 59, 59, 999);
        return start;
      
      default:
        throw new Error(`Unsupported period: ${period}`);
    }
  }

  /**
   * Calculate date range for a period
   * @param {string} period - Period type
   * @param {Date} date - Reference date
   * @returns {object} { startDate, endDate }
   */
  static getDateRange(period, date = new Date()) {
    return {
      startDate: this.getStartOfPeriod(period, date),
      endDate: this.getEndOfPeriod(period, date)
    };
  }

  /**
   * Get array of months for trend analysis
   * @param {number} months - Number of months to include
   * @returns {Array} Array of month labels
   */
  static getMonthsArray(months = 12) {
    const result = [];
    const today = new Date();
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setMonth(today.getMonth() - i);
      result.push(this.format(date, 'MMM YYYY'));
    }
    
    return result;
  }

  /**
   * Get array of days for daily analysis
   * @param {number} days - Number of days to include
   * @returns {Array} Array of day labels
   */
  static getDaysArray(days = 30) {
    const result = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      result.push(this.format(date, 'MMM DD'));
    }
    
    return result;
  }

  /**
   * Calculate difference between dates
   * @param {Date} date1 - First date
   * @param {Date} date2 - Second date
   * @returns {object} Difference in various units
   */
  static getDateDifference(date1, date2) {
    const diff = Math.abs(new Date(date2) - new Date(date1));
    
    return {
      milliseconds: diff,
      seconds: Math.floor(diff / 1000),
      minutes: Math.floor(diff / (1000 * 60)),
      hours: Math.floor(diff / (1000 * 60 * 60)),
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      weeks: Math.floor(diff / (1000 * 60 * 60 * 24 * 7))
    };
  }

  /**
   * Add time to date
   * @param {Date} date - Base date
   * @param {number} amount - Amount to add
   * @param {string} unit - Time unit
   * @returns {Date} New date
   */
  static addTime(date, amount, unit) {
    const d = new Date(date);
    
    switch (unit.toLowerCase()) {
      case 'seconds':
        d.setSeconds(d.getSeconds() + amount);
        break;
      case 'minutes':
        d.setMinutes(d.getMinutes() + amount);
        break;
      case 'hours':
        d.setHours(d.getHours() + amount);
        break;
      case 'days':
        d.setDate(d.getDate() + amount);
        break;
      case 'weeks':
        d.setDate(d.getDate() + (amount * 7));
        break;
      case 'months':
        d.setMonth(d.getMonth() + amount);
        break;
      case 'years':
        d.setFullYear(d.getFullYear() + amount);
        break;
      default:
        throw new Error(`Unsupported time unit: ${unit}`);
    }
    
    return d;
  }

  /**
   * Check if date is within range
   * @param {Date} date - Date to check
   * @param {Date} startDate - Range start
   * @param {Date} endDate - Range end
   * @returns {boolean} True if date is within range
   */
  static isDateInRange(date, startDate, endDate) {
    const d = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return d >= start && d <= end;
  }

  /**
   * Get human readable time difference
   * @param {Date} pastDate - Past date
   * @param {Date} currentDate - Current date
   * @returns {string} Human readable difference
   */
  static getTimeAgo(pastDate, currentDate = new Date()) {
    const diff = this.getDateDifference(pastDate, currentDate);
    
    if (diff.seconds < 60) {
      return 'just now';
    } else if (diff.minutes < 60) {
      return `${diff.minutes} ${diff.minutes === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diff.hours < 24) {
      return `${diff.hours} ${diff.hours === 1 ? 'hour' : 'hours'} ago`;
    } else if (diff.days < 7) {
      return `${diff.days} ${diff.days === 1 ? 'day' : 'days'} ago`;
    } else if (diff.weeks < 4) {
      return `${diff.weeks} ${diff.weeks === 1 ? 'week' : 'weeks'} ago`;
    } else {
      return this.format(pastDate, 'MMM DD, YYYY');
    }
  }

  /**
   * Parse time string to Date object
   * @param {string} timeString - Time string (HH:mm)
   * @param {Date} baseDate - Base date
   * @returns {Date} Date object with time
   */
  static parseTime(timeString, baseDate = new Date()) {
    if (!timeString) return null;
    
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date(baseDate);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }
}

module.exports = DateUtils;