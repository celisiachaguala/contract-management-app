"use client"

import { useState, useEffect, useCallback, use } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field"
import { TemplateEditor } from "@/components/templates/template-editor"
import { PlaceholderPanel } from "@/components/templates/placeholder-panel"
import { TemplatePreview } from "@/components/templates/template-preview"
import { 
  ArrowLeft, 
  Save, 
  Eye,
  Settings,
  Loader2,
  Code,
  FileText,
} from "lucide-react"
import type { ContractTemplate, TipoTemplate } from "@/types"
import { toast } from "sonner"

const tipoLabels: Record<TipoTemplate, string> = {
  tutor_especialidade: "Tutor de Especialidade",
  colaborador: "Colaborador",
  outro: "Outro",
}

export default function TemplateEditorPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const isPreviewMode = searchParams.get("preview") === "true"
  
  const [template, setTemplate] = useState<ContractTemplate | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [activeTab, setActiveTab] = useState<"editor" | "preview">(
    isPreviewMode ? "preview" : "editor"
  )
  const [showPlaceholders, setShowPlaceholders] = useState(false)
  
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    tipo: "tutor_especialidade" as TipoTemplate,
    html_content: "",
    activo: true,
  })

  useEffect(() => {
    fetchTemplate()
  }, [id])

  async function fetchTemplate() {
    try {
      const res = await fetch(`/api/templates/${id}`)
      if (!res.ok) throw new Error("Not found")
      const data = await res.json()
      setTemplate(data)
      setFormData({
        nome: data.nome,
        descricao: data.descricao || "",
        tipo: data.tipo,
        html_content: data.html_content,
        activo: data.activo,
      })
    } catch {
      toast.error("Template nao encontrado")
      router.push("/configuracoes/templates")
    } finally {
      setLoading(false)
    }
  }

  const updateFormData = useCallback((updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }))
    setHasChanges(true)
  }, [])

  async function handleSave() {
    if (!formData.nome) {
      toast.error("O nome e obrigatorio")
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/templates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!res.ok) throw new Error("Failed to save")
      
      const updated = await res.json()
      setTemplate(updated)
      setHasChanges(false)
      toast.success("Template guardado com sucesso")
    } catch {
      toast.error("Erro ao guardar template")
    } finally {
      setSaving(false)
    }
  }

  const handleInsertPlaceholder = useCallback((placeholder: string) => {
    const newContent = formData.html_content + `{{${placeholder}}}`
    updateFormData({ html_content: newContent })
  }, [formData.html_content, updateFormData])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!template) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/configuracoes/templates">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold">{formData.nome}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">{tipoLabels[formData.tipo]}</Badge>
              <Badge variant="secondary">v{template.versao}</Badge>
              {hasChanges && (
                <Badge variant="destructive" className="text-xs">
                  Alteracoes nao guardadas
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="mr-2 h-4 w-4" />
                Definicoes
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Definicoes do Template</SheetTitle>
                <SheetDescription>
                  Configure as propriedades do template
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-4">
                <Field>
                  <FieldLabel>Nome *</FieldLabel>
                  <Input
                    value={formData.nome}
                    onChange={(e) => updateFormData({ nome: e.target.value })}
                  />
                </Field>
                <Field>
                  <FieldLabel>Tipo</FieldLabel>
                  <Select
                    value={formData.tipo}
                    onValueChange={(v) => updateFormData({ tipo: v as TipoTemplate })}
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
                    onChange={(e) => updateFormData({ descricao: e.target.value })}
                    rows={3}
                  />
                </Field>
                <Field>
                  <div className="flex items-center justify-between">
                    <div>
                      <FieldLabel>Activo</FieldLabel>
                      <FieldDescription>
                        Templates inactivos nao podem ser usados
                      </FieldDescription>
                    </div>
                    <Switch
                      checked={formData.activo}
                      onCheckedChange={(checked) => updateFormData({ activo: checked })}
                    />
                  </div>
                </Field>
              </div>
            </SheetContent>
          </Sheet>
          <Button onClick={handleSave} disabled={saving || !hasChanges}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Guardar
          </Button>
        </div>
      </div>

      {/* Editor area */}
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "editor" | "preview")}>
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="editor" className="gap-2">
                  <Code className="h-4 w-4" />
                  Editor
                </TabsTrigger>
                <TabsTrigger value="preview" className="gap-2">
                  <Eye className="h-4 w-4" />
                  Pre-visualizar
                </TabsTrigger>
              </TabsList>
              {activeTab === "preview" && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Mostrar placeholders</span>
                  <Switch
                    checked={showPlaceholders}
                    onCheckedChange={setShowPlaceholders}
                  />
                </div>
              )}
            </div>
            
            <TabsContent value="editor" className="mt-4">
              <TemplateEditor
                content={formData.html_content}
                onChange={(content) => updateFormData({ html_content: content })}
                className="min-h-[600px]"
              />
            </TabsContent>
            
            <TabsContent value="preview" className="mt-4">
              <TemplatePreview
                htmlContent={formData.html_content}
                showPlaceholders={showPlaceholders}
                className="min-h-[600px]"
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Placeholder panel - hidden on preview tab on mobile */}
        <div className={activeTab === "preview" ? "hidden lg:block" : ""}>
          <PlaceholderPanel
            onInsert={handleInsertPlaceholder}
            className="sticky top-4"
          />
        </div>
      </div>
    </div>
  )
}
