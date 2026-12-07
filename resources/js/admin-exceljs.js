import ExcelJS from 'exceljs';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable, { applyPlugin } from 'jspdf-autotable';

applyPlugin(jsPDF);

if (typeof window !== 'undefined') {
    window.ExcelJS = (ExcelJS && ExcelJS.Workbook)
        ? ExcelJS
        : (ExcelJS && ExcelJS.default && ExcelJS.default.Workbook ? ExcelJS.default : (window.ExcelJS || ExcelJS));
    window.XLSX = XLSX;
    window.jsPDF = jsPDF;
    window.jspdf = { jsPDF };
    window.jsPdfAutoTable = autoTable;
}
