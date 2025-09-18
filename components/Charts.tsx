import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text, Card, Title } from 'react-native-paper';
import {
  PieChart,
  BarChart,
  LineChart,
  ProgressChart
} from 'react-native-chart-kit';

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
  backgroundColor: '#ffffff',
  backgroundGradientFrom: '#ffffff',
  backgroundGradientTo: '#ffffff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
    stroke: '#2196f3',
  },
};

// Category colors for pie chart
const categoryColors = [
  '#FF6384', // Pink
  '#36A2EB', // Blue
  '#FFCE56', // Yellow
  '#4BC0C0', // Teal
  '#9966FF', // Purple
  '#FF9F40', // Orange
  '#FF6384', // Pink (repeat)
  '#C9CBCF'  // Gray
];

export const ExpensePieChart: React.FC<ExpenseChartProps> = ({ expensesByCategory, totalExpenses }) => {
  // Prepare data for pie chart
  const pieData = Object.entries(expensesByCategory).map(([category, amount], index) => ({
    name: category,
    population: amount,
    color: categoryColors[index % categoryColors.length],
    legendFontColor: '#333',
    legendFontSize: 12,
  }));

  if (pieData.length === 0) {
    return (
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>कैटेगरी के अनुसार खर्च</Title>
          <Text style={styles.noDataText}>कोई खर्च डेटा उपलब्ध नहीं</Text>
        </Card.Content>
      </Card>
    );
  }

  return (
    <Card style={styles.chartCard}>
      <Card.Content>
        <Title>कैटेगरी के अनुसार खर्च</Title>
        <Text style={styles.chartSubtitle}>कुल खर्च: ₹{totalExpenses.toFixed(0)}</Text>
        
        <View style={styles.chartContainer}>
          <PieChart
            data={pieData}
            width={screenWidth - 80}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      </Card.Content>
    </Card>
  );
};

export const ExpenseBarChart: React.FC<ExpenseChartProps> = ({ expensesByCategory }) => {
  // Prepare data for bar chart
  const categories = Object.keys(expensesByCategory);
  const amounts = Object.values(expensesByCategory);

  if (categories.length === 0) {
    return (
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>खर्च बार चार्ट</Title>
          <Text style={styles.noDataText}>कोई खर्च डेटा उपलब्ध नहीं</Text>
        </Card.Content>
      </Card>
    );
  }

  const barData = {
    labels: categories.map(cat => cat.substring(0, 8)), // Truncate long labels
    datasets: [
      {
        data: amounts,
        color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
      },
    ],
  };

  return (
    <Card style={styles.chartCard}>
      <Card.Content>
        <Title>कैटेगरी वार खर्च</Title>
        
        <View style={styles.chartContainer}>
          <BarChart
            data={barData}
            width={screenWidth - 80}
            height={220}
            chartConfig={chartConfig}
            yAxisLabel="₹"
            yAxisSuffix=""
            showValuesOnTopOfBars
            fromZero
          />
        </View>
      </Card.Content>
    </Card>
  );
};

export const ProfitLossChart: React.FC<ProfitChartProps> = ({ profit, totalRevenue, totalExpenses }) => {
  // Create progress chart showing profit margin
  const profitMargin = totalRevenue > 0 ? Math.abs(profit) / totalRevenue : 0;
  const progressData = {
    labels: ['प्रॉफिट मार्जिन'],
    data: [Math.min(profitMargin, 1)], // Cap at 100%
  };

  const isProfit = profit >= 0;

  return (
    <Card style={[styles.chartCard, { backgroundColor: isProfit ? '#e8f5e8' : '#ffebee' }]}>
      <Card.Content>
        <Title style={{ color: isProfit ? '#2e7d32' : '#c62828' }}>
          {isProfit ? '🎉 मुनाफा' : '⚠️ नुकसान'}
        </Title>
        
        <View style={styles.profitContainer}>
          <View style={styles.profitItem}>
            <Text style={styles.profitLabel}>कुल आय</Text>
            <Text style={styles.profitValue}>₹{totalRevenue.toFixed(0)}</Text>
          </View>
          
          <View style={styles.profitItem}>
            <Text style={styles.profitLabel}>कुल खर्च</Text>
            <Text style={styles.profitValue}>₹{totalExpenses.toFixed(0)}</Text>
          </View>
          
          <View style={styles.profitItem}>
            <Text style={[styles.profitLabel, { fontWeight: 'bold' }]}>
              {isProfit ? 'मुनाफा' : 'नुकसान'}
            </Text>
            <Text style={[
              styles.profitValue, 
              { 
                color: isProfit ? '#2e7d32' : '#c62828',
                fontWeight: 'bold',
                fontSize: 20
              }
            ]}>
              ₹{Math.abs(profit).toFixed(0)}
            </Text>
          </View>
        </View>

        {totalRevenue > 0 && (
          <View style={styles.chartContainer}>
            <Text style={styles.chartSubtitle}>प्रॉफिट मार्जिन: {(profitMargin * 100).toFixed(1)}%</Text>
            <ProgressChart
              data={progressData}
              width={screenWidth - 80}
              height={120}
              strokeWidth={16}
              radius={32}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => isProfit ? `rgba(46, 125, 50, ${opacity})` : `rgba(198, 40, 40, ${opacity})`,
              }}
              hideLegend
            />
          </View>
        )}
      </Card.Content>
    </Card>
  );
};

export const TrendChart: React.FC<TrendChartProps> = ({ data, labels, title }) => {
  if (data.length === 0) {
    return (
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>{title}</Title>
          <Text style={styles.noDataText}>कोई डेटा उपलब्ध नहीं</Text>
        </Card.Content>
      </Card>
    );
  }

  const lineData = {
    labels: labels.map(label => label.substring(0, 6)), // Truncate labels
    datasets: [
      {
        data: data,
        color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  return (
    <Card style={styles.chartCard}>
      <Card.Content>
        <Title>{title}</Title>
        
        <View style={styles.chartContainer}>
          <LineChart
            data={lineData}
            width={screenWidth - 80}
            height={220}
            chartConfig={chartConfig}
            bezier
            yAxisLabel="₹"
            yAxisSuffix=""
          />
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  chartCard: {
    margin: 8,
    marginVertical: 8,
    elevation: 4,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginVertical: 20,
  },
  profitContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
    flexWrap: 'wrap',
  },
  profitItem: {
    alignItems: 'center',
    minWidth: '30%',
    marginVertical: 4,
  },
  profitLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  profitValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});

// Export all charts as default
const ChartComponents = {
  ExpensePieChart,
  ExpenseBarChart,
  ProfitLossChart,
  TrendChart,
};

export default ChartComponents;