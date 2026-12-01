import type { i18n } from 'i18next';
import { useEffect, useState } from 'react';

import { useShellService } from './useShellService';

// Define your budtr-specific translations
const budtrTranslations = {
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      create: 'Create New',
      noData: 'No Data',
      label: 'Label',
      startDate: 'Start Date',
      endDate: 'End Date',
      done: 'Done',
    },
    tabs: {
      overview: 'Overview',
      transactions: 'Transactions',
      budgets: 'Budgets',
      assetManagement: 'Asset Management',
      asset: 'Asset',
      AssetManagement: 'Asset Management',
      AssetMangement: 'Asset Management',
    },
    overview: {
      dailySpends: 'Daily Spends',
      dailyMoneyMix: 'Daily Money Mix',
      weeklyMoneyMix: 'Weekly Money Mix',
      monthlyMoneyMix: 'Monthly Money Mix',
      todayMoneyMix: 'Money Mix',
      weekMoneyMix: 'Money Mix',
      monthMoneyMix: 'Money Mix',
      yearMoneyMix: 'Money Mix',
      customMoneyMix: 'Money Mix',
      today: 'Today',
      thisWeek: 'This Week',
      thisMonth: 'This Month',
      thisYear: 'This Year',
      lastMonth: 'Last Month',
      allTime: 'All Time',
      custom: 'Custom',
      transactionList: 'Transaction List',
      selectBudget: 'Select budget',
      noBudgetsAvailable: 'No budgets available',
      selectSource: 'Select source',
      noSourcesAvailable: 'No sources available',
      weeklyComparison: 'Weekly Comparison',
      previousWeek: 'Previous Week',
      currentWeek: 'Current Week',
      currentWeekTransactions: 'Current Week Transactions',
      topTransactions: 'Top 5 Transactions',
      spent: 'Spent',
      fixedVariable: 'Fixed / Variable',
      savingsRate: 'Savings rate',
      topCategory: 'Top category',
      categoryMix: 'Category mix',
      byDay: 'By day',
      vsLastWeek: 'vs last week',
      all: 'All',
      showingAll: 'Showing all categories',
      showing: 'Showing',
      fixedLabel: 'Fixed',
      variableLabel: 'Variable',
      periodLabel: 'Period',
      top: 'Top',
      moreStats: 'Budtr summary',
      total: 'Total',
    },
    daysShort: {
      sunday: 'Sun',
      monday: 'Mon',
      tuesday: 'Tue',
      wednesday: 'Wed',
      thursday: 'Thu',
      friday: 'Fri',
      saturday: 'Sat',
    },
    days: {
      sunday: 'Sunday',
      monday: 'Monday',
      tuesday: 'Tuesday',
      wednesday: 'Wednesday',
      thursday: 'Thursday',
      friday: 'Friday',
      saturday: 'Saturday',
    },
    transactions: {
      INCOME: 'Income',
      EXPENSE: 'Expense',
      TRANSFER: 'Transfer',
      fromAsset: 'From',
      toAsset: 'To',
      selectTargetAsset: 'Select target',
      sourceRequired: 'Select a source asset',
      targetRequired: 'Select a target asset',
      sameAssetError: 'Source and target must be different',
      sameCurrencyHint: 'Only assets with the same currency can be selected',
      FIXED: 'Fixed',
      VARIABLE: 'Variable',
      title: 'Transactions Table',
      id: 'ID',
      amount: 'Amount',
      category: 'Category',
      behavior: 'Behavior',
      createdAt: 'Created At',
      date: 'Date',
      description: 'Description',
      actions: 'Actions',
      editTransaction: 'Edit Transaction',
      createTransaction: 'Create New Transaction',
      createAnother: 'Create another transaction',
      searchLabel: 'Search',
      searchClear: 'Clear search',
      searchPlaceholder:
        'Filters: start, end, category, type, behavior, source. Use -key:value to exclude, commas for OR, quotes for spaces.',
      searchInvalidFilter: 'Not a valid filter, searched as text',
      count: 'transactions',
      countOne: 'transaction',
      shown: 'shown',
      loadMore: 'Load more',
      confirmDelete: 'Confirm Delete',
      deleteConfirmMessage:
        'Are you sure you want to delete this transaction? This action cannot be undone.',
      source: 'Source',
      currency: 'Currency',
      type: 'Type',
      noDescription: 'No description',
      updateSuccess: 'Transaction updated successfully',
      deleteSuccess: 'Transaction deleted successfully',
      updateFailed: 'Failed to update transaction',
      deleteFailed: 'Failed to delete transaction',
      createSuccess: 'Transaction created successfully',
      createFailed: 'Failed to create transaction',
      amountRequired: 'Amount must be greater than 0',
      summary: 'Summary',
      totalIncome: 'Total Income',
      totalExpense: 'Total Expense',
      net: 'Net',
      byCategory: 'By Category',
    },
    assets: {
      title: 'Asset Management',
      createAsset: 'Create Asset',
      editAsset: 'Edit Asset',
      assetType: 'Type',
      assetName: 'Name',
      currentBalance: 'Current Balance',
      currency: 'Currency',
      summary: 'Summary',
      totalAssets: 'Total Assets',
      totalBalance: 'Total Balance',
      showBalance: 'Show balance',
      hideBalance: 'Hide balance',
      byType: 'By Type',
      asset: 'asset',
      assets: 'assets',
      confirmDelete: 'Confirm Delete',
      deleteConfirmMessage:
        'Are you sure you want to delete this asset? This action cannot be undone.',
      createSuccess: 'Asset created successfully',
      createFailed: 'Failed to create asset',
      updateSuccess: 'Asset updated successfully',
      updateFailed: 'Failed to update asset',
      deleteSuccess: 'Asset deleted successfully',
      deleteFailed: 'Failed to delete asset',
      nameRequired: 'Name is required',
      typeRequired: 'Type is required',
      currentBalanceInvalid: 'Current balance must be a valid number',
      expensable: 'Can pay expenses',
      type: {
        CASH: 'Cash',
        BANK: 'Bank',
        INVESTMENT: 'Investment',
        PHYSICAL: 'Physical',
        BALANCE: 'Balance account',
        SAVING: 'Savings',
        GOLD: 'Gold',
      },
      subType: 'Kind',
    },
    categories: {
      NONE: 'None',
      FOOD: 'Dining',
      GROCERY: 'Grocery',
      BEVERAGE: 'Beverage',
      TRANSPORTATION: 'Transportation',
      ENTERTAINMENT: 'Entertainment',
      UTILITIES: 'Utilities',
      HEALTHCARE: 'Healthcare',
      EDUCATION: 'Education',
      SHOPPING: 'Shopping',
      TRAVEL: 'Travel',
      SALARY: 'Salary',
      BUSINESS: 'Business',
      INVESTMENT: 'Investment',
      SUPPORT: 'Support',
      OTHER: 'Other',
    },
    insights: {
      title: 'Insights',
      budgetVsActual: 'Budget vs Actual',
      spendingTrends: 'Spending Trends',
      categoryBreakdown: 'Category Breakdown',
      monthlyComparison: 'Monthly Comparison',
      savingsProgress: 'Savings Progress',
      savings: 'Savings',
      projected: 'Projected',
      total: 'Total',
      chartLoadError: 'Could not load chart',
    },
  },
  vi: {
    common: {
      save: 'Lưu',
      cancel: 'Hủy',
      edit: 'Sửa',
      delete: 'Xóa',
      create: 'Tạo mới',
      noData: 'Không có dữ liệu',
      label: 'Nhãn',
      startDate: 'Ngày bắt đầu',
      endDate: 'Ngày kết thúc',
      done: 'Xong',
    },
    tabs: {
      overview: 'Tổng quan',
      transactions: 'Giao dịch',
      budgets: 'Ngân sách',
      assetManagement: 'Quản lý tài sản',
      asset: 'Tài sản',
      AssetManagement: 'Quản lý tài sản',
      AssetMangement: 'Quản lý tài sản',
    },
    overview: {
      dailySpends: 'Chi tiêu hàng ngày',
      dailyMoneyMix: 'Phân bổ chi tiêu',
      weeklyMoneyMix: 'Phân bổ chi tiêu tuần',
      monthlyMoneyMix: 'Phân bổ chi tiêu tháng',
      todayMoneyMix: 'Phân bổ chi tiêu',
      weekMoneyMix: 'Phân bổ chi tiêu',
      monthMoneyMix: 'Phân bổ chi tiêu',
      yearMoneyMix: 'Phân bổ chi tiêu',
      customMoneyMix: 'Phân bổ chi tiêu',
      today: 'Hôm nay',
      thisWeek: 'Tuần này',
      thisMonth: 'Tháng này',
      thisYear: 'Năm nay',
      lastMonth: 'Tháng trước',
      allTime: 'Tất cả',
      custom: 'Tùy chỉnh',
      transactionList: 'Danh sách giao dịch',
      selectBudget: 'Chọn ngân sách',
      noBudgetsAvailable: 'Không có ngân sách',
      selectSource: 'Chọn nguồn tiền',
      noSourcesAvailable: 'Không có nguồn tiền',
      weeklyComparison: 'So sánh theo tuần',
      previousWeek: 'Tuần trước',
      currentWeek: 'Tuần này',
      currentWeekTransactions: 'Giao dịch tuần này',
      topTransactions: 'Top 5 giao dịch',
      spent: 'Đã chi',
      fixedVariable: 'Cố định / Biến đổi',
      savingsRate: 'Tỷ lệ tiết kiệm',
      topCategory: 'Danh mục nhiều nhất',
      categoryMix: 'Cơ cấu danh mục',
      byDay: 'Theo ngày',
      vsLastWeek: 'So với tuần trước',
      all: 'Tất cả',
      showingAll: 'Đang hiển thị tất cả danh mục',
      showing: 'Đang hiển thị',
      fixedLabel: 'Cố định',
      variableLabel: 'Biến đổi',
      periodLabel: 'Kỳ',
      top: 'Nhiều nhất',
      moreStats: 'Tóm tắt Budtr',
      total: 'Tổng',
    },
    daysShort: {
      sunday: 'CN',
      monday: 'T2',
      tuesday: 'T3',
      wednesday: 'T4',
      thursday: 'T5',
      friday: 'T6',
      saturday: 'T7',
    },
    days: {
      sunday: 'Chủ nhật',
      monday: 'Thứ hai',
      tuesday: 'Thứ ba',
      wednesday: 'Thứ tư',
      thursday: 'Thứ năm',
      friday: 'Thứ sáu',
      saturday: 'Thứ bảy',
    },
    transactions: {
      INCOME: 'Thu nhập',
      EXPENSE: 'Chi tiêu',
      TRANSFER: 'Chuyển khoản',
      fromAsset: 'Từ',
      toAsset: 'Đến',
      selectTargetAsset: 'Chọn nguồn nhận',
      sourceRequired: 'Chọn nguồn tiền',
      targetRequired: 'Chọn nguồn nhận',
      sameAssetError: 'Nguồn gửi và nguồn nhận phải khác nhau',
      sameCurrencyHint: 'Chỉ có thể chọn nguồn cùng loại tiền tệ',
      FIXED: 'Cố định',
      VARIABLE: 'Đột xuất',
      title: 'Bảng giao dịch',
      id: 'ID',
      amount: 'Số tiền',
      category: 'Danh mục',
      behavior: 'Hành vi giao dịch',
      createdAt: 'Ngày tạo',
      date: 'Ngày',
      description: 'Mô tả',
      actions: 'Hành động',
      editTransaction: 'Sửa giao dịch',
      createTransaction: 'Tạo giao dịch mới',
      createAnother: 'Tạo giao dịch khác',
      searchLabel: 'Tìm kiếm',
      searchClear: 'Xóa tìm kiếm',
      searchPlaceholder:
        'Bộ lọc: start, end, category, type, behavior, source. Dùng -key:value để loại trừ, dấu phẩy cho HOẶC, dấu ngoặc kép cho khoảng trắng.',
      searchInvalidFilter: 'Bộ lọc không hợp lệ, tìm như văn bản',
      count: 'giao dịch',
      countOne: 'giao dịch',
      shown: 'đang hiển thị',
      loadMore: 'Xem thêm',
      confirmDelete: 'Xác nhận xóa',
      deleteConfirmMessage:
        'Bạn có chắc chắn muốn xóa giao dịch này? Hành động này không thể hoàn tác.',
      source: 'Nguồn',
      currency: 'Tiền tệ',
      type: 'Loại',
      noDescription: 'Không có mô tả',
      updateSuccess: 'Cập nhật giao dịch thành công',
      deleteSuccess: 'Xóa giao dịch thành công',
      updateFailed: 'Cập nhật giao dịch thất bại',
      deleteFailed: 'Xóa giao dịch thất bại',
      createSuccess: 'Tạo giao dịch thành công',
      createFailed: 'Tạo giao dịch thất bại',
      amountRequired: 'Số tiền phải lớn hơn 0',
      summary: 'Tổng kết',
      totalIncome: 'Tổng thu',
      totalExpense: 'Tổng chi',
      net: 'Còn lại',
      byCategory: 'Theo danh mục',
    },
    assets: {
      title: 'Quản lý tài sản',
      createAsset: 'Tạo tài sản',
      editAsset: 'Sửa tài sản',
      assetType: 'Loại tài sản',
      assetName: 'Tên',
      currentBalance: 'Số dư hiện tại',
      currency: 'Đơn vị tiền tệ',
      summary: 'Tổng kết',
      totalAssets: 'Tổng tài sản',
      totalBalance: 'Tổng số dư',
      showBalance: 'Hiện số dư',
      hideBalance: 'Ẩn số dư',
      byType: 'Theo loại',
      asset: 'tài sản',
      assets: 'tài sản',
      confirmDelete: 'Xác nhận xóa',
      deleteConfirmMessage:
        'Bạn có chắc chắn muốn xóa tài sản này? Hành động này không thể hoàn tác.',
      createSuccess: 'Tạo tài sản thành công',
      createFailed: 'Tạo tài sản thất bại',
      updateSuccess: 'Cập nhật tài sản thành công',
      updateFailed: 'Cập nhật tài sản thất bại',
      deleteSuccess: 'Xóa tài sản thành công',
      deleteFailed: 'Xóa tài sản thất bại',
      nameRequired: 'Tên là bắt buộc',
      typeRequired: 'Loại tài sản là bắt buộc',
      currentBalanceInvalid: 'Số dư hiện tại phải là số hợp lệ',
      expensable: 'Dùng để chi tiêu',
      type: {
        CASH: 'Tiền mặt',
        BANK: 'Ngân hàng',
        INVESTMENT: 'Đầu tư',
        PHYSICAL: 'Tài sản vật chất',
        BALANCE: 'Tài khoản thanh toán',
        SAVING: 'Tiết kiệm',
        GOLD: 'Vàng',
      },
      subType: 'Phân loại',
    },
    categories: {
      NONE: 'Không có',
      FOOD: 'Ăn ngoài',
      GROCERY: 'Đi chợ',
      BEVERAGE: 'Đồ uống',
      TRANSPORTATION: 'Di chuyển',
      ENTERTAINMENT: 'Giải trí',
      UTILITIES: 'Tiện ích',
      HEALTHCARE: 'Y tế',
      EDUCATION: 'Giáo dục',
      SHOPPING: 'Mua sắm',
      TRAVEL: 'Du lịch',
      SALARY: 'Lương',
      BUSINESS: 'Kinh doanh',
      INVESTMENT: 'Đầu tư',
      SUPPORT: 'Hỗ trợ',
      OTHER: 'Khác',
    },
    insights: {
      title: 'Phân tích',
      budgetVsActual: 'Ngân sách vs Thực tế',
      spendingTrends: 'Xu hướng chi tiêu',
      categoryBreakdown: 'Phân tích danh mục',
      monthlyComparison: 'So sánh theo tháng',
      savingsProgress: 'Tiến độ tiết kiệm',
      savings: 'Tiết kiệm',
      projected: 'Dự kiến',
      total: 'Tổng',
      chartLoadError: 'Không thể tải biểu đồ',
    },
  },
};

