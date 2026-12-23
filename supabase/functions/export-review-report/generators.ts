import PDFDocument from "npm:pdfkit@0.15.2";
import ExcelJS from "npm:exceljs@4.4.0";
import type { DecisionExportRow, ExecutionExportRow } from "../_shared/reviewExport.ts";
import { BOLD_FONT, REGULAR_FONT } from "./fonts.ts";

export interface ReviewReportData {
  summary: Record<string, string | number>;
  decisions: DecisionExportRow[];
  execution: ExecutionExportRow[];
  notes: string[];
}

const BRAND = "16968D";
const DARK = "173F3B";
const TEXT = "263735";
const MUTED = "5F7370";
const BORDER = "D9E4E2";
const LIGHT = "F1F7F6";
const WHITE = "FFFFFF";
const GREEN = "18794E";
const RED = "B42318";
const AMBER = "A15C07";
const SOURCE = "IAM | Órigo Access & Identity";
const argb = (color: string) => `FF${color}`;
const hex = (color: string) => `#${color}`;

export const DECISION_COLUMNS = ["Pessoa", "Categoria", "Cargo / empresa", "Área / revalidação", "Perfil / recurso", "Tipo de acesso", "Origem", "Decisão", "Decidido por", "Decidido em", "Enviado ao agente em"];
export const EXECUTION_COLUMNS = ["Ação", "Conta", "Recurso", "Status", "Resultado", "Processado em"];

type Metric = { label: string; value: string | number; color?: string };
const formatMetric = (value: string | number) => typeof value === "number" ? value.toLocaleString("pt-BR") : value;
function revokedKey(summary: Record<string, string | number>) {
  return summary["Desligados"] === undefined ? "Revogados" : "Desligados";
}

function metrics(summary: Record<string, string | number>): Metric[] {
  return [
    { label: "Pessoas", value: summary["Pessoas"] },
    { label: "Itens de acesso", value: summary["Itens de acesso"] },
    { label: "Mantidos", value: summary["Mantidos"], color: GREEN },
    { label: revokedKey(summary), value: summary[revokedKey(summary)], color: RED },
    { label: "Execuções concluídas", value: summary["Execuções concluídas"], color: GREEN },
    { label: "Sem decisão", value: summary["Sem decisão"], color: AMBER },
    { label: "Ações do Hermes", value: summary["Ações do Hermes"] },
    { label: "Execuções pendentes", value: summary["Execuções pendentes"], color: AMBER },
  ];
}

function styleHeader(row: ExcelJS.Row) {
  row.font = { name: "Arial", bold: true, color: { argb: argb(WHITE) }, size: 10 };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(DARK) } };
  row.alignment = { vertical: "middle", wrapText: true };
  row.height = 30;
  row.eachCell((cell) => {
    cell.border = { bottom: { style: "medium", color: { argb: argb(BRAND) } } };
  });
}

function decisionFont(value: string): Partial<ExcelJS.Font> {
  if (value === "Manter" || value === "Concluído") return { bold: true, color: { argb: argb(GREEN) } };
  if (["Revogar", "Desligar", "Falhou", "Recusado"].includes(value)) return { bold: true, color: { argb: argb(RED) } };
  if (["Sem decisão", "Pendente", "Aguardando aprovação", "Executando"].includes(value)) return { bold: true, color: { argb: argb(AMBER) } };
  return {};
}

function printSetup(sheet: ExcelJS.Worksheet, repeatHeader = false) {
  sheet.pageSetup = {
    paperSize: 9,
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: { left: 0.25, right: 0.25, top: 0.45, bottom: 0.45, header: 0.2, footer: 0.2 },
    ...(repeatHeader ? { printTitlesRow: "1:1" } : {}),
  };
  sheet.headerFooter.oddFooter = "&CPágina &P de &N";
}

