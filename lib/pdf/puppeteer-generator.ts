import puppeteer, { Browser, Page } from 'puppeteer'

let browserInstance: Browser | null = null

// Get or create browser instance (singleton for performance)
async function getBrowser(): Promise<Browser> {
  if (!browserInstance || !browserInstance.connected) {
    browserInstance = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
      ],
    })
  }
  return browserInstance
}

// Close browser (call on app shutdown)
export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close()
    browserInstance = null
  }
}

export interface PdfOptions {
  format?: 'A4' | 'Letter' | 'Legal'
  landscape?: boolean
  margin?: {
    top?: string
    right?: string
    bottom?: string
    left?: string
  }
  headerTemplate?: string
  footerTemplate?: string
  displayHeaderFooter?: boolean
  printBackground?: boolean
}

export interface GeneratePdfResult {
  buffer: Buffer
  pageCount: number
}

const DEFAULT_MARGIN = {
  top: '20mm',
  right: '15mm',
  bottom: '20mm',
  left: '15mm',
}

// Default header template
const DEFAULT_HEADER = `
<div style="font-size: 9px; width: 100%; text-align: center; color: #666; padding: 0 15mm;">
  <span style="font-weight: bold;">UNIVERSIDADE PEDAGOGICA DE MAPUTO</span>
  <span style="margin-left: 10px;">|</span>
  <span style="margin-left: 10px;">Centro de Educacao Aberta e a Distancia</span>
</div>
`

// Default footer template with page numbers
const DEFAULT_FOOTER = `
<div style="font-size: 9px; width: 100%; text-align: center; color: #666; padding: 0 15mm;">
  <span>Pagina <span class="pageNumber"></span> de <span class="totalPages"></span></span>
</div>
`

/**
 * Generate a PDF from HTML content using Puppeteer
 */
export async function generatePdfFromHtml(
  htmlContent: string,
  options: PdfOptions = {}
): Promise<GeneratePdfResult> {
  const browser = await getBrowser()
  const page = await browser.newPage()

  try {
    // Build full HTML document with proper styling
    const fullHtml = buildFullHtmlDocument(htmlContent)

    // Set content and wait for everything to load
    await page.setContent(fullHtml, {
      waitUntil: ['domcontentloaded', 'networkidle0'],
    })

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: options.format || 'A4',
      landscape: options.landscape || false,
      margin: options.margin || DEFAULT_MARGIN,
      printBackground: options.printBackground !== false,
      displayHeaderFooter: options.displayHeaderFooter !== false,
      headerTemplate: options.headerTemplate || DEFAULT_HEADER,
      footerTemplate: options.footerTemplate || DEFAULT_FOOTER,
    })

    // Get page count
    const pageCount = await getPageCount(page)

    return {
      buffer: Buffer.from(pdfBuffer),
      pageCount,
    }
  } finally {
    await page.close()
  }
}

/**
 * Build a complete HTML document with proper styling for PDF generation
 */
function buildFullHtmlDocument(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @page {
      size: A4;
      margin: 0;
    }
    
    * {
      box-sizing: border-box;
    }
    
    html, body {
      margin: 0;
      padding: 0;
      font-family: 'Times New Roman', Times, serif;
      font-size: 12pt;
      line-height: 1.5;
      color: #000;
    }
    
    body {
      padding: 0;
    }
    
    /* Typography */
    h1 {
      font-size: 16pt;
      font-weight: bold;
      margin: 1em 0 0.5em;
    }
    
    h2 {
      font-size: 14pt;
      font-weight: bold;
      margin: 1em 0 0.5em;
    }
    
    h3 {
      font-size: 12pt;
      font-weight: bold;
      margin: 0.75em 0 0.25em;
    }
    
    p {
      margin: 0.5em 0;
      text-align: justify;
    }
    
    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1em 0;
    }
    
    th, td {
      border: 1px solid #333;
      padding: 6px 8px;
      text-align: left;
      font-size: 11pt;
    }
    
    th {
      background-color: #f5f5f5;
      font-weight: bold;
    }
    
    /* Lists */
    ol, ul {
      margin: 0.5em 0;
      padding-left: 2em;
    }
    
    li {
      margin: 0.25em 0;
    }
    
    /* Block elements */
    blockquote {
      border-left: 3px solid #ccc;
      margin: 1em 0;
      padding-left: 1em;
      color: #555;
    }
    
    hr {
      border: none;
      border-top: 1px solid #ccc;
      margin: 1.5em 0;
    }
    
    /* Contract specific styles */
    .contract-header {
      text-align: center;
      margin-bottom: 2em;
    }
    
    .signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 4em;
      page-break-inside: avoid;
    }
    
    .signature-block {
      width: 45%;
      text-align: center;
    }
    
    .signature-line {
      border-top: 1px solid #000;
      margin-top: 3em;
      padding-top: 0.5em;
    }
    
    /* Visto TA box */
    .visto-ta {
      border: 2px solid #000;
      padding: 1em;
      margin: 1em 0;
      width: 45%;
      min-height: 80px;
    }
    
    .visto-ta-header {
      font-weight: bold;
      text-align: center;
      margin-bottom: 0.5em;
    }
    
    /* Print utilities */
    .page-break {
      page-break-after: always;
    }
    
    .no-break {
      page-break-inside: avoid;
    }
    
    /* Hide elements not meant for print */
    .screen-only {
      display: none;
    }
  </style>
