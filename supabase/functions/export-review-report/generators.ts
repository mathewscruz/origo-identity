import PDFDocument from "npm:pdfkit@0.15.2";
import ExcelJS from "npm:exceljs@4.4.0";
import type { DecisionExportRow, ExecutionExportRow } from "../_shared/reviewExport.ts";
import { BOLD_FONT, REGULAR_FONT } from "./fonts.ts";

export interface ReviewReportData {
  summary: Record<string, string | number>;
  decisions: DecisionExportRow[];
  execution: ExecutionExportRow[];
}

const BRAND = "16968D";
const DARK = "173F3B";
const BORDER = "D9E4E2";
export const DECISION_COLUMNS = ["Pessoa", "Categoria", "Cargo / empresa", "Área / revalidação", "Perfil / recurso", "Tipo de acesso", "Origem", "Decisão", "Justificativa", "Decidido por", "Decidido em", "Enviado ao agente em"];
export const EXECUTION_COLUMNS = ["Ação", "Conta", "Recurso", "Status", "Resultado", "Processado em"];

function styleHeader(row: ExcelJS.Row) {
  row.font = { name: "Arial", bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${DARK}` } };
  row.alignment = { vertical: "middle", wrapText: true };
  row.height = 30;
  row.eachCell((cell) => { cell.border = { bottom: { style: "thin", color: { argb: `FF${BRAND}` } } }; });
}

function addDataSheet(workbook: ExcelJS.Workbook, name: string, columns: string[], rows: Record<string, string>[]) {
  const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.addRow(columns);
  styleHeader(sheet.getRow(1));
  for (const row of rows) {
    const added = sheet.addRow(columns.map((column) => row[column] ?? "—"));
    added.font = { name: "Arial", size: 9 };
    added.alignment = { vertical: "top", wrapText: true };
    added.height = 32;
  }
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
  columns.forEach((column, index) => {
    const longest = rows.reduce((max, row) => Math.max(max, String(row[column] ?? "").length), column.length);
    sheet.getColumn(index + 1).width = Math.min(52, Math.max(14, Math.round(longest * 0.72)));
  });
  return sheet;
}

export async function generateExcel(report: ReviewReportData): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Órigo Access & Identity";
  workbook.created = new Date();
  workbook.modified = new Date();

  const summary = workbook.addWorksheet("Resumo", { views: [{ showGridLines: false }] });
  summary.getColumn(1).width = 36;
  summary.getColumn(2).width = 82;
  summary.mergeCells("A1:B1");
  const title = summary.getCell("A1");
  title.value = "Órigo Access & Identity — Resultado da revisão de acesso";
  title.font = { name: "Arial", size: 16, bold: true, color: { argb: "FFFFFFFF" } };
  title.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${BRAND}` } };
  title.alignment = { vertical: "middle" };
  summary.getRow(1).height = 38;
  summary.addRow([]);
  for (const [label, value] of Object.entries(report.summary)) {
    const row = summary.addRow([label, value]);
    row.getCell(1).font = { name: "Arial", size: 10, bold: true, color: { argb: `FF${DARK}` } };
    row.getCell(2).font = { name: "Arial", size: 10 };
    row.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F7F6" } };
    row.alignment = { vertical: "top", wrapText: true };
    row.height = 24;
    row.eachCell((cell) => { cell.border = { bottom: { style: "hair", color: { argb: `FF${BORDER}` } } }; });
  }

  addDataSheet(workbook, "Decisões", DECISION_COLUMNS, report.decisions);
  addDataSheet(workbook, "Execução", EXECUTION_COLUMNS, report.execution);
  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer as ArrayBuffer);
}

type PdfDoc = PDFDocument;
interface TableColumn { label: string; width: number }

function drawTable(doc: PdfDoc, columns: TableColumn[], rows: string[][], startY: number) {
  const margin = 36;
  const bottom = doc.page.height - 42;
  let y = startY;

  const header = () => {
    let x = margin;
    doc.font("Body-Bold").fontSize(7).fillColor("#173F3B");
    for (const column of columns) {
      doc.rect(x, y, column.width, 24).fillAndStroke("#EAF4F2", "#C7DCD8");
      doc.fillColor("#173F3B").text(column.label, x + 4, y + 6, { width: column.width - 8, height: 14, ellipsis: true });
      x += column.width;
    }
    y += 24;
  };

  header();
  doc.font("Body").fontSize(6.5);
  for (const row of rows) {
    const heights = row.map((value, index) => doc.heightOfString(value || "—", {
      width: columns[index].width - 8, align: "left", lineGap: 1,
    }));
    const height = Math.max(22, Math.min(110, Math.max(...heights) + 10));
    if (y + height > bottom) {
      doc.addPage();
      y = 36;
      doc.font("Body-Bold").fontSize(7);
      header();
      doc.font("Body").fontSize(6.5);
    }
    let x = margin;
    row.forEach((value, index) => {
      const width = columns[index].width;
      doc.rect(x, y, width, height).strokeColor("#DCE7E5").lineWidth(0.4).stroke();
      const decision = columns[index].label === "Decisão" ? value : "";
      doc.fillColor(decision === "Manter" ? "#18794E" : ["Revogar", "Desligar"].includes(decision) ? "#B42318" : "#263735");
      doc.text(value, x + 4, y + 5, { width: width - 8, height: height - 8, ellipsis: true, lineGap: 1 });
      x += width;
    });
    y += height;
  }
  return y;
}