function addDataSheet(workbook: ExcelJS.Workbook, name: string, columns: string[], rows: Record<string, string>[]) {
  const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1, showGridLines: false }] });
  sheet.addRow(columns);
  styleHeader(sheet.getRow(1));
  rows.forEach((row, rowIndex) => {
    const added = sheet.addRow(columns.map((column) => row[column] ?? "—"));
    added.font = { name: "Arial", size: 9, color: { argb: argb(TEXT) } };
    added.alignment = { vertical: "top", wrapText: true };
    added.height = 30;
    if (rowIndex % 2 === 1) {
      added.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb("F6FAF9") } };
      });
    }
    columns.forEach((column, columnIndex) => {
      const cell = added.getCell(columnIndex + 1);
      cell.border = { bottom: { style: "hair", color: { argb: argb(BORDER) } } };
      if (column === "Decisão" || column === "Status") {
        cell.font = { name: "Arial", size: 9, ...decisionFont(String(cell.value ?? "")) };
      }
    });
  });
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
  columns.forEach((column, index) => {
    const longest = rows.reduce((max, row) => Math.max(max, String(row[column] ?? "").length), column.length);
    const cap = column === "Resultado" ? 60 : 42;
    sheet.getColumn(index + 1).width = Math.min(cap, Math.max(14, Math.round(longest * 0.7)));
  });
  printSetup(sheet, true);
  return sheet;
}

function paintRange(sheet: ExcelJS.Worksheet, firstRow: number, lastRow: number, firstCol: number, lastCol: number, fill: string) {
  for (let row = firstRow; row <= lastRow; row++) {
    for (let col = firstCol; col <= lastCol; col++) {
      sheet.getCell(row, col).fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(fill) } };
      sheet.getCell(row, col).border = {
        top: { style: "hair", color: { argb: argb(BORDER) } },
        left: { style: "hair", color: { argb: argb(BORDER) } },
        bottom: { style: "hair", color: { argb: argb(BORDER) } },
        right: { style: "hair", color: { argb: argb(BORDER) } },
      };
    }
  }
}

function mergedText(sheet: ExcelJS.Worksheet, range: string, value: string | number, font: Partial<ExcelJS.Font>, alignment: Partial<ExcelJS.Alignment> = {}) {
  sheet.mergeCells(range);
  const cell = sheet.getCell(range.split(":")[0]);
  cell.value = value;
  cell.font = { name: "Arial", size: 10, color: { argb: argb(TEXT) }, ...font };
  cell.alignment = { vertical: "middle", wrapText: true, ...alignment };
  return cell;
}

function addExcelMetric(sheet: ExcelJS.Worksheet, metric: Metric, row: number, firstCol: number) {
  const lastCol = firstCol + 1;
  paintRange(sheet, row, row + 2, firstCol, lastCol, "F7FAF9");
  mergedText(sheet, `${sheet.getCell(row, firstCol).address}:${sheet.getCell(row, lastCol).address}`, metric.label.toUpperCase(), {
    size: 8, bold: true, color: { argb: argb(MUTED) },
  }, { horizontal: "center" });
  mergedText(sheet, `${sheet.getCell(row + 1, firstCol).address}:${sheet.getCell(row + 2, lastCol).address}`, metric.value, {
    size: 20, bold: true, color: { argb: argb(metric.color || DARK) },
  }, { horizontal: "center" });
  if (typeof metric.value === "number") sheet.getCell(row + 1, firstCol).numFmt = "#,##0";
}

