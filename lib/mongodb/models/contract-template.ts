import { ObjectId, Collection } from 'mongodb'
import { getDb } from '../connection'
import type { ContractTemplate, TipoTemplate, PlaceholderDefinition } from '@/types'

const COLLECTION_NAME = 'contract_templates'

async function getCollection(): Promise<Collection<ContractTemplate>> {
  const db = await getDb()
  return db.collection<ContractTemplate>(COLLECTION_NAME)
}

// Create a new template
export async function createTemplate(
  template: Omit<ContractTemplate, '_id' | 'created_at' | 'updated_at' | 'versao'>
): Promise<ContractTemplate> {
  const collection = await getCollection()
  
  const now = new Date()
  const newTemplate: ContractTemplate = {
    ...template,
    versao: 1,
    created_at: now,
    updated_at: now,
  }
  
  const result = await collection.insertOne(newTemplate as any)
  return { ...newTemplate, _id: result.insertedId }
}

// Get all templates
export async function getAllTemplates(onlyActive = true): Promise<ContractTemplate[]> {
  const collection = await getCollection()
  const query = onlyActive ? { activo: true } : {}
  return collection.find(query).sort({ nome: 1 }).toArray()
}

// Get templates by type
export async function getTemplatesByType(tipo: TipoTemplate): Promise<ContractTemplate[]> {
  const collection = await getCollection()
  return collection.find({ tipo, activo: true }).sort({ nome: 1 }).toArray()
}

// Get a single template by ID
export async function getTemplateById(id: string): Promise<ContractTemplate | null> {
  const collection = await getCollection()
  return collection.findOne({ _id: new ObjectId(id) })
}

// Update a template (creates a new version)
export async function updateTemplate(
  id: string,
  updates: Partial<Pick<ContractTemplate, 'nome' | 'descricao' | 'tipo' | 'html_content' | 'placeholders' | 'activo'>>
): Promise<ContractTemplate | null> {
  const collection = await getCollection()
  
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...updates,
        updated_at: new Date(),
      },
      $inc: { versao: 1 },
    },
    { returnDocument: 'after' }
  )
  
  return result
}

// Soft delete (deactivate) a template
export async function deactivateTemplate(id: string): Promise<boolean> {
  const collection = await getCollection()
  const result = await collection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { activo: false, updated_at: new Date() } }
  )
  return result.modifiedCount > 0
}

// Duplicate a template
export async function duplicateTemplate(id: string, newName: string): Promise<ContractTemplate | null> {
  const original = await getTemplateById(id)
  if (!original) return null
  
  const { _id, created_at, updated_at, versao, ...templateData } = original
  
  return createTemplate({
    ...templateData,
    nome: newName,
  })
}

// Search templates
export async function searchTemplates(query: string): Promise<ContractTemplate[]> {
  const collection = await getCollection()
  return collection
    .find({
      activo: true,
      $or: [
        { nome: { $regex: query, $options: 'i' } },
        { descricao: { $regex: query, $options: 'i' } },
      ],
    })
    .sort({ nome: 1 })
    .toArray()
}

// Extract placeholders from HTML content
export function extractPlaceholdersFromHtml(html: string): string[] {
  const regex = /\{\{([^}]+)\}\}/g
  const matches: string[] = []
  let match
  
  while ((match = regex.exec(html)) !== null) {
    const placeholder = match[1].trim()
    if (!matches.includes(placeholder)) {
      matches.push(placeholder)
    }
  }
  
  return matches
}

// Render template with data
export function renderTemplate(
  htmlContent: string,
  data: Record<string, string | number | undefined>
): string {
  let rendered = htmlContent
  
  for (const [key, value] of Object.entries(data)) {
    const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g')
    rendered = rendered.replace(regex, String(value ?? ''))
  }
  
  return rendered
}

// Get placeholder info merged with standard definitions
export function getPlaceholderInfo(
  placeholderName: string,
  customPlaceholders: PlaceholderDefinition[]
): PlaceholderDefinition | null {
  // First check custom placeholders
  const custom = customPlaceholders.find(p => p.nome === placeholderName)
  if (custom) return custom
  
  // Then check standard placeholders
  const { PLACEHOLDERS_PADRAO } = require('@/types')
  return PLACEHOLDERS_PADRAO.find((p: PlaceholderDefinition) => p.nome === placeholderName) || null
}

// Validate that all required placeholders have values
export function validatePlaceholderData(
  placeholders: PlaceholderDefinition[],
  data: Record<string, any>
): { valid: boolean; missing: string[] } {
  const missing: string[] = []
  
  for (const placeholder of placeholders) {
    if (placeholder.obrigatorio && !data[placeholder.nome]) {
      missing.push(placeholder.nome)
    }
  }
  
  return {
    valid: missing.length === 0,
    missing,
  }
}