function addSectionTitle(doc: PdfDoc, title: string, subtitle: string) {
  doc.font("Body-Bold").fontSize(18).fillColor("#173F3B").text(title, 36, 32, { width: 650 });
  doc.font("Body").fontSize(8).fillColor("#5F7370").text(subtitle, 36, 57, { width: 760 });
  doc.moveTo(36, 75).lineTo(doc.page.width - 36, 75).lineWidth(1).strokeColor("#16968D").stroke();
}

export async function generatePdf(report: ReviewReportData): Promise<Uint8Array> {
  const decodeFont = (base64: string) => Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  const regularFont = decodeFont(REGULAR_FONT);
  const boldFont = decodeFont(BOLD_FONT);
  const doc = new PDFDocument({ autoFirstPage: false, size: "A4", layout: "landscape", margin: 36, bufferPages: true, info: {
    Title: String(report.summary["Campanha"] || "Revisão de acesso"),
    Author: "Órigo Access & Identity",
    Subject: "Resultado de campanha de revisão de acesso",
  } });
  doc.registerFont("Body", regularFont);
  doc.registerFont("Body-Bold", boldFont);
  doc.font("Body");
  doc.addPage();
  const chunks: Uint8Array[] = [];
  const finished = new Promise<Uint8Array>((resolve, reject) => {
    doc.on("data", (chunk: Uint8Array) => chunks.push(new Uint8Array(chunk)));
    doc.on("error", reject);
    doc.on("end", () => {
      const length = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const bytes = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      resolve(bytes);
    });
  });

  doc.font("Body-Bold").fontSize(11).fillColor("#16968D").text("ÓRIGO ACCESS & IDENTITY", 36, 30);
  doc.font("Body-Bold").fontSize(22).fillColor("#173F3B").text("Resultado da revisão de acesso", 36, 53, { width: 760 });
  doc.font("Body").fontSize(9).fillColor("#5F7370").text("Relatório gerado para evidência de auditoria externa", 36, 84);
  const entries = Object.entries(report.summary);
  const summaryRows: string[][] = [];
  for (let index = 0; index < entries.length; index += 2) {
    const left = entries[index];
    const right = entries[index + 1];
    summaryRows.push([left[0], String(left[1]), right?.[0] || "", String(right?.[1] ?? "")]);
  }
  drawTable(doc, [
    { label: "Indicador", width: 105 }, { label: "Valor", width: 275 },
    { label: "Indicador", width: 105 }, { label: "Valor", width: 275 },
  ], summaryRows, 112);

  doc.addPage();
  addSectionTitle(doc, "Decisões da campanha", `${report.decisions.length} item(ns) de acesso · uma linha por decisão`);
  const decisionRows = report.decisions.map((row) => [
    `${row["Pessoa"]}\n${row["Categoria"]}`,
    `${row["Cargo / empresa"]}\n${row["Área / revalidação"]}`,
    `${row["Perfil / recurso"]}\n${row["Tipo de acesso"]}`,
    row["Origem"], row["Decisão"], row["Justificativa"], row["Decidido por"], row["Decidido em"], row["Enviado ao agente em"],
  ]);
  drawTable(doc, [
    { label: "Pessoa", width: 100 }, { label: "Cargo / área", width: 100 }, { label: "Acesso", width: 120 },
    { label: "Origem", width: 55 }, { label: "Decisão", width: 48 }, { label: "Justificativa", width: 105 },
    { label: "Decidido por", width: 80 }, { label: "Decidido em", width: 65 }, { label: "Enviado ao agente", width: 87 },
  ], decisionRows, 88);

  doc.addPage();
  addSectionTitle(doc, "Execução pelo Órigo Agente", `${report.execution.length} ação(ões) originada(s) por esta revisão`);
  if (report.execution.length) {
    drawTable(doc, [
      { label: "Ação", width: 115 }, { label: "Conta", width: 140 }, { label: "Recurso", width: 125 },
      { label: "Status", width: 70 }, { label: "Resultado", width: 225 }, { label: "Processado em", width: 85 },
    ], report.execution.map((row) => EXECUTION_COLUMNS.map((column) => row[column])), 88);
  } else {
    doc.font("Body").fontSize(10).fillColor("#5F7370").text("Nenhuma ação de revogação ou desligamento foi necessária nesta campanha.", 36, 100, { width: 740 });
  }

  const range = doc.bufferedPageRange();
  for (let index = range.start; index < range.start + range.count; index++) {
    doc.switchToPage(index);
    const bottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.font("Body").fontSize(7).fillColor("#5F7370").text(
      `Órigo Access & Identity · ${String(report.summary["ID da campanha"])} · Página ${index + 1} de ${range.count}`,
      36, doc.page.height - 27, { width: doc.page.width - 72, align: "center", lineBreak: false },
    );
    doc.page.margins.bottom = bottomMargin;
  }
  doc.end();
  return finished;
}