export async function generateExcel(report: ReviewReportData): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = SOURCE;
  workbook.lastModifiedBy = SOURCE;
  workbook.created = new Date();
  workbook.modified = new Date();

  const summary = workbook.addWorksheet("Resumo executivo", { views: [{ showGridLines: false }] });
  for (let column = 1; column <= 8; column++) summary.getColumn(column).width = 18;
  paintRange(summary, 1, 2, 1, 8, DARK);
  mergedText(summary, "A1:H1", "ÓRIGO ACCESS & IDENTITY", { size: 11, bold: true, color: { argb: argb(WHITE) } });
  mergedText(summary, "A2:H2", "EVIDÊNCIA EXECUTIVA DE REVISÃO DE ACESSO", { size: 15, bold: true, color: { argb: argb(WHITE) } });
  summary.getRow(1).height = 25;
  summary.getRow(2).height = 32;
  mergedText(summary, "A4:H4", String(report.summary["Campanha"]), { size: 17, bold: true, color: { argb: argb(DARK) } });
  mergedText(summary, "A5:H5", `${report.summary["Tipo"]} · ${report.summary["Aplicação"]} · ${report.summary["Status"]}`, { size: 10, color: { argb: argb(MUTED) } });
  summary.getRow(4).height = 30;
  summary.getRow(5).height = 22;

  const cards = metrics(report.summary);
  cards.slice(0, 4).forEach((metric, index) => addExcelMetric(summary, metric, 7, 1 + index * 2));
  cards.slice(4).forEach((metric, index) => addExcelMetric(summary, metric, 11, 1 + index * 2));
  for (const row of [7, 11]) {
    summary.getRow(row).height = 18;
    summary.getRow(row + 1).height = 25;
    summary.getRow(row + 2).height = 20;
  }

  mergedText(summary, "A15:H15", "IDENTIFICAÇÃO E RASTREABILIDADE", { size: 9, bold: true, color: { argb: argb(BRAND) } });
  const left = [
    ["Aplicação", report.summary["Aplicação"]],
    ["Tipo", report.summary["Tipo"]],
    ["Responsável", report.summary["Responsável"]],
    ["Período", `${report.summary["Data de início"]} — ${report.summary["Prazo"]}`],
    ["Concluída em", report.summary["Concluída em"]],
  ];
  const right = [
    ["Status", report.summary["Status"]],
    ["Criado por", report.summary["Criado por"]],
    ["Gerado por", report.summary["Gerado por"]],
    ["Gerado em", report.summary["Gerado em"]],
    ["Encerrada por", report.summary["Encerrada por"]],
  ];
  for (let index = 0; index < left.length; index++) {
    const row = 16 + index;
    summary.getRow(row).height = 24;
    summary.getCell(row, 1).value = left[index][0];
    summary.getCell(row, 1).font = { name: "Arial", size: 9, bold: true, color: { argb: argb(MUTED) } };
    summary.getCell(row, 1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(LIGHT) } };
    mergedText(summary, `B${row}:D${row}`, left[index][1], { size: 9 });
    summary.getCell(row, 5).value = right[index][0];
    summary.getCell(row, 5).font = { name: "Arial", size: 9, bold: true, color: { argb: argb(MUTED) } };
    summary.getCell(row, 5).fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(LIGHT) } };
    mergedText(summary, `F${row}:H${row}`, right[index][1], { size: 9 });
  }
  summary.getCell("A21").value = "ID da campanha";
  summary.getCell("A21").font = { name: "Arial", size: 9, bold: true, color: { argb: argb(MUTED) } };
  summary.getCell("A21").fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(LIGHT) } };
  mergedText(summary, "B21:H21", String(report.summary["ID da campanha"]), { size: 9 });
  mergedText(summary, "A22:H22", `Execuções com falha: ${report.summary["Execuções com falha"]} · Execuções canceladas / recusadas: ${report.summary["Execuções canceladas / recusadas"]}`, {
    size: 9, color: { argb: argb(MUTED) },
  });

  if (report.notes.length) {
    paintRange(summary, 24, 26, 1, 8, "EAF4F2");
    mergedText(summary, "A24:H24", "NOTA DE INTEGRAÇÃO — CMS", { size: 9, bold: true, color: { argb: argb(BRAND) } });
    mergedText(summary, "A25:H26", report.notes.join("\n"), { size: 10, color: { argb: argb(DARK) } });
    summary.getRow(24).height = 20;
    summary.getRow(25).height = 25;
    summary.getRow(26).height = 25;
  }
  mergedText(summary, "A28:H28", `Criado por IAM · Gerado por ${report.summary["Gerado por"]} · Exportação registrada na Auditoria do IAM`, {
    size: 8, color: { argb: argb(MUTED) },
  }, { horizontal: "center" });
  summary.pageSetup.printArea = "A1:H28";
  printSetup(summary);

  addDataSheet(workbook, "Decisões", DECISION_COLUMNS, report.decisions);
  addDataSheet(workbook, "Execução", EXECUTION_COLUMNS, report.execution);
  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer as ArrayBuffer);
}

