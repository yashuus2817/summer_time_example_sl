import type { Expense } from '../context/ExpenseContext';

/**
 * Downloads expense data as a CSV spreadsheet
 */
export const exportToCSV = (expenses: Expense[]) => {
  if (expenses.length === 0) return;

  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount (₹)', 'Is Recurring'];
  const rows = expenses.map((exp) => [
    exp.date,
    `"${exp.description.replace(/"/g, '""')}"`,
    exp.category,
    exp.type.toUpperCase(),
    exp.amount.toFixed(2),
    exp.isRecurring ? 'YES' : 'NO',
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `SmartSpend_Report_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Generates a clean printable viewport window and prompts the browser print UI (Save as PDF)
 */
export const exportToPDF = (expenses: Expense[]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow pop-ups to export as PDF.');
    return;
  }

  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const totalExpense = expenses
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalIncome = expenses
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const rowsHTML = expenses
    .map(
      (exp) => `
    <tr>
      <td>${exp.date}</td>
      <td>${exp.description}</td>
      <td><span class="category">${exp.category}</span></td>
      <td class="${exp.type}">${exp.type.toUpperCase()}</td>
      <td class="amount ${exp.type}">
        ${exp.type === 'expense' ? '-' : '+'}₹${exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
      </td>
    </tr>
  `
    )
    .join('');

  printWindow.document.write(`
    <html>
      <head>
        <title>SmartSpend Expense Report - ${dateStr}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1e293b;
            padding: 40px;
            margin: 0;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: 800;
            color: #6366f1;
            letter-spacing: -0.5px;
          }
          .title {
            font-size: 20px;
            color: #475569;
            text-align: right;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-bottom: 35px;
          }
          .summary-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 15px;
          }
          .summary-label {
            font-size: 12px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: 600;
            margin-bottom: 5px;
          }
          .summary-val {
            font-size: 22px;
            font-weight: 700;
          }
          .summary-val.income { color: #10b981; }
          .summary-val.expense { color: #ef4444; }
          .summary-val.neutral { color: #0f172a; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #f1f5f9;
            color: #475569;
            text-align: left;
            font-weight: 600;
            font-size: 13px;
            text-transform: uppercase;
            padding: 12px;
            border-bottom: 2px solid #cbd5e1;
          }
          td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 14px;
          }
          .category {
            background-color: #e0e7ff;
            color: #4338ca;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 500;
          }
          .income {
            font-weight: 600;
            color: #10b981;
          }
          .expense {
            font-weight: 600;
            color: #ef4444;
          }
          .amount {
            text-align: right;
          }
          th.amount {
            text-align: right;
          }
          .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
          }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">SmartSpend</div>
          <div class="title">
            <strong>Financial Report</strong><br>
            <span style="font-size: 13px; color: #94a3b8;">Generated on ${dateStr}</span>
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-label">Total Income</div>
            <div class="summary-val income">+₹${totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Total Expenses</div>
            <div class="summary-val expense">-₹${totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Net Balance</div>
            <div class="summary-val neutral" style="color: ${netBalance >= 0 ? '#10b981' : '#ef4444'}">
              ${netBalance >= 0 ? '+' : ''}₹${netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 15%">Date</th>
              <th style="width: 45%">Description</th>
              <th style="width: 15%">Category</th>
              <th style="width: 10%">Type</th>
              <th style="width: 15%" class="amount">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHTML}
          </tbody>
        </table>

        <div class="footer">
          SmartSpend Expense Tracker &bull; Secure AI-Powered Financial Planning
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 500);
          }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};
