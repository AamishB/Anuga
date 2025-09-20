import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text, Title } from 'react-native-paper';
import {
  PieChart,
  BarChart,
  LineChart,
  ProgressChart
} from 'react-native-chart-kit';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius } from '../config/theme';

const screenWidth = Dimensions.get('window').width;

interface ExpenseChartProps {
  expensesByCategory: { [category: string]: number };
  totalExpenses: number;
}

interface ProfitChartProps {
  profit: number;
  totalRevenue: number;
  totalExpenses: number;
}

interface TrendChartProps {
  data: number[];
  labels: string[];
  title: string;
}

const chartConfig = {
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  backgroundGradientFrom: AnugaColors.cream,
  backgroundGradientTo: AnugaColors.sandalwood,
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(255, 153, 51, ${opacity})`, // Anuga saffron
  labelColor: (opacity = 1) => `rgba(44, 62, 80, ${opacity})`, // Anuga primary text
  style: {
    borderRadius: AnugaBorderRadius.lg,
    paddingRight: 0,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
    stroke: AnugaColors.saffron,
  },
  barPercentage: 0.7,
  fillShadowGradient: AnugaColors.saffron,
  fillShadowGradientOpacity: 1,
};

// Pie Chart Component for Expenses by Category
export const ExpensePieChart: React.FC<ExpenseChartProps> = ({ 
  expensesByCategory, 
  totalExpenses 
}) => {
  // Convert expense data to pie chart format
  const pieData = Object.entries(expensesByCategory).map(([category, amount], index) => {
    const colors = [
      AnugaColors.saffron,
      AnugaColors.indigo,
      AnugaColors.terracotta,
      AnugaColors.success,
      AnugaColors.brass,
      AnugaColors.crimson,
    ];
    
    return {
      name: category,
      population: amount,
      color: colors[index % colors.length],
      legendFontColor: AnugaColors.primaryText,
      legendFontSize: 12,
    };
  });

  if (pieData.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.noDataText}>कोई खर्च डेटा उपलब्ध नहीं</Text>
      </View>
    );
  }

  return (
    <View style={styles.chartContainer}>
      <PieChart
        data={pieData}
        width={screenWidth - 60}
        height={220}
        chartConfig={chartConfig}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute={false}
      />
    </View>
  );
};

// Bar Chart Component for Expenses by Category
export const ExpenseBarChart: React.FC<ExpenseChartProps> = ({ 
  expensesByCategory, 
  totalExpenses 
}) => {
  const labels = Object.keys(expensesByCategory).slice(0, 6); // Limit to 6 categories
  const data = Object.values(expensesByCategory).slice(0, 6);

  if (data.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.noDataText}>कोई खर्च डेटा उपलब्ध नहीं</Text>
      </View>
    );
  }

  const barData = {
    labels: labels.map(label => label.substring(0, 8)), // Truncate labels
    datasets: [
      {
        data,
        colors: labels.map((_, index) => {
          const colors = [
            () => AnugaColors.saffron,
            () => AnugaColors.indigo,
            () => AnugaColors.terracotta,
            () => AnugaColors.success,
            () => AnugaColors.brass,
            () => AnugaColors.crimson,
          ];
          return colors[index % colors.length];
        })
      },
    ],
  };

  return (
    <View style={styles.chartContainer}>
      <BarChart
        data={barData}
        width={screenWidth - 60}
        height={220}
        yAxisLabel="₹"
        yAxisSuffix=""
        chartConfig={chartConfig}
        verticalLabelRotation={30}
        withCustomBarColorFromData={true}
        flatColor={true}
        showBarTops={false}
      />
    </View>
  );
};

// Profit/Loss Chart Component
export const ProfitLossChart: React.FC<ProfitChartProps> = ({ 
  profit, 
  totalRevenue, 
  totalExpenses 
}) => {
  const isProfit = profit >= 0;

  // Create progress chart data
  const progressData = {
    labels: ['Revenue', 'Expenses', 'Profit'], 
    data: [
      totalRevenue > 0 ? Math.min(totalRevenue / Math.max(totalRevenue, totalExpenses, Math.abs(profit)), 1) : 0,
      totalExpenses > 0 ? Math.min(totalExpenses / Math.max(totalRevenue, totalExpenses, Math.abs(profit)), 1) : 0,
      Math.abs(profit) > 0 ? Math.min(Math.abs(profit) / Math.max(totalRevenue, totalExpenses, Math.abs(profit)), 1) : 0,
    ],
    colors: [
      AnugaColors.success, // Revenue - green
      AnugaColors.error,   // Expenses - red  
      isProfit ? AnugaColors.saffron : AnugaColors.warning, // Profit - saffron/warning
    ]
  };

  return (
    <View style={styles.chartContainer}>
      <View style={styles.profitSummary}>
        <View style={styles.profitItem}>
          <Text style={styles.profitLabel}>कुल आमदनी</Text>
          <Text style={[styles.profitValue, { color: AnugaColors.success }]}>
            ₹{totalRevenue.toFixed(2)}
          </Text>
        </View>
        <View style={styles.profitItem}>
          <Text style={styles.profitLabel}>कुल खर्च</Text>
          <Text style={[styles.profitValue, { color: AnugaColors.error }]}>
            ₹{totalExpenses.toFixed(2)}
          </Text>
        </View>
        <View style={styles.profitItem}>
          <Text style={styles.profitLabel}>{isProfit ? 'मुनाफा' : 'नुकसान'}</Text>
          <Text style={[
            styles.profitValue, 
            { color: isProfit ? AnugaColors.saffron : AnugaColors.error }
          ]}>
            ₹{Math.abs(profit).toFixed(2)}
          </Text>
        </View>
      </View>

      <ProgressChart
        data={progressData}
        width={screenWidth - 60}
        height={160}
        strokeWidth={16}
        radius={32}
        chartConfig={chartConfig}
        hideLegend={false}
      />
    </View>
  );
};

// Trend Line Chart Component
export const ExpenseTrendChart: React.FC<TrendChartProps> = ({ 
  data, 
  labels, 
  title 
}) => {
  if (data.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.noDataText}>कोई ट्रेंड डेटा उपलब्ध नहीं</Text>
      </View>
    );
  }

  const lineData = {
    labels: labels.slice(0, 7), // Limit to 7 points for readability
    datasets: [
      {
        data: data.slice(0, 7),
        color: (opacity = 1) => `rgba(255, 153, 51, ${opacity})`, // Saffron line
        strokeWidth: 2,
      },
    ],
  };

  return (
    <View style={styles.chartContainer}>
      <Title style={styles.chartTitle}>{title}</Title>
      <LineChart
        data={lineData}
        width={screenWidth - 60}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chartStyle}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  chartContainer: {
    alignItems: 'center',
    paddingVertical: AnugaSpacing.base,
    backgroundColor: AnugaColors.offWhite,
    borderRadius: AnugaBorderRadius.lg,
    margin: AnugaSpacing.xs,
  },
  chartStyle: {
    marginVertical: AnugaSpacing.xs,
    borderRadius: AnugaBorderRadius.lg,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: AnugaSpacing.sm,
    color: AnugaColors.primaryText,
    textAlign: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: AnugaColors.secondaryText,
    textAlign: 'center',
    paddingVertical: AnugaSpacing['2xl'],
    fontStyle: 'italic',
  },
  profitSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: AnugaSpacing.base,
    width: '100%',
    paddingHorizontal: AnugaSpacing.base,
  },
  profitItem: {
    alignItems: 'center',
    flex: 1,
  },
  profitLabel: {
    fontSize: 12,
    color: AnugaColors.secondaryText,
    marginBottom: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
  profitValue: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default {
  ExpensePieChart,
  ExpenseBarChart, 
  ProfitLossChart,
  ExpenseTrendChart,
};