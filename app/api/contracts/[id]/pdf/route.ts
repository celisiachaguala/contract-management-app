import { NextRequest, NextResponse } from 'next/server'
import { getTemplateById, renderTemplate } from '@/lib/mongodb/models/contract-template'
import { generatePdfFromHtml, prepareTemplateData, type ContractPdfData } from '@/lib/pdf/puppeteer-generator'

// Mock data for testing - in production this would come from the database
function getMockContractData(contractId: string): ContractPdfData {
  return {
    numeroProcesso: `${contractId}/CEAD/2024`,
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
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const searchParams = request.nextUrl.searchParams
    const templateId = searchParams.get('templateId')

    if (!templateId) {
      return NextResponse.json(
        { error: 'templateId is required' },
        { status: 400 }
      )
    }

    // Get template
    const template = await getTemplateById(templateId)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // Get contract data (in production, fetch from database)
    const contractData = getMockContractData(id)
    
    // Prepare template data
    const templateData = prepareTemplateData(contractData)
    
    // Render template with data
    const renderedHtml = renderTemplate(template.html_content, templateData)
    
    // Generate PDF
    const { buffer, pageCount } = await generatePdfFromHtml(renderedHtml)

    console.log(`[v0] Generated PDF for contract ${id}: ${pageCount} pages`)

    // Return PDF
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="contrato-${id}.pdf"`,
        'Content-Length': String(buffer.length),
      },
    })
  } catch (error) {
    console.error('[v0] Error generating PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}

// POST for generating PDF with custom data
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    
    const { templateId, contractData } = body as {
      templateId: string
      contractData?: ContractPdfData
    }

    if (!templateId) {
      return NextResponse.json(
        { error: 'templateId is required' },
        { status: 400 }
      )
    }

    // Get template
    const template = await getTemplateById(templateId)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // Use provided data or mock data
    const data = contractData || getMockContractData(id)
    
    // Prepare template data
    const templateData = prepareTemplateData(data)
    
    // Render template with data
    const renderedHtml = renderTemplate(template.html_content, templateData)
    
    // Generate PDF
    const { buffer, pageCount } = await generatePdfFromHtml(renderedHtml)

    console.log(`[v0] Generated PDF for contract ${id}: ${pageCount} pages`)

    // Return PDF
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="contrato-${id}.pdf"`,
        'Content-Length': String(buffer.length),
      },
    })
  } catch (error) {
    console.error('[v0] Error generating PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}
