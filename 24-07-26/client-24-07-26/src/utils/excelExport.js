import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/**
 * Clean JSON to XLSX Excel Export Utility
 * @param {Array} data - Array of objects to export
 * @param {String} fileName - Desired file name prefix
 * @param {String} sheetName - Name of the Excel sheet
 */
export const exportDataToExcel = (data = [], fileName = "Export", sheetName = "Sheet1") => {
  try {
    if (!data || data.length === 0) {
      throw new Error("No data available to export");
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const dateStr = new Date().toISOString().split("T")[0];
    const finalFileName = `${fileName}_${dateStr}.xlsx`;
    saveAs(blob, finalFileName);

    return { success: true, fileName: finalFileName };
  } catch (error) {
    console.error("Excel Export Error:", error);
    throw error;
  }
};
