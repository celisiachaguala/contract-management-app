"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Search, Copy, Check } from "lucide-react"
import { PLACEHOLDERS_PADRAO, type PlaceholderDefinition } from "@/types"
import { cn } from "@/lib/utils"

interface PlaceholderPanelProps {
  onInsert: (placeholder: string) => void
  customPlaceholders?: PlaceholderDefinition[]
  className?: string
}

const categoryLabels: Record<string, string> = {
  contrato: "Contrato",
  docente: "Docente",
  assinante: "Assinante",
  instituicao: "Instituicao",
  tabela: "Tabelas e Calculos",
}

function getCategoryFromPlaceholder(nome: string): string {
  if (nome.startsWith('docente_')) return 'docente'
  if (nome.startsWith('assinante_')) return 'assinante'
  if (nome.startsWith('instituicao_')) return 'instituicao'
  if (['tabela_modulos', 'total_horas', 'valor_hora', 'valor_total'].includes(nome)) return 'tabela'
  return 'contrato'
}

export function PlaceholderPanel({
  onInsert,
  customPlaceholders = [],
  className,
}: PlaceholderPanelProps) {
  const [search, setSearch] = useState("")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  
  const allPlaceholders = [...PLACEHOLDERS_PADRAO, ...customPlaceholders]
  
  const filteredPlaceholders = search
    ? allPlaceholders.filter(
        (p) =>
          p.nome.toLowerCase().includes(search.toLowerCase()) ||
          p.descricao?.toLowerCase().includes(search.toLowerCase())
      )
    : allPlaceholders
  
  // Group by category
  const groupedPlaceholders = filteredPlaceholders.reduce(
    (acc, placeholder) => {
      const category = getCategoryFromPlaceholder(placeholder.nome)
      if (!acc[category]) acc[category] = []
      acc[category].push(placeholder)
      return acc
    },
    {} as Record<string, PlaceholderDefinition[]>
  )

  const handleInsert = (nome: string) => {
    onInsert(nome)
    setCopiedId(nome)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const getTipoBadgeVariant = (tipo: string) => {
    switch (tipo) {
      case 'texto':
        return 'default'
      case 'data':
        return 'secondary'
      case 'numero':
        return 'outline'
      case 'tabela':
        return 'destructive'
      default:
        return 'default'
    }
  }

  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Placeholders</CardTitle>
        <CardDescription className="text-xs">
          Clique para inserir no editor
        </CardDescription>
        <div className="relative mt-2">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pl-8"
          />
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-350px)] px-4 pb-4">
          {Object.entries(groupedPlaceholders).map(([category, placeholders]) => (
            <div key={category} className="mb-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {categoryLabels[category] || category}
              </h4>
              <div className="space-y-1">
                {placeholders.map((p) => (
                  <button
                    key={p.nome}
                    type="button"
                    onClick={() => handleInsert(p.nome)}
                    className="group w-full rounded-md px-2 py-2 text-left text-sm hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-mono text-xs text-primary">
                        {`{{${p.nome}}}`}
                      </code>
                      <div className="flex items-center gap-1">
                        <Badge variant={getTipoBadgeVariant(p.tipo)} className="text-[10px] px-1.5 py-0">
                          {p.tipo}
                        </Badge>
                        {copiedId === p.nome ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-0 group-hover:opacity-50 transition-opacity" />
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                      {p.descricao}
                    </p>
                    {p.valor_exemplo && (
                      <p className="text-xs text-muted-foreground/70 mt-0.5 italic">
                        Ex: {p.valor_exemplo}
                      </p>
                    )}
                    {p.obrigatorio && (
                      <Badge variant="outline" className="mt-1 text-[9px] px-1 py-0">
                        Obrigatorio
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
          
          {Object.keys(groupedPlaceholders).length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-4">
              Nenhum placeholder encontrado
            </p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
