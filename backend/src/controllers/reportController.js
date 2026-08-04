import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { Order, Product, User } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function dateRangeFilter(req) {
  const { from, to } = req.query;
  const filter = {};
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  return filter;
}

// ---------- Report data builders ----------

async function buildSalesReport(req) {
  const orders = await Order.find(dateRangeFilter(req)).populate('userId', 'name mobile');
  const rows = orders.map((o) => ({
    orderId: String(o._id).slice(-8).toUpperCase(),
    customer: o.userId?.name || '-',
    date: o.createdAt.toISOString().slice(0, 10),
    items: o.items.length,
    amount: o.totalAmount,
    status: o.status,
    paymentStatus: o.paymentStatus,
  }));
  const columns = [
    { header: 'Order ID', key: 'orderId', width: 16 },
    { header: 'Customer', key: 'customer', width: 24 },
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Items', key: 'items', width: 10 },
    { header: 'Amount (₹)', key: 'amount', width: 14 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Payment', key: 'paymentStatus', width: 14 },
  ];
  return { title: 'Sales Report', rows, columns };
}

async function buildProductReport() {
  const products = await Product.find().populate('categoryId', 'name');
  const rows = products.map((p) => ({
    name: p.name,
    sku: p.sku || '-',
    category: p.categoryId?.name || '-',
    price: p.price,
    stock: p.stock,
    status: p.status,
  }));
  const columns = [
    { header: 'Product', key: 'name', width: 28 },
    { header: 'SKU', key: 'sku', width: 16 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Price (₹)', key: 'price', width: 12 },
    { header: 'Stock', key: 'stock', width: 10 },
    { header: 'Status', key: 'status', width: 12 },
  ];
  return { title: 'Product Report', rows, columns };
}

async function buildCustomerReport(req) {
  const users = await User.find({ role: 'customer', ...dateRangeFilter(req) });
  const rows = users.map((u) => ({
    name: u.name,
    mobile: u.mobile,
    email: u.email || '-',
    status: u.status,
    joined: u.createdAt.toISOString().slice(0, 10),
  }));
  const columns = [
    { header: 'Name', key: 'name', width: 24 },
    { header: 'Mobile', key: 'mobile', width: 16 },
    { header: 'Email', key: 'email', width: 26 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Joined', key: 'joined', width: 14 },
  ];
  return { title: 'Customer Report', rows, columns };
}

async function buildOrderReport(req) {
  const orders = await Order.find(dateRangeFilter(req)).populate('userId', 'name mobile');
  const rows = orders.map((o) => ({
    orderId: String(o._id).slice(-8).toUpperCase(),
    customer: o.userId?.name || '-',
    mobile: o.userId?.mobile || '-',
    amount: o.totalAmount,
    status: o.status,
    tracking: o.trackingNumber || '-',
    date: o.createdAt.toISOString().slice(0, 10),
  }));
  const columns = [
    { header: 'Order ID', key: 'orderId', width: 16 },
    { header: 'Customer', key: 'customer', width: 22 },
    { header: 'Mobile', key: 'mobile', width: 16 },
    { header: 'Amount (₹)', key: 'amount', width: 14 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Tracking #', key: 'tracking', width: 16 },
    { header: 'Date', key: 'date', width: 14 },
  ];
  return { title: 'Order Report', rows, columns };
}

async function buildDistributorReport(req) {
  const users = await User.find({ role: 'distributor', ...dateRangeFilter(req) });
  const rows = users.map((u) => ({
    name: u.name,
    mobile: u.mobile,
    referralCode: u.referralCode || '-',
    status: u.status,
    kycStatus: u.kycStatus,
    leftBv: u.leftLegBv,
    rightBv: u.rightLegBv,
    joined: u.createdAt.toISOString().slice(0, 10),
  }));
  const columns = [
    { header: 'Name', key: 'name', width: 22 },
    { header: 'Mobile', key: 'mobile', width: 16 },
    { header: 'Referral Code', key: 'referralCode', width: 16 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'KYC', key: 'kycStatus', width: 12 },
    { header: 'Left BV', key: 'leftBv', width: 10 },
    { header: 'Right BV', key: 'rightBv', width: 10 },
    { header: 'Joined', key: 'joined', width: 14 },
  ];
  return { title: 'Distributor Report', rows, columns };
}

const BUILDERS = {
  sales: buildSalesReport,
  products: buildProductReport,
  customers: buildCustomerReport,
  orders: buildOrderReport,
  distributors: buildDistributorReport,
};

// ---------- Exporters ----------

async function sendExcel(res, report) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(report.title);
  sheet.columns = report.columns;
  sheet.getRow(1).font = { bold: true };
  report.rows.forEach((r) => sheet.addRow(r));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${report.title.replace(/\s+/g, '-')}.xlsx"`);
  await workbook.xlsx.write(res);
  res.end();
}

function sendPdf(res, report) {
  const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${report.title.replace(/\s+/g, '-')}.pdf"`);
  doc.pipe(res);

  doc.fontSize(16).text(report.title, { align: 'center' });
  doc.moveDown();

  const colWidth = (doc.page.width - 60) / report.columns.length;
  let y = doc.y;

  doc.fontSize(9).font('Helvetica-Bold');
  report.columns.forEach((c, i) => doc.text(c.header, 30 + i * colWidth, y, { width: colWidth }));
  doc.moveDown();
  doc.font('Helvetica');

  report.rows.forEach((row) => {
    y = doc.y;
    if (y > doc.page.height - 50) {
      doc.addPage();
      y = doc.y;
    }
    report.columns.forEach((c, i) => {
      doc.text(String(row[c.key] ?? ''), 30 + i * colWidth, y, { width: colWidth });
    });
    doc.moveDown();
  });

  doc.end();
}

// GET /api/admin/reports/:type?format=excel|pdf&from=&to=
export const generateReport = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const format = req.query.format || 'excel';
  const builder = BUILDERS[type];
  if (!builder) return res.status(400).json({ message: 'Unknown report type' });

  const report = await builder(req);
  if (format === 'pdf') return sendPdf(res, report);
  return sendExcel(res, report);
});

// GET /api/admin/reports/:type/preview?from=&to=  (JSON, for on-screen table before export)
export const previewReport = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const builder = BUILDERS[type];
  if (!builder) return res.status(400).json({ message: 'Unknown report type' });
  const report = await builder(req);
  res.json(report);
});
