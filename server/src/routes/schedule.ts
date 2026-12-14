import { ObjectId } from 'mongodb'
import type { Express, Request, Response } from 'express'
import { isAdminRequest } from '../adminSession.ts'
import type { AppConfig } from '../config.ts'
import { closeMongo, ensureScheduleNotes, type ScheduleNoteDocument } from '../db.ts'

const SAVING_UNAVAILABLE = { error: 'Saving is unavailable' }
const INVALID_NOTE = { error: 'Invalid note' }
const TEXT_LIMIT = 2000
const LIST_LIMIT = 100

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

async function createNote(req: Request, res: Response, config: AppConfig): Promise<void> {
  if (!isRecord(req.body) || typeof req.body.text !== 'string') {
    res.status(400).json(INVALID_NOTE)
    return
  }

  const text = req.body.text.trim()
  if (text.length === 0 || text.length > TEXT_LIMIT) {
    res.status(400).json(INVALID_NOTE)
    return
  }

  const collection = await ensureScheduleNotes(config.mongodbUri, config.mongodbDbName)
  if (!collection) {
    res.status(503).json(SAVING_UNAVAILABLE)
    return
  }

  try {
    await collection.insertOne({ text, createdAt: new Date() })
  } catch (error) {
    console.error(error)
    await closeMongo()
    res.status(503).json(SAVING_UNAVAILABLE)
    return
  }

  res.status(201).json({ ok: true })
}

async function listNotes(req: Request, res: Response, config: AppConfig): Promise<void> {
  if (!config.adminPassword || !isAdminRequest(req, config.adminPassword)) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  const collection = await ensureScheduleNotes(config.mongodbUri, config.mongodbDbName)
  if (!collection) {
    res.status(503).json(SAVING_UNAVAILABLE)
    return
  }

  try {
    const documents = await collection.find({}).sort({ createdAt: -1 }).limit(LIST_LIMIT).toArray()
    res.setHeader('Cache-Control', 'no-store')
    res.json({
      notes: documents.map(toPublicNote),
    })
  } catch (error) {
    console.error(error)
    await closeMongo()
    res.status(503).json(SAVING_UNAVAILABLE)
  }
}

function toPublicNote(document: ScheduleNoteDocument & { _id: ObjectId }) {
  return {
    id: String(document._id),
    text: typeof document.text === 'string' ? document.text : '',
    createdAt: document.createdAt instanceof Date ? document.createdAt.toISOString() : null,
  }
}

export function registerScheduleRoutes(app: Express, config: AppConfig): void {
  app.post('/api/schedule/notes', (req, res, next) => {
    createNote(req, res, config).catch(next)
  })

  app.get('/api/admin/schedule-notes', (req, res, next) => {
    listNotes(req, res, config).catch(next)
  })
}