type PdfDoc = PDFDocument;
interface TableColumn { label: string; width: number }

function pdfValueColor(label: string, value: string) {
  if (label === "Decisão" || label === "Status") {
    const color = decisionFont(value).color?.argb;
    if (color) return hex(color.slice(-6));
  }
  return hex(TEXT);
}

function drawTable(doc: PdfDoc, columns: TableColumn[], rows: string[][], startY: number) {
  const margin = 40;
  const bottom = doc.page.height - 44;
  let y = startY;
  const header = () => {
    let x = margin;
    doc.font("Body-Bold").fontSize(7);
    for (const column of columns) {
      doc.rect(x, y, column.width, 30).fillAndStroke(hex(DARK), hex(DARK));
      doc.fillColor(hex(WHITE)).text(column.label, x + 5, y + 7, { width: column.width - 10, height: 19, ellipsis: true });
      x += column.width;
    }
    y += 30;
  };

  header();
  doc.font("Body").fontSize(7);
  rows.forEach((row, rowIndex) => {
    const heights = row.map((value, index) => doc.heightOfString(value || "—", {
      width: columns[index].width - 10, align: "left", lineGap: 1.2,
    }));
    const height = Math.max(25, Math.min(110, Math.max(...heights) + 12));
    if (y + height > bottom) {
      doc.addPage();
      y = 36;
      doc.font("Body-Bold").fontSize(7);
      header();
      doc.font("Body").fontSize(7);
    }
    let x = margin;
    row.forEach((value, index) => {
      const width = columns[index].width;
      const background = rowIndex % 2 === 1 ? "#F5F9F8" : "#FFFFFF";
      doc.rect(x, y, width, height).fillAndStroke(background, hex(BORDER));
      doc.font(columns[index].label === "Decisão" || columns[index].label === "Status" ? "Body-Bold" : "Body");
      doc.fillColor(pdfValueColor(columns[index].label, value));
      doc.text(value, x + 5, y + 6, { width: width - 10, height: height - 10, ellipsis: true, lineGap: 1.2 });
      doc.font("Body");
      x += width;
    });
    y += height;
  });
  return y;
}

function addSectionTitle(doc: PdfDoc, title: string, subtitle: string) {
  doc.font("Body-Bold").fontSize(7).fillColor(hex(BRAND)).text("ÓRIGO ACCESS & IDENTITY · EVIDÊNCIA DE AUDITORIA", 40, 23);
  doc.font("Body-Bold").fontSize(17).fillColor(hex(DARK)).text(title, 40, 43, { width: 650 });
  doc.font("Body").fontSize(8).fillColor(hex(MUTED)).text(subtitle, 40, 68, { width: 720 });
  doc.moveTo(40, 86).lineTo(doc.page.width - 40, 86).lineWidth(1).strokeColor(hex(BRAND)).stroke();
}

function drawPdfMetric(doc: PdfDoc, metric: Metric, x: number, y: number, width: number) {
  doc.roundedRect(x, y, width, 68, 5).fillAndStroke("#F7FAF9", hex(BORDER));
  doc.font("Body-Bold").fontSize(7).fillColor(hex(MUTED)).text(metric.label.toUpperCase(), x + 10, y + 11, {
    width: width - 20, height: 18, ellipsis: true,
  });
  doc.font("Body-Bold").fontSize(21).fillColor(hex(metric.color || DARK)).text(String(formatMetric(metric.value)), x + 10, y + 34, {
    width: width - 20, height: 25, ellipsis: true,
  });
}

