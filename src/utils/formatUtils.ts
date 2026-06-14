export const formatUtils = {
  formatNumber(num: number, decimals: number = 2): string {
    return num.toLocaleString('zh-CN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  },

  formatCurrency(amount: number, decimals: number = 2): string {
    return `¥${formatUtils.formatNumber(amount, decimals)}`;
  },

  formatPercent(value: number, decimals: number = 1): string {
    return `${(value * 100).toFixed(decimals)}%`;
  },

  formatPhone(phone: string): string {
    if (!phone) return '';
    return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
  },

  formatIdCard(idCard: string): string {
    if (!idCard) return '';
    if (idCard.length === 18) {
      return `${idCard.slice(0, 6)}********${idCard.slice(-4)}`;
    }
    return idCard;
  },

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  },

  truncate(str: string, length: number, suffix: string = '...'): string {
    if (!str) return '';
    if (str.length <= length) return str;
    return str.slice(0, length) + suffix;
  },

  capitalize(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  padZero(num: number, length: number = 2): string {
    return String(num).padStart(length, '0');
  },

  formatStatus(status: string, typeMap?: Record<string, { label: string; className: string }>): {
    label: string;
    className: string;
  } {
    const defaultMap: Record<string, { label: string; className: string }> = {
      pending: { label: '待处理', className: 'bg-yellow-100 text-yellow-800' },
      processing: { label: '处理中', className: 'bg-blue-100 text-blue-800' },
      completed: { label: '已完成', className: 'bg-green-100 text-green-800' },
      cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-800' },
      paid: { label: '已支付', className: 'bg-green-100 text-green-800' },
      overdue: { label: '已逾期', className: 'bg-red-100 text-red-800' },
      approved: { label: '已批准', className: 'bg-green-100 text-green-800' },
      rejected: { label: '已拒绝', className: 'bg-red-100 text-red-800' },
    };
    return typeMap?.[status] || defaultMap[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
  },

  formatUrgency(urgency: string): { label: string; className: string } {
    const map: Record<string, { label: string; className: string }> = {
      low: { label: '低', className: 'bg-gray-100 text-gray-800' },
      medium: { label: '中', className: 'bg-yellow-100 text-yellow-800' },
      high: { label: '高', className: 'bg-orange-100 text-orange-800' },
      urgent: { label: '紧急', className: 'bg-red-100 text-red-800' },
    };
    return map[urgency] || { label: urgency, className: 'bg-gray-100 text-gray-800' };
  },
};
