import ExcelJS from 'exceljs';

if (typeof window !== 'undefined') {
    window.ExcelJS = (ExcelJS && ExcelJS.Workbook)
        ? ExcelJS
        : (ExcelJS && ExcelJS.default && ExcelJS.default.Workbook ? ExcelJS.default : (window.ExcelJS || ExcelJS));
}