</head>
<body>
  ${content}
</body>
</html>
`
}

/**
 * Get the number of pages in the PDF
 */
async function getPageCount(page: Page): Promise<number> {
  // This is an approximation based on content height
  const contentHeight = await page.evaluate(() => {
    return document.body.scrollHeight
  })
  
  // A4 page height in pixels at 96 DPI (minus margins)
  const pageHeight = 842 - 80 // approximately 762 pixels of content per page
  
  return Math.ceil(contentHeight / pageHeight) || 1
}

/**
 * Generate PDF with contract data
 */
export interface ContractPdfData {
  numeroProcesso: string
  dataContrato: string
  anoLectivo: string
  docente: {
    nome: string
    bi: string
    nuit: string
    nivel: string
    nacionalidade: string
  }
  assinante: {
    nome: string
    titulo?: string
    cargo: string
  }
  instituicao: {
    nome: string
    endereco?: string
    numeroDespacho?: string
  }
  modulos: {
    nome: string
    curso: string
    horas: number
    centro: string
  }[]
  valores: {
    totalHoras: number
    valorHora: number
    valorTotal: number
  }
}

/**
 * Build the modules table HTML
 */
export function buildModulosTableHtml(
  modulos: ContractPdfData['modulos'],
  totalHoras: number
): string {
  const rows = modulos.map(m => `
    <tr>
      <td>${m.nome}</td>
      <td>${m.curso}</td>
      <td style="text-align: center;">${m.horas}</td>
      <td>${m.centro}</td>
    </tr>
  `).join('')

  return `
    <table>
      <thead>
        <tr>
          <th>Modulo/Disciplina</th>
          <th>Curso</th>
          <th style="text-align: center;">Horas</th>
          <th>Centro de Recursos</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
      <tfoot>
        <tr style="font-weight: bold; background-color: #f9f9f9;">
          <td colspan="2">Total</td>
          <td style="text-align: center;">${totalHoras}</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  `
}

/**
 * Format currency value in MT
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-MZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/**
 * Prepare data for template rendering
 */
export function prepareTemplateData(data: ContractPdfData): Record<string, string> {
  return {
    numero_processo: data.numeroProcesso,
    data_contrato: data.dataContrato,
    ano_lectivo: data.anoLectivo,
    docente_nome: data.docente.nome,
    docente_bi: data.docente.bi,
    docente_nuit: data.docente.nuit,
    docente_nivel: data.docente.nivel,
    docente_nacionalidade: data.docente.nacionalidade,
    assinante_nome: data.assinante.nome,
    assinante_titulo: data.assinante.titulo || '',
    assinante_cargo: data.assinante.cargo,
    instituicao_nome: data.instituicao.nome,
    instituicao_endereco: data.instituicao.endereco || '',
    numero_despacho: data.instituicao.numeroDespacho || '',
    tabela_modulos: buildModulosTableHtml(data.modulos, data.valores.totalHoras),
    total_horas: String(data.valores.totalHoras),
    valor_hora: formatCurrency(data.valores.valorHora),
    valor_total: formatCurrency(data.valores.valorTotal),
  }
}
