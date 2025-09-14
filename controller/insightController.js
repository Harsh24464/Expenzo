const insightModel = require("../models/insightModel");
const transactionModel = require("../models/transactionModel");
const moment = require("moment");

// Generate expense analysis insights
const generateExpenseAnalysis = async (req, res) => {
  try {
    const { userid, period = 'monthly' } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const now = moment();
    let startDate, endDate;
    
    switch (period) {
      case 'daily':
        startDate = now.startOf('day').toDate();
        endDate = now.endOf('day').toDate();
        break;
      case 'weekly':
        startDate = now.startOf('week').toDate();
        endDate = now.endOf('week').toDate();
        break;
      case 'monthly':
        startDate = now.startOf('month').toDate();
        endDate = now.endOf('month').toDate();
        break;
      case 'yearly':
        startDate = now.startOf('year').toDate();
        endDate = now.endOf('year').toDate();
        break;
    }

    // Get expense data
    const expenses = await transactionModel.aggregate([
      {
        $match: {
          userid,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Get spending trends (last 6 periods)
    const trendData = [];
    for (let i = 5; i >= 0; i--) {
      const periodStart = moment(startDate).subtract(i, period === 'monthly' ? 'months' : 'weeks').startOf(period === 'monthly' ? 'month' : 'week').toDate();
      const periodEnd = moment(startDate).subtract(i, period === 'monthly' ? 'months' : 'weeks').endOf(period === 'monthly' ? 'month' : 'week').toDate();
      
      const periodExpenses = await transactionModel.aggregate([
        {
          $match: {
            userid,
            type: 'expense',
            date: { $gte: periodStart, $lte: periodEnd }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]);
      
      trendData.push({
        period: moment(periodStart).format(period === 'monthly' ? 'MMM YYYY' : 'MMM DD'),
        amount: periodExpenses.length > 0 ? periodExpenses[0].total : 0
      });
    }

    // Calculate insights
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.total, 0);
    const topCategory = expenses[0];
    const averageExpense = totalExpenses / expenses.length;

    // Generate AI-like insights
    const insights = [];
    
    if (topCategory) {
      insights.push({
        type: 'top_category',
        title: `Your biggest expense this ${period} is ${topCategory._id} 🎯`,
        description: `You spent $${topCategory.total.toFixed(2)} on ${topCategory._id}, which is ${((topCategory.total / totalExpenses) * 100).toFixed(1)}% of your total expenses.`,
        confidence: 95
      });
    }

    if (expenses.length > 0) {
      const avgPerTransaction = totalExpenses / expenses.reduce((sum, exp) => sum + exp.count, 0);
      insights.push({
        type: 'spending_pattern',
        title: `Average spending per transaction: $${avgPerTransaction.toFixed(2)}`,
        description: `You made ${expenses.reduce((sum, exp) => sum + exp.count, 0)} transactions this ${period}.`,
        confidence: 90
      });
    }

    // Save insight to database
    const insight = new insightModel({
      userid,
      type: 'expense_analysis',
      title: `${period.charAt(0).toUpperCase() + period.slice(1)} Expense Analysis`,
      description: `Comprehensive analysis of your ${period} spending patterns`,
      data: {
        expenses,
        trendData,
        totalExpenses,
        topCategory,
        averageExpense,
        insights
      },
      period: {
        startDate,
        endDate,
        type: period
      }
    });

    await insight.save();

    res.status(200).json({ 
      success: true, 
      data: {
        insight,
        expenses,
        trendData,
        totalExpenses,
        insights
      }
    });
  } catch (error) {
    console.error("Generate Expense Analysis Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get spending predictions
const getSpendingPredictions = async (req, res) => {
  try {
    const { userid, months = 3 } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    // Get historical data (last 6 months)
    const sixMonthsAgo = moment().subtract(6, 'months').startOf('month').toDate();
    const now = moment().endOf('month').toDate();

    const historicalData = await transactionModel.aggregate([
      {
        $match: {
          userid,
          type: 'expense',
          date: { $gte: sixMonthsAgo, $lte: now }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            category: '$category'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Simple linear regression for predictions
    const predictions = [];
    const categories = [...new Set(historicalData.map(d => d._id.category))];

    for (const category of categories) {
      const categoryData = historicalData.filter(d => d._id.category === category);
      if (categoryData.length >= 3) {
        // Calculate average monthly spending
        const avgMonthly = categoryData.reduce((sum, d) => sum + d.total, 0) / categoryData.length;
        
        // Predict next months
        for (let i = 1; i <= months; i++) {
          const futureMonth = moment().add(i, 'months');
          predictions.push({
            category,
            month: futureMonth.format('MMM YYYY'),
            predictedAmount: Math.round(avgMonthly * 100) / 100,
            confidence: Math.max(60, 95 - (i * 10)) // Decreasing confidence over time
          });
        }
      }
    }

    res.status(200).json({ 
      success: true, 
      data: {
        predictions,
        historicalData,
        months
      }
    });
  } catch (error) {
    console.error("Get Spending Predictions Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all insights for user
const getAllInsights = async (req, res) => {
  try {
    const { userid, type, limit = 10 } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let query = { userid, isActive: true };
    if (type) {
      query.type = type;
    }

    const insights = await insightModel
      .find(query)
      .sort({ generatedAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({ success: true, data: insights });
  } catch (error) {
    console.error("Get Insights Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  generateExpenseAnalysis,
  getSpendingPredictions,
  getAllInsights
};
