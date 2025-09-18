import { getExpenses, getProducts } from './firebase';
import { Expense, Product } from '../types/firebase';

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  profit: number;
  profitMargin: number;
  expensesByCategory: { [category: string]: number };
  productSales: { [productName: string]: { quantity: number; revenue: number } };
  period: string;
  lastUpdated: Date;
}

export interface BusinessMetrics {
  dailyProfit: number;
  monthlyProfit: number;
  topExpenseCategory: string;
  topSellingProduct: string;
  averageDailyExpense: number;
  cashFlow: 'positive' | 'negative' | 'neutral';
}

export class ProfitLossCalculator {
  
  /**
   * Calculate comprehensive financial summary for a user
   */
  async calculateFinancialSummary(userId: string, days: number = 30): Promise<FinancialSummary> {
    try {
      // Get expenses and products from the last N days
      const [expenses, products] = await Promise.all([
        getExpenses(userId, 100), // Get more expenses for better analysis
        getProducts(userId, true) // Get active products only
      ]);

      // Filter expenses by date range
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      const recentExpenses = expenses.filter(expense => 
        expense.date >= cutoffDate
      );

      // Calculate totals
      const totalExpenses = this.calculateTotalExpenses(recentExpenses);
      const expensesByCategory = this.groupExpensesByCategory(recentExpenses);
      
      // Calculate revenue from products (mock calculation)
      const { totalRevenue, productSales } = this.calculateRevenue(products);
      
      // Calculate profit and margin
      const profit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

      return {
        totalRevenue,
        totalExpenses,
        profit,
        profitMargin,
        expensesByCategory,
        productSales,
        period: `Last ${days} days`,
        lastUpdated: new Date()
      };

    } catch (error) {
      console.error('Error calculating financial summary:', error);
      // Return empty summary on error
      return this.getEmptyFinancialSummary(days);
    }
  }

  /**
   * Calculate business metrics for dashboard
   */
  async calculateBusinessMetrics(userId: string): Promise<BusinessMetrics> {
    try {
      const [monthlySummary, dailySummary] = await Promise.all([
        this.calculateFinancialSummary(userId, 30),
        this.calculateFinancialSummary(userId, 1)
      ]);

      // Find top expense category
      const topExpenseCategory = Object.entries(monthlySummary.expensesByCategory)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None';

      // Find top selling product
      const topSellingProduct = Object.entries(monthlySummary.productSales)
        .sort(([,a], [,b]) => b.revenue - a.revenue)[0]?.[0] || 'None';

      // Calculate average daily expense
      const averageDailyExpense = monthlySummary.totalExpenses / 30;

      // Determine cash flow trend
      let cashFlow: 'positive' | 'negative' | 'neutral' = 'neutral';
      if (monthlySummary.profit > 1000) cashFlow = 'positive';
      else if (monthlySummary.profit < -1000) cashFlow = 'negative';

      return {
        dailyProfit: dailySummary.profit,
        monthlyProfit: monthlySummary.profit,
        topExpenseCategory,
        topSellingProduct,
        averageDailyExpense,
        cashFlow
      };

    } catch (error) {
      console.error('Error calculating business metrics:', error);
      return this.getEmptyBusinessMetrics();
    }
  }

  /**
   * Calculate total expenses from expense array
   */
  private calculateTotalExpenses(expenses: Expense[]): number {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  }

  /**
   * Group expenses by category and calculate totals
   */
  private groupExpensesByCategory(expenses: Expense[]): { [category: string]: number } {
    const grouped: { [category: string]: number } = {};
    
    expenses.forEach(expense => {
      const category = expense.category || 'Other';
      grouped[category] = (grouped[category] || 0) + expense.amount;
    });
    
    return grouped;
  }

