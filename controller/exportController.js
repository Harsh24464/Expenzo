const transactionModel = require("../models/transactionModel");
const { jsPDF } = require('jspdf');
require('jspdf-autotable');
const XLSX = require('xlsx');
const moment = require("moment");

// CSV / Excel export
const exportToCSV = async (req, res) => {
  try {
    const { userid, startDate, endDate, format = 'csv' } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let query = { userid };
    if (startDate && endDate) query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };

    const transactions = await transactionModel.find(query).sort({ date: -1 });

    if (format === 'csv') {
      const csvHeaders = 'Date,Amount,Type,Category,Description,Reference,Wallet,Currency,Tags\n';
      const csvData = transactions.map(t =>
        `${moment(t.date).format('YYYY-MM-DD')},${t.amount},${t.type},${t.category || 'general'},${t.description || ''},${t.reference || ''},${t.wallet || 'cash'},${t.currency || 'INR'},${t.tags ? t.tags.join(';') : ''}`
      ).join('\n');
      const csv = csvHeaders + csvData;
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=transactions_${moment().format('YYYY-MM-DD')}.csv`);
      return res.send(csv);
    }

    const worksheet = XLSX.utils.json_to_sheet(transactions.map(t => ({
      Date: moment(t.date).format('YYYY-MM-DD'),
      Amount: t.amount,
      Type: t.type,
      Category: t.category || 'general',
      Description: t.description || '',
      Reference: t.reference || '',
      Wallet: t.wallet || 'cash',
      Currency: t.currency || 'INR',
      Tags: t.tags ? t.tags.join(';') : ''
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=transactions_${moment().format('YYYY-MM-DD')}.xlsx`);
    return res.send(buffer);
  } catch (error) {
    console.error("Export CSV Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// PDF export
const exportToPDF = async (req, res) => {
  try {
    const { userid, startDate, endDate } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    let query = { userid };
    if (startDate && endDate) query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    const transactions = await transactionModel.find(query).sort({ date: -1 });

    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Transaction Report', 20, 20);
    doc.setFontSize(12);
    const dateRange = startDate && endDate
      ? `${moment(startDate).format('MMM DD, YYYY')} - ${moment(endDate).format('MMM DD, YYYY')}`
      : 'All Time';
    doc.text(`Period: ${dateRange}`, 20, 30);
    doc.text(`Generated: ${moment().format('MMM DD, YYYY HH:mm')}`, 20, 35);

    let y = 50;
    doc.setFontSize(10);
    doc.text('Date', 20, y);
    doc.text('Amount', 60, y);
    doc.text('Type', 90, y);
    doc.text('Category', 120, y);
    doc.text('Description', 150, y);
    y += 10;

    transactions.forEach(t => {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.text(moment(t.date).format('MMM DD'), 20, y);
      doc.text(`₹${t.amount.toFixed(2)}`, 60, y);
      doc.text(t.type.charAt(0).toUpperCase() + t.type.slice(1), 90, y);
      doc.text((t.category || 'general').toString(), 120, y);
      doc.text((t.description || '').toString().slice(0, 30), 150, y);
      y += 8;
    });

    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const net = income - expense;

    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFontSize(14);
    doc.text('Summary', 20, y);
    doc.setFontSize(10);
    doc.text(`Total Income: ₹${income.toFixed(2)}`, 20, y + 10);
    doc.text(`Total Expense: ₹${expense.toFixed(2)}`, 20, y + 20);
    doc.text(`Net Amount: ₹${net.toFixed(2)}`, 20, y + 30);

    const pdfBuffer = doc.output('arraybuffer');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=transaction_report_${moment().format('YYYY-MM-DD')}.pdf`);
    return res.send(Buffer.from(pdfBuffer));
  } catch (error) {
    console.error("Export PDF Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// Robust import
const importTransactions = async (req, res) => {
  try {
    const { userid, transactions } = req.body;
    if (!userid || !transactions || !Array.isArray(transactions)) {
      return res.status(400).json({ success: false, message: "User ID and transactions array are required" });
    }

    const imported = [];
    const errors = [];

    const normalize = (obj) => {
      const out = {};
      Object.keys(obj || {}).forEach(k => { out[k.toLowerCase()] = obj[k]; });
      return out;
    };
    const parseAmount = (v) => {
      if (v === null || v === undefined) return NaN;
      const n = parseFloat(String(v).replace(/[, ]/g, ''));
      return isNaN(n) ? NaN : n;
    };
    const parseDate = (v) => {
      if (!v && v !== 0) return null;
      const m = moment(v, [moment.ISO_8601,'YYYY-MM-DD','DD/MM/YYYY','MM/DD/YYYY','DD-MM-YYYY','MM-DD-YYYY'], true);
      if (m.isValid()) return m.toDate();
      if (typeof v === 'number') {
        const ms = Math.round((v - 25569) * 86400 * 1000);
        const d = new Date(ms);
        return isNaN(d.getTime()) ? null : d;
      }
      if (v && v.$d && !isNaN(new Date(v.$d).getTime())) return new Date(v.$d);
      const d = new Date(v);
      return isNaN(d.getTime()) ? null : d;
    };

    for (let i = 0; i < transactions.length; i++) {
      const raw = transactions[i];
      const t = normalize(raw);
      try {
        const amount = parseAmount(t.amount);
        if (!amount) { errors.push(`Row ${i + 1}: Invalid amount`); continue; }
        const type = (t.type || '').toString().trim().toLowerCase();
        if (type !== 'income' && type !== 'expense') { errors.push(`Row ${i + 1}: Invalid type`); continue; }
        const dateVal = t.date ?? raw.Date ?? raw.date;
        const dt = parseDate(dateVal);
        if (!dt) { errors.push(`Row ${i + 1}: Invalid date`); continue; }

        const doc = new transactionModel({
          userid,
          amount,
          type,
          category: (t.category ?? 'general').toString().trim() || 'general',
          description: (t.description ?? '').toString(),
          reference: (t.reference ?? '').toString(),
          date: dt,
          wallet: (t.wallet ?? 'cash').toString().trim() || 'cash',
          currency: 'INR',
          tags: Array.isArray(raw.tags) ? raw.tags
            : typeof raw.tags === 'string' ? raw.tags.split(';').map(s => s.trim()).filter(Boolean) : []
        });

        await doc.save();
        imported.push(doc);
      } catch (e) {
        errors.push(`Row ${i + 1}: ${e.message}`);
      }
    }

    console.log(`Import complete → imported: ${imported.length}, errors: ${errors.length}`);
    return res.status(200).json({
      success: true,
      message: `Imported ${imported.length} transactions`,
      data: { imported: imported.length, errors: errors.length, errorDetails: errors }
    });
  } catch (error) {
    console.error("Import Transactions Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  exportToCSV,
  exportToPDF,
  importTransactions
};