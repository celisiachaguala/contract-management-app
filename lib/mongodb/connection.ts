import { MongoClient, Db } from 'mongodb'

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cead_contratos'

let client: MongoClient | null = null
let db: Db | null = null

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (client && db) {
    return { client, db }
  }

  try {
    client = new MongoClient(MONGODB_URI)
    await client.connect()
    db = client.db()
    
    console.log('[v0] Connected to MongoDB')
    
    return { client, db }
  } catch (error) {
    console.error('[v0] Failed to connect to MongoDB:', error)
    throw error
  }
}

export async function getDb(): Promise<Db> {
  const { db } = await connectToDatabase()
  return db
}

export async function closeConnection(): Promise<void> {
  if (client) {
    await client.close()
    client = null
    db = null
  }
}