function drawMetadata(doc: PdfDoc, label: string, value: string | number, x: number, y: number, width: number) {
  doc.font("Body-Bold").fontSize(7).fillColor(hex(MUTED)).text(label.toUpperCase(), x, y, { width, height: 10, ellipsis: true });
  doc.font("Body").fontSize(8.5).fillColor(hex(TEXT)).text(String(value), x, y + 12, { width, height: 13, ellipsis: true });
}

function drawExecutiveSummary(doc: PdfDoc, report: ReviewReportData) {
  const width = doc.page.width - 80;
  doc.rect(0, 0, doc.page.width, 7).fill(hex(BRAND));
  doc.font("Body-Bold").fontSize(11).fillColor(hex(BRAND)).text("ÓRIGO ACCESS & IDENTITY", 40, 25);
  doc.roundedRect(doc.page.width - 190, 22, 150, 24, 12).fillAndStroke("#EAF4F2", "#C7DCD8");
  doc.font("Body-Bold").fontSize(7.5).fillColor(hex(DARK)).text("EVIDÊNCIA DE AUDITORIA", doc.page.width - 180, 30, { width: 130, align: "center" });
  doc.font("Body-Bold").fontSize(20).fillColor(hex(DARK)).text(String(report.summary["Campanha"]), 40, 61, {
    width: doc.page.width - 100, height: 45, ellipsis: true, lineGap: 1,
  });
  doc.font("Body").fontSize(9).fillColor(hex(MUTED)).text("Relatório executivo de revisão de acesso", 40, 112);
  doc.moveTo(40, 135).lineTo(doc.page.width - 40, 135).lineWidth(1).strokeColor(hex(BORDER)).stroke();

  const cards = metrics(report.summary).slice(0, 5);
  const gap = 10;
  const cardWidth = (width - gap * 4) / 5;
  cards.forEach((metric, index) => drawPdfMetric(doc, metric, 40 + index * (cardWidth + gap), 150, cardWidth));
  const executionLine = `Sem decisão: ${report.summary["Sem decisão"]}   ·   Ações do Hermes: ${report.summary["Ações do Hermes"]}   ·   Pendentes: ${report.summary["Execuções pendentes"]}   ·   Falhas: ${report.summary["Execuções com falha"]}   ·   Canceladas / recusadas: ${report.summary["Execuções canceladas / recusadas"]}`;
  doc.font("Body").fontSize(7.5).fillColor(hex(MUTED)).text(executionLine, 40, 229, { width, align: "center", height: 12, ellipsis: true });

  doc.font("Body-Bold").fontSize(9).fillColor(hex(BRAND)).text("IDENTIFICAÇÃO E RASTREABILIDADE", 40, 258);
  const left = [
    ["Aplicação", report.summary["Aplicação"]],
    ["Tipo", report.summary["Tipo"]],
    ["Responsável", report.summary["Responsável"]],
    ["Período", `${report.summary["Data de início"]} — ${report.summary["Prazo"]}`],
    ["Concluída em", report.summary["Concluída em"]],
  ];
  const right = [
    ["Status", report.summary["Status"]],
    ["Criado por", report.summary["Criado por"]],
    ["Gerado por", report.summary["Gerado por"]],
    ["Gerado em", report.summary["Gerado em"]],
    ["Encerrada por", report.summary["Encerrada por"]],
  ];
  for (let index = 0; index < left.length; index++) {
    const y = 280 + index * 32;
    drawMetadata(doc, String(left[index][0]), left[index][1], 40, y, 350);
    drawMetadata(doc, String(right[index][0]), right[index][1], 430, y, 350);
  }
  doc.font("Body-Bold").fontSize(7).fillColor(hex(MUTED)).text("ID DA CAMPANHA", 40, 445);
  doc.font("Body").fontSize(8).fillColor(hex(TEXT)).text(String(report.summary["ID da campanha"]), 135, 444, { width: 640, height: 12, ellipsis: true });

  if (report.notes.length) {
    doc.roundedRect(40, 473, width, 58, 5).fillAndStroke("#EAF4F2", "#B7D8D3");
    doc.rect(40, 473, 4, 58).fill(hex(BRAND));
    doc.font("Body-Bold").fontSize(8).fillColor(hex(BRAND)).text("NOTA DE INTEGRAÇÃO — CMS", 54, 482);
    doc.font("Body").fontSize(8.2).fillColor(hex(DARK)).text(report.notes.join("\n"), 54, 497, { width: width - 28, height: 28, lineGap: 1.2, ellipsis: true });
  }
}

