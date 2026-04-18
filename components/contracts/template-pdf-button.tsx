"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Download, Loader2, FileText, ChevronDown } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { ContractTemplate } from "@/types"
import { toast } from "sonner"

interface TemplatePdfButtonProps {
  contractId: string
  contractLabel?: string
  variant?: "default" | "outline" | "ghost"
}

export function TemplatePdfButton({
  contractId,
  contractLabel,
  variant = "outline",
}: TemplatePdfButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [templates, setTemplates] = useState<ContractTemplate[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null)
  const [loadingTemplates, setLoadingTemplates] = useState(true)

  useEffect(() => {
    fetchTemplates()
  }, [])

  async function fetchTemplates() {
    try {
      const res = await fetch("/api/templates")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      setTemplates(data)
      if (data.length > 0) {
        setSelectedTemplate(data[0])
      }
    } catch {
      toast.error("Erro ao carregar templates")
    } finally {
      setLoadingTemplates(false)
    }
  }

  const handleDownload = async () => {
    if (!selectedTemplate) {
      toast.error("Seleccione um template primeiro")
      return
    }

    setIsGenerating(true)
    try {
      const res = await fetch(`/api/contracts/${contractId}/pdf?templateId=${selectedTemplate._id}`)
      if (!res.ok) throw new Error("Failed to generate PDF")
      
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Contrato_${contractId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast.success("PDF gerado com sucesso")
    } catch (error) {
      console.error("[v0] Error generating PDF:", error)
      toast.error("Erro ao gerar PDF")
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePreview = async () => {
    if (!selectedTemplate) {
      toast.error("Seleccione um template primeiro")
      return
    }

    setIsGenerating(true)
    try {
      const res = await fetch(`/api/contracts/${contractId}/pdf?templateId=${selectedTemplate._id}`)
      if (!res.ok) throw new Error("Failed to generate PDF")
      
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setPdfUrl(url)
      setPreviewOpen(true)
    } catch (error) {
      console.error("[v0] Error generating PDF preview:", error)
      toast.error("Erro ao gerar preview")
    } finally {
      setIsGenerating(false)
    }
  }

  const closePreview = () => {
    setPreviewOpen(false)
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl)
      setPdfUrl(null)
    }
  }

  if (loadingTemplates) {
    return (
      <Button variant={variant} disabled>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        A carregar...
      </Button>
    )
  }

  if (templates.length === 0) {
    return (
      <Button variant={variant} disabled>
        <FileText className="mr-2 h-4 w-4" />
        Sem templates
      </Button>
    )
  }

  return (
    <Dialog open={previewOpen} onOpenChange={(open) => !open && closePreview()}>
      <div className="flex gap-2">
        {/* Template selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              {selectedTemplate?.nome || "Seleccionar template"}
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {templates.map((template) => (
              <DropdownMenuItem
                key={String(template._id)}
                onClick={() => setSelectedTemplate(template)}
              >
                {template.nome}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Download button */}
        <Button variant={variant} onClick={handleDownload} disabled={isGenerating || !selectedTemplate}>
          {isGenerating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          {isGenerating ? "A gerar..." : "Gerar PDF"}
        </Button>

        {/* Preview button */}
        <DialogTrigger asChild>
          <Button variant="outline" onClick={handlePreview} disabled={isGenerating || !selectedTemplate}>
            <FileText className="mr-2 h-4 w-4" />
            Pre-visualizar
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent className="max-w-4xl h-[90vh]">
        <DialogHeader>
          <DialogTitle>Pre-visualizacao do Contrato</DialogTitle>
          <DialogDescription>
            {contractLabel || `Contrato ${contractId}`} - Template: {selectedTemplate?.nome}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0 h-full">
          {pdfUrl && (
            <iframe
              src={pdfUrl}
              className="w-full h-[calc(90vh-100px)] rounded-md border"
              title="PDF Preview"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
