const transactionModel = require("../models/transactionModel");
const budgetModel = require("../models/budgetModel");
const { jsPDF } = require('jspdf');
require('jspdf-autotable');
const XLSX = require('xlsx');
const moment = require("moment");

// Export transactions to CSV
const exportToCSV = async (req, res) => {
  try {
    const { userid, startDate, endDate, format = 'csv' } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let query = { userid };
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const transactions = await transactionModel.find(query).sort({ date: -1 });

    if (format === 'csv') {
      // Generate CSV
      const csvHeaders = 'Date,Amount,Type,Category,Description,Reference,Wallet,Currency,Tags\n';
      const csvData = transactions.map(t => 
        `${moment(t.date).format('YYYY-MM-DD')},${t.amount},${t.type},${t.category},${t.description || ''},${t.reference || ''},${t.wallet || 'cash'},${t.currency || 'USD'},${t.tags ? t.tags.join(';') : ''}`
      ).join('\n');

      const csv = csvHeaders + csvData;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=transactions_${moment().format('YYYY-MM-DD')}.csv`);
      res.send(csv);
    } else {
      // Generate Excel
      const worksheet = XLSX.utils.json_to_sheet(transactions.map(t => ({
        Date: moment(t.date).format('YYYY-MM-DD'),
        Amount: t.amount,
        Type: t.type,
        Category: t.category,
        Description: t.description || '',
        Reference: t.reference || '',
        Wallet: t.wallet || 'cash',
        Currency: t.currency || 'USD',
        Tags: t.tags ? t.tags.join(';') : ''
      })));

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
      
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=transactions_${moment().format('YYYY-MM-DD')}.xlsx`);
      res.send(buffer);
    }
  } catch (error) {
    console.error("Export CSV Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Export transactions to PDF
const exportToPDF = async (req, res) => {
  try {
    const { userid, startDate, endDate } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let query = { userid };
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const transactions = await transactionModel.find(query).sort({ date: -1 });

    // Create PDF
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text('Transaction Report', 20, 20);
    
    // Add date range
    doc.setFontSize(12);
    const dateRange = startDate && endDate 
      ? `${moment(startDate).format('MMM DD, YYYY')} - ${moment(endDate).format('MMM DD, YYYY')}`
      : 'All Time';
    doc.text(`Period: ${dateRange}`, 20, 30);
    doc.text(`Generated: ${moment().format('MMM DD, YYYY HH:mm')}`, 20, 35);

    // Add transactions as text (simple approach)
    let yPosition = 50;
    doc.setFontSize(10);
    
    // Headers
    doc.text('Date', 20, yPosition);
    doc.text('Amount', 60, yPosition);
    doc.text('Type', 90, yPosition);
    doc.text('Category', 120, yPosition);
    doc.text('Description', 150, yPosition);
    yPosition += 10;

    // Add transactions
    transactions.forEach(transaction => {
      if (yPosition > 280) { // Start new page if needed
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(moment(transaction.date).format('MMM DD'), 20, yPosition);
      doc.text(`$${transaction.amount.toFixed(2)}`, 60, yPosition);
      doc.text(transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1), 90, yPosition);
      doc.text(transaction.category, 120, yPosition);
      doc.text(transaction.description || '', 150, yPosition);
      yPosition += 8;
    });

    // Add summary
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const netAmount = totalIncome - totalExpense;

    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(14);
    doc.text('Summary', 20, yPosition);
    doc.setFontSize(10);
    doc.text(`Total Income: $${totalIncome.toFixed(2)}`, 20, yPosition + 10);
    doc.text(`Total Expense: $${totalExpense.toFixed(2)}`, 20, yPosition + 20);
    doc.text(`Net Amount: $${netAmount.toFixed(2)}`, 20, yPosition + 30);

    const pdfBuffer = doc.output('arraybuffer');
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=transaction_report_${moment().format('YYYY-MM-DD')}.pdf`);
    res.send(Buffer.from(pdfBuffer));
  } catch (error) {
    console.error("Export PDF Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Import transactions from Excel/CSV
const importTransactions = async (req, res) => {
  try {
    const { userid, transactions } = req.body;
    if (!userid || !transactions || !Array.isArray(transactions)) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID and transactions array are required" 
      });
    }

    const importedTransactions = [];
    const errors = [];

    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i];
      try {
        // Validate required fields
        if (!t.amount || !t.type || !t.category || !t.date) {
          errors.push(`Row ${i + 1}: Missing required fields (amount, type, category, date)`);
          continue;
        }

        // Create transaction
        const newTransaction = new transactionModel({
          userid,
          amount: parseFloat(t.amount),
          type: t.type.toLowerCase(),
          category: t.category,
          description: t.description || '',
          reference: t.reference || '',
          date: new Date(t.date),
          wallet: t.wallet || 'cash',
          currency: t.currency || 'USD',
          tags: t.tags ? t.tags.split(';').map(tag => tag.trim()) : []
        });

        await newTransaction.save();
        importedTransactions.push(newTransaction);
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    res.status(200).json({ 
      success: true, 
      message: `Imported ${importedTransactions.length} transactions successfully`,
      data: {
        imported: importedTransactions.length,
        errors: errors.length,
        errorDetails: errors
      }
    });
  } catch (error) {
    console.error("Import Transactions Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  exportToCSV,
  exportToPDF,
  importTransactions
};
