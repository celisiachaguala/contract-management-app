"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field"
import { 
  Plus, 
  Pencil, 
  Eye, 
  Copy, 
  Trash2, 
  MoreHorizontal, 
  FileCode2,
  Search,
  Loader2,
} from "lucide-react"
import type { ContractTemplate, TipoTemplate } from "@/types"
import { toast } from "sonner"
import { format } from "date-fns"
import { pt } from "date-fns/locale"

const tipoLabels: Record<TipoTemplate, string> = {
  tutor_especialidade: "Tutor de Especialidade",
  colaborador: "Colaborador",
  outro: "Outro",
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<ContractTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null)
  const [newName, setNewName] = useState("")
  
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    tipo: "tutor_especialidade" as TipoTemplate,
  })

  useEffect(() => {
    fetchTemplates()
  }, [])

  async function fetchTemplates() {
    try {
      const res = await fetch("/api/templates")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      setTemplates(data)
    } catch {
      toast.error("Erro ao carregar templates")
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate() {
    if (!formData.nome) {
      toast.error("O nome e obrigatorio")
      return
    }

    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          html_content: getDefaultTemplateHtml(),
          placeholders: [],
          activo: true,
        }),
      })

      if (!res.ok) throw new Error("Failed to create")
      
      const template = await res.json()
      toast.success("Template criado com sucesso")
      setDialogOpen(false)
      setFormData({ nome: "", descricao: "", tipo: "tutor_especialidade" })
      
      // Redirect to editor
      window.location.href = `/configuracoes/templates/${template._id}`
    } catch {
      toast.error("Erro ao criar template")
    }
  }

  async function handleDuplicate() {
    if (!selectedTemplate || !newName) return

    try {
      const res = await fetch(`/api/templates/${selectedTemplate._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "duplicate", newName }),
      })

      if (!res.ok) throw new Error("Failed to duplicate")
      
      toast.success("Template duplicado com sucesso")
      setDuplicateDialogOpen(false)
      setNewName("")
      fetchTemplates()
    } catch {
      toast.error("Erro ao duplicar template")
    }
  }

  async function handleDelete(template: ContractTemplate) {
    if (!confirm(`Deseja realmente desactivar o template "${template.nome}"?`)) return

    try {
      const res = await fetch(`/api/templates/${template._id}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Failed to delete")
      
      toast.success("Template desactivado")
      fetchTemplates()
    } catch {
      toast.error("Erro ao desactivar template")
    }
  }

  const filteredTemplates = search
    ? templates.filter(
        (t) =>
          t.nome.toLowerCase().includes(search.toLowerCase()) ||
          t.descricao?.toLowerCase().includes(search.toLowerCase())
      )
    : templates

  return (
    <div className="space-y-6">
      <PageHeader
        title="Templates de Contratos"
        description="Crie e gira modelos de contratos editaveis"
      >
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Template
        </Button>
      </PageHeader>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Novo Template</DialogTitle>
            <DialogDescription>
              Crie um novo modelo de contrato. Podera editar o conteudo depois.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel>Nome *</FieldLabel>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Contrato Tutor Especialidade 2024"
              />
            </Field>
            <Field>
              <FieldLabel>Tipo *</FieldLabel>
              <Select
                value={formData.tipo}
                onValueChange={(v) => setFormData({ ...formData, tipo: v as TipoTemplate })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tutor_especialidade">Tutor de Especialidade</SelectItem>
                  <SelectItem value="colaborador">Colaborador</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Descricao</FieldLabel>
              <Textarea
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Breve descricao do template..."
                rows={3}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate}>Criar e Editar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Duplicate Dialog */}
      <Dialog open={duplicateDialogOpen} onOpenChange={setDuplicateDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Duplicar Template</DialogTitle>
            <DialogDescription>
              {selectedTemplate && `Criar copia de "${selectedTemplate.nome}"`}
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Nome do novo template *</FieldLabel>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Contrato Tutor 2025"
            />
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDuplicateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleDuplicate} disabled={!newName}>
              Duplicar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Search and filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Pesquisar templates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {filteredTemplates.length} template(s)
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileCode2 className="h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 font-semibold">Nenhum template encontrado</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {search ? "Tente uma pesquisa diferente" : "Crie o seu primeiro template de contrato"}
              </p>
              {!search && (
                <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Template
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Versao</TableHead>
                  <TableHead>Actualizado</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.map((template) => (
                  <TableRow key={String(template._id)}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{template.nome}</p>
                        {template.descricao && (
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {template.descricao}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{tipoLabels[template.tipo]}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">v{template.versao}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(template.updated_at), "d MMM yyyy", { locale: pt })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={template.activo ? "default" : "secondary"}>
                        {template.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/configuracoes/templates/${template._id}`}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/configuracoes/templates/${template._id}?preview=true`}>
                              <Eye className="mr-2 h-4 w-4" />
                              Pre-visualizar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedTemplate(template)
                              setNewName(`${template.nome} (Copia)`)
                              setDuplicateDialogOpen(true)
                            }}
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(template)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Desactivar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Default HTML template based on the contract model
function getDefaultTemplateHtml(): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <div style="text-align: center; margin-bottom: 2rem;">
    <h1 style="font-size: 14pt; font-weight: bold; margin-bottom: 0.5rem;">
      CONTRATO DE PRESTACAO DE SERVICOS DE TUTORIA DE ESPECIALIDADE
    </h1>
    <p style="font-size: 11pt;">Processo n: {{numero_processo}}</p>
  </div>

  <p style="text-align: justify;">
    Aos {{data_contrato}}, entre a <strong>{{instituicao_nome}}</strong>, representada pelo(a) 
    {{assinante_titulo}} {{assinante_nome}}, {{assinante_cargo}}, 
    no uso das competencias que lhe sao conferidas pelo {{numero_despacho}}, adiante designado por 
    <strong>CONTRATANTE</strong>, e {{docente_nome}}, de nacionalidade {{docente_nacionalidade}}, 
    portador(a) do BI n {{docente_bi}}, NUIT {{docente_nuit}}, adiante designado por 
    <strong>CONTRATADO</strong>, e celebrado o presente contrato de prestacao de servicos, 
    que se rege pelas clausulas seguintes:
  </p>

  <h2 style="font-size: 12pt; font-weight: bold; margin-top: 1.5rem;">CLAUSULA PRIMEIRA</h2>
  <h3 style="font-size: 11pt; font-weight: bold; margin-bottom: 0.5rem;">(Objecto do Contrato)</h3>
  <p style="text-align: justify;">
    O presente contrato tem por objecto a prestacao de servicos de tutoria de especialidade 
    pelo CONTRATADO nos modulos constantes da tabela abaixo, num total de {{total_horas}} horas de contacto.
  </p>

  {{tabela_modulos}}

  <h2 style="font-size: 12pt; font-weight: bold; margin-top: 1.5rem;">CLAUSULA SEGUNDA</h2>
  <h3 style="font-size: 11pt; font-weight: bold; margin-bottom: 0.5rem;">(Duracao)</h3>
  <p style="text-align: justify;">
    O presente contrato tem a duracao de um ano lectivo ({{ano_lectivo}}), 
    contando a partir da data da sua assinatura.
  </p>

  <h2 style="font-size: 12pt; font-weight: bold; margin-top: 1.5rem;">CLAUSULA TERCEIRA</h2>
  <h3 style="font-size: 11pt; font-weight: bold; margin-bottom: 0.5rem;">(Remuneracao)</h3>
  <p style="text-align: justify;">
    O CONTRATADO tera direito a uma remuneracao de {{valor_hora}} MT por hora de contacto, 
    totalizando {{valor_total}} MT brutos.
  </p>

  <h2 style="font-size: 12pt; font-weight: bold; margin-top: 1.5rem;">CLAUSULA QUARTA</h2>
  <h3 style="font-size: 11pt; font-weight: bold; margin-bottom: 0.5rem;">(Obrigacoes do Contratado)</h3>
  <p style="text-align: justify;">O CONTRATADO obriga-se a:</p>
  <ol style="margin-left: 1.5rem;">
    <li>Cumprir o programa da disciplina;</li>
    <li>Apresentar relatorios de actividades;</li>
    <li>Participar nas sessoes presenciais agendadas;</li>
    <li>Responder as duvidas dos estudantes em tempo util.</li>
  </ol>

  <div style="margin-top: 3rem;">
    <p>Feito em duplicado, ficando um exemplar para cada uma das partes.</p>
    <p style="margin-top: 1rem;">Maputo, aos {{data_contrato}}</p>
  </div>

  <div style="display: flex; justify-content: space-between; margin-top: 3rem;">
    <div style="text-align: center;">
      <p>_________________________</p>
      <p><strong>O CONTRATANTE</strong></p>
      <p>{{assinante_nome}}</p>
    </div>
    <div style="text-align: center;">
      <p>_________________________</p>
      <p><strong>O CONTRATADO</strong></p>
      <p>{{docente_nome}}</p>
    </div>
  </div>
</div>
`.trim()
}
