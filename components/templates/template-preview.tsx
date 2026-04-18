"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { renderTemplate } from "@/lib/mongodb/models/contract-template"
import { cn } from "@/lib/utils"

interface TemplatePreviewProps {
  htmlContent: string
  previewData?: Record<string, string | number>
  className?: string
  showPlaceholders?: boolean
}

// Default preview data with example values
const DEFAULT_PREVIEW_DATA: Record<string, string | number> = {
  numero_processo: '001/CEAD/2024',
  data_contrato: '15 de Janeiro de 2024',
  ano_lectivo: '2024',
  data_inicio: '1 de Fevereiro de 2024',
  data_fim: '31 de Dezembro de 2024',
  docente_nome: 'Dr. Joao Manuel da Silva',
  docente_bi: '123456789A',
  docente_nuit: '123456789',
  docente_nivel: 'Mestre',
  docente_nacionalidade: 'Mocambicana',
  docente_categoria: 'Tutor de Especialidade',
  assinante_nome: 'Prof. Dr. Antonio Jose Fernandes',
  assinante_cargo: 'Director do CEAD',
  assinante_titulo: 'Professor Catedratico',
  instituicao_nome: 'Universidade Pedagogica de Maputo',
  instituicao_endereco: 'Av. de Mocambique, Maputo',
  numero_despacho: 'Despacho n 45/R/UPM/2023',
  tabela_modulos: `
    <table style="width: 100%; border-collapse: collapse; margin: 1rem 0;">
      <thead>
        <tr style="background: #f3f4f6;">
          <th style="border: 1px solid #e5e7eb; padding: 8px; text-align: left;">Modulo</th>
          <th style="border: 1px solid #e5e7eb; padding: 8px; text-align: left;">Curso</th>
          <th style="border: 1px solid #e5e7eb; padding: 8px; text-align: center;">Horas</th>
          <th style="border: 1px solid #e5e7eb; padding: 8px; text-align: left;">Centro</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="border: 1px solid #e5e7eb; padding: 8px;">Metodologia de Investigacao</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px;">Mestrado em Educacao</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px; text-align: center;">40</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px;">Campus Principal</td>
        </tr>
        <tr>
          <td style="border: 1px solid #e5e7eb; padding: 8px;">Estatistica Aplicada</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px;">Mestrado em Educacao</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px; text-align: center;">30</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px;">CR Beira</td>
        </tr>
      </tbody>
      <tfoot>
        <tr style="background: #f9fafb; font-weight: 600;">
          <td style="border: 1px solid #e5e7eb; padding: 8px;" colspan="2">Total</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px; text-align: center;">70</td>
          <td style="border: 1px solid #e5e7eb; padding: 8px;"></td>
        </tr>
      </tfoot>
    </table>
  `,
  total_horas: '70',
  valor_hora: '500.00',
  valor_total: '35,000.00',
}

export function TemplatePreview({
  htmlContent,
  previewData = DEFAULT_PREVIEW_DATA,
  className,
  showPlaceholders = false,
}: TemplatePreviewProps) {
  // If showPlaceholders, highlight unresolved placeholders
  let renderedContent = showPlaceholders
    ? highlightPlaceholders(htmlContent)
    : renderTemplate(htmlContent, previewData)

  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Pre-visualizacao</CardTitle>
          <Badge variant={showPlaceholders ? "secondary" : "default"}>
            {showPlaceholders ? "Placeholders" : "Dados de Exemplo"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-250px)]">
          <div
            className="p-6 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderedContent }}
          />
        </ScrollArea>
      </CardContent>

      <style jsx global>{`
        .placeholder-highlight {
          background-color: #fef3c7;
          border: 1px dashed #f59e0b;
          border-radius: 3px;
          padding: 0 4px;
          font-family: monospace;
          font-size: 0.875em;
          color: #92400e;
        }
      `}</style>
    </Card>
  )
}

function highlightPlaceholders(html: string): string {
  return html.replace(
    /\{\{([^}]+)\}\}/g,
    '<span class="placeholder-highlight">{{$1}}</span>'
  )
}
