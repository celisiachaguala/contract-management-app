import { NextRequest, NextResponse } from 'next/server'
import { getTemplateById, renderTemplate } from '@/lib/mongodb/models/contract-template'
import { prepareTemplateData, type ContractPdfData } from '@/lib/pdf/puppeteer-generator'

// Sample data for preview
const SAMPLE_DATA: ContractPdfData = {
  numeroProcesso: '001/CEAD/2024',
  dataContrato: '15 de Janeiro de 2024',
  anoLectivo: '2024',
  docente: {
    nome: 'Dr. Joao Manuel da Silva',
    bi: '123456789A',
    nuit: '123456789',
    nivel: 'Mestre',
    nacionalidade: 'Mocambicana',
  },
  assinante: {
    nome: 'Prof. Dr. Antonio Jose Fernandes',
    titulo: 'Professor Catedratico',
    cargo: 'Director do CEAD',
  },
  instituicao: {
    nome: 'Universidade Pedagogica de Maputo',
    endereco: 'Av. de Mocambique, Maputo',
    numeroDespacho: 'Despacho n 45/R/UPM/2023',
  },
  modulos: [
    {
      nome: 'Metodologia de Investigacao',
      curso: 'Mestrado em Educacao',
      horas: 40,
      centro: 'Campus Principal',
    },
    {
      nome: 'Estatistica Aplicada',
      curso: 'Mestrado em Educacao',
      horas: 30,
      centro: 'CR Beira',
    },
  ],
  valores: {
    totalHoras: 70,
    valorHora: 500,
    valorTotal: 35000,
  },
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Get template
    const template = await getTemplateById(id)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // Prepare sample data
    const templateData = prepareTemplateData(SAMPLE_DATA)

    // Render template
    const renderedHtml = renderTemplate(template.html_content, templateData)

    return NextResponse.json({
      html: renderedHtml,
      template: {
        nome: template.nome,
        tipo: template.tipo,
        versao: template.versao,
      },
    })
  } catch (error) {
    console.error('[v0] Error rendering template:', error)
    return NextResponse.json(
      { error: 'Failed to render template' },
      { status: 500 }
    )
  }
}

// POST for rendering with custom data
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { data } = body as { data?: Partial<ContractPdfData> }

    // Get template
    const template = await getTemplateById(id)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // Merge with sample data
    const mergedData: ContractPdfData = {
      ...SAMPLE_DATA,
      ...data,
      docente: { ...SAMPLE_DATA.docente, ...data?.docente },
      assinante: { ...SAMPLE_DATA.assinante, ...data?.assinante },
      instituicao: { ...SAMPLE_DATA.instituicao, ...data?.instituicao },
      valores: { ...SAMPLE_DATA.valores, ...data?.valores },
    }

    // Prepare template data
    const templateData = prepareTemplateData(mergedData)

    // Render template
    const renderedHtml = renderTemplate(template.html_content, templateData)

    return NextResponse.json({
      html: renderedHtml,
      template: {
        nome: template.nome,
        tipo: template.tipo,
        versao: template.versao,
      },
    })
  } catch (error) {
    console.error('[v0] Error rendering template:', error)
    return NextResponse.json(
      { error: 'Failed to render template' },
      { status: 500 }
    )
  }
}