export async function generatePdf(report: ReviewReportData): Promise<Uint8Array> {
  const decodeFont = (base64: string) => Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  const regularFont = decodeFont(REGULAR_FONT);
  const boldFont = decodeFont(BOLD_FONT);
  const doc = new PDFDocument({ autoFirstPage: false, size: "A4", layout: "landscape", margin: 40, bufferPages: true, info: {
    Title: String(report.summary["Campanha"] || "Revisão de acesso"),
    Author: SOURCE,
    Subject: "Evidência executiva de campanha de revisão de acesso",
    Creator: SOURCE,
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

  drawExecutiveSummary(doc, report);

  doc.addPage();
  addSectionTitle(doc, "Decisões da campanha", `${formatMetric(report.decisions.length)} item(ns) de acesso · uma linha por decisão`);
  const decisionRows = report.decisions.map((row) => [
    `${row["Pessoa"]}\n${row["Categoria"]}`,
    `${row["Cargo / empresa"]}\n${row["Área / revalidação"]}`,
    `${row["Perfil / recurso"]}\n${row["Tipo de acesso"]}`,
    row["Origem"], row["Decisão"], row["Decidido por"], row["Decidido em"], row["Enviado ao agente em"],
  ]);
  drawTable(doc, [
    { label: "Pessoa", width: 114 }, { label: "Cargo / área", width: 114 }, { label: "Acesso", width: 140 },
    { label: "Origem", width: 58 }, { label: "Decisão", width: 54 }, { label: "Decidido por", width: 92 },
    { label: "Decidido em", width: 78 }, { label: "Enviado ao agente", width: 110 },
  ], decisionRows, 99);

  doc.addPage();
  addSectionTitle(doc, "Execução pelo Órigo Agente", `${report.execution.length} ação(ões) originada(s) por esta revisão`);
  if (report.execution.length) {
    drawTable(doc, [
      { label: "Ação", width: 110 }, { label: "Conta", width: 140 }, { label: "Recurso", width: 125 },
      { label: "Status", width: 70 }, { label: "Resultado", width: 225 }, { label: "Processado em", width: 90 },
    ], report.execution.map((row) => EXECUTION_COLUMNS.map((column) => row[column])), 99);
  } else {
    doc.roundedRect(40, 116, doc.page.width - 80, 92, 6).fillAndStroke("#F7FAF9", hex(BORDER));
    doc.font("Body-Bold").fontSize(11).fillColor(hex(DARK)).text("Nenhuma execução técnica registrada", 60, 137);
    doc.font("Body").fontSize(9).fillColor(hex(MUTED)).text("Não há ações do Órigo Agente vinculadas a esta revisão. As decisões da campanha estão registradas na seção anterior.", 60, 161, { width: 700 });
  }

  const range = doc.bufferedPageRange();
  for (let index = range.start; index < range.start + range.count; index++) {
    doc.switchToPage(index);
    const bottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.moveTo(40, doc.page.height - 35).lineTo(doc.page.width - 40, doc.page.height - 35).lineWidth(0.5).strokeColor(hex(BORDER)).stroke();
    doc.font("Body").fontSize(7).fillColor(hex(MUTED)).text(
      `Órigo Access & Identity · Evidência de auditoria · ${String(report.summary["ID da campanha"])} · Página ${index + 1} de ${range.count}`,
      40, doc.page.height - 25, { width: doc.page.width - 80, align: "center", lineBreak: false },
    );
    doc.page.margins.bottom = bottomMargin;
  }
  doc.end();
  return finished;
}
