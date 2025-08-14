import { HttpContext } from '@adonisjs/core/http'
import { MongoClient } from 'mongodb'

const uri = process.env.MONGO_URI || 'mongodb+srv://myAtlasDBUser:db12345@myatlasclusteredu.6u0pek4.mongodb.net/'
const dbName = 'test'
const collectionName = 'auditoria'

const client = new MongoClient(uri)

export default class AuditController {
  public async index({ response }: HttpContext) {
    try {
      await client.connect()
      const db = client.db(dbName)
      const collection = db.collection(collectionName)

      const auditoria = await collection
        .find({})
        .sort({ fecha: -1 })
        .limit(100)
        .toArray()

      return response.ok(auditoria)
    } catch (error) {
      return response.status(500).json({
        error: 'Error al conectar con MongoDB',
        details: error.message,
      })
    } finally {
      await client.close()
    }
  }
}