  /**
   * Calculate revenue from products (mock calculation for demo)
   * In a real app, this would come from sales data
   */
  private calculateRevenue(products: Product[]): { totalRevenue: number; productSales: { [productName: string]: { quantity: number; revenue: number } } } {
    let totalRevenue = 0;
    const productSales: { [productName: string]: { quantity: number; revenue: number } } = {};

    products.forEach(product => {
      // Mock sales data - in real app, this would come from actual sales records
      const mockQuantitySold = Math.floor(Math.random() * 20) + 1; // 1-20 units
      const revenue = product.price * mockQuantitySold;
      
      totalRevenue += revenue;
      productSales[product.name] = {
        quantity: mockQuantitySold,
        revenue
      };
    });

    return { totalRevenue, productSales };
  }

  /**
   * Generate expense insights and recommendations
   */
  generateInsights(summary: FinancialSummary): string[] {
    const insights: string[] = [];

    // Profit/Loss insights
    if (summary.profit > 0) {
      insights.push(`🎉 बधाई हो! आपने ${summary.period} में ₹${summary.profit.toFixed(0)} का मुनाफा कमाया है।`);
    } else if (summary.profit < 0) {
      insights.push(`⚠️ ध्यान दें! आपको ${summary.period} में ₹${Math.abs(summary.profit).toFixed(0)} का नुकसान हुआ है।`);
    } else {
      insights.push(`📊 आपका ${summary.period} में ब्रेकईवन रहा है। आय और व्यय बराबर हैं।`);
    }

    // Expense category insights
    const topCategory = Object.entries(summary.expensesByCategory)
      .sort(([,a], [,b]) => b - a)[0];
    
    if (topCategory) {
      const [category, amount] = topCategory;
      const percentage = ((amount / summary.totalExpenses) * 100).toFixed(1);
      insights.push(`📈 आपका सबसे बड़ा खर्च ${category} में है: ₹${amount.toFixed(0)} (${percentage}%)`);
    }

    // Revenue insights
    if (summary.totalRevenue > 0) {
      insights.push(`💰 कुल आय: ₹${summary.totalRevenue.toFixed(0)}, प्रॉफिट मार्जिन: ${summary.profitMargin.toFixed(1)}%`);
    } else {
      insights.push(`💡 अपने प्रोडक्ट्स को बेचना शुरू करें ताकि आय हो सके।`);
    }

    // Recommendations
    if (summary.profitMargin < 10) {
      insights.push(`🎯 सुझाव: अपने प्रॉफिट मार्जिन को बढ़ाने के लिए खर्च कम करें या कीमत बढ़ाएं।`);
    }

    return insights;
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('hi-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Get empty financial summary for error cases
   */
  private getEmptyFinancialSummary(days: number): FinancialSummary {
    return {
      totalRevenue: 0,
      totalExpenses: 0,
      profit: 0,
      profitMargin: 0,
      expensesByCategory: {},
      productSales: {},
      period: `Last ${days} days`,
      lastUpdated: new Date()
    };
  }

  /**
   * Get empty business metrics for error cases
   */
  private getEmptyBusinessMetrics(): BusinessMetrics {
    return {
      dailyProfit: 0,
      monthlyProfit: 0,
      topExpenseCategory: 'None',
      topSellingProduct: 'None',
      averageDailyExpense: 0,
      cashFlow: 'neutral'
    };
  }

  /**
   * Get demo data for testing when Firestore is not available
   */
  getDemoFinancialSummary(): FinancialSummary {
    return {
      totalRevenue: 25000,
      totalExpenses: 18000,
      profit: 7000,
      profitMargin: 28,
      expensesByCategory: {
        'Business': 8000,
        'Transport': 3000,
        'Food': 2500,
        'Utilities': 2000,
        'Other': 2500
      },
      productSales: {
        'Product A': { quantity: 15, revenue: 12000 },
        'Product B': { quantity: 8, revenue: 8000 },
        'Product C': { quantity: 10, revenue: 5000 }
      },
      period: 'Last 30 days (Demo)',
      lastUpdated: new Date()
    };
  }
}

export default new ProfitLossCalculator();