/**
 * Hook to initialize budtr translations
 * Adds budtr namespace to shell's i18n instance
 * Returns true when translations are ready
 */
export function useI18n() {
  const i18nInstance = useShellService<i18n>('i18n');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!i18nInstance) {
      setIsReady(false);
      return;
    }

    // Newer shells take the baseline and layer signed server patches on top.
    const { registerNamespace } = i18nInstance as i18n & {
      registerNamespace?: (
        ns: string,
        bundled: Record<string, Record<string, unknown>>
      ) => void;
    };
    if (typeof registerNamespace === 'function') {
      registerNamespace.call(i18nInstance, 'budtr', budtrTranslations);
      setIsReady(true);
      return;
    }

    // Older shell: add budtr translations to each language directly
    Object.entries(budtrTranslations).forEach(([lang, translations]) => {
      // Check if already added to avoid duplicates
      if (!i18nInstance.hasResourceBundle(lang, 'budtr')) {
        i18nInstance.addResourceBundle(
          lang,
          'budtr',
          translations,
          true, // deep merge
          false // don't overwrite
        );
      }
    });

    setIsReady(true);
  }, [i18nInstance]);

  return { i18nInstance, isReady };
}

/**
 * Custom translation hook that uses shell's i18n instance
 * Use this instead of useTranslation from react-i18next
 */
export function useBudtrTranslation() {
  const { i18nInstance, isReady } = useI18n();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    if (!i18nInstance) return;

    // Listen to language changes
    const onLanguageChanged = () => {
      forceUpdate({});
    };

    i18nInstance.on('languageChanged', onLanguageChanged);
    return () => {
      i18nInstance.off('languageChanged', onLanguageChanged);
    };
  }, [i18nInstance]);

  const t = (key: string): string => {
    if (!i18nInstance || !isReady) {
      // console.warn('[Budtr] Translation not ready:', key);
      return key;
    }

    const translated = i18nInstance.t(`budtr:${key}`);
    // console.log(`[Budtr] Translating "${key}" -> "${translated}"`);
    return translated;
  };

  return { t, isReady, i18n: i18nInstance };
}
