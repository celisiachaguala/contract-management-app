import { NextRequest, NextResponse } from 'next/server'
import {
  getAllTemplates,
  createTemplate,
  searchTemplates,
} from '@/lib/mongodb/models/contract-template'
import type { TipoTemplate, PlaceholderDefinition } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const includeInactive = searchParams.get('includeInactive') === 'true'

    let templates
    if (query) {
      templates = await searchTemplates(query)
    } else {
      templates = await getAllTemplates(!includeInactive)
    }

    return NextResponse.json(templates)
  } catch (error) {
    console.error('[v0] Error fetching templates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { nome, descricao, tipo, html_content, placeholders, activo } = body

    if (!nome || !tipo || !html_content) {
      return NextResponse.json(
        { error: 'Nome, tipo and html_content are required' },
        { status: 400 }
      )
    }

    const template = await createTemplate({
      nome,
      descricao: descricao || '',
      tipo: tipo as TipoTemplate,
      html_content,
      placeholders: (placeholders || []) as PlaceholderDefinition[],
      activo: activo !== false,
    })

    return NextResponse.json(template, { status: 201 })
  } catch (error) {
    console.error('[v0] Error creating template:', error)
    return NextResponse.json(
      { error: 'Failed to create template' },
      { status: 500 }
    )
  }
}
