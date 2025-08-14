import type { HttpContext } from '@adonisjs/core/http'
import Persona from '#models/persona'
import { DateTime } from 'luxon'
import { MongoClient } from 'mongodb'

const mongoUri = process.env.MONGO_URI || 'mongodb+srv://myAtlasDBUser:db12345@myatlasclusteredu.6u0pek4.mongodb.net/'
const mongoDb = 'test'
const auditCollection = 'auditoria'

export default class PersonasController {
  async index({ response }: HttpContext) {
    try {
      const personas = await Persona.query().whereNull('deleted_at')
      return response.ok({ success: true, data: personas })
    } catch (error) {
      return response.status(500).send({
        success: false,
        message: 'Error al obtener las personas',
        error: error.message,
      })
    }
  }

  async show({ params, response }: HttpContext) {
    try {
      const persona = await Persona.query()
        .where('id', params.id)
        .whereNull('deleted_at')
        .firstOrFail()

      return response.ok({ success: true, data: persona })
    } catch (error) {
      if (error.code === 'E_ROW_NOT_FOUND') {
        return response.status(404).send({ success: false, message: 'Persona no encontrada' })
      }
      return response.status(500).send({
        success: false,
        message: 'Error al obtener la persona',
        error: error.message,
      })
    }
  }

  async store({ request, response, auth }: HttpContext) {
    try {
      const data = request.only(['nombre', 'edad', 'genero'])

      if (!data.nombre || data.nombre.trim() === '') {
        return response.status(400).send({ success: false, message: 'El nombre es requerido' })
      }

      if (data.edad == null || data.edad < 0 || data.edad > 150) {
        return response.status(400).send({ success: false, message: 'Edad inválida' })
      }

      if (!['masculino', 'femenino'].includes(data.genero)) {
        return response.status(400).send({
          success: false,
          message: 'El género debe ser masculino o femenino',
        })
      }

      const persona = await Persona.create(data)

      const usuario = auth.user?.fullName
      const client = new MongoClient(mongoUri)
      await client.connect()
      await client.db(mongoDb).collection(auditCollection).insertOne({
        usuario ,
        fecha: new Date(),
        accion: 'crear',
        detalles: `Persona creada: ${persona.nombre}`
      })
      await client.close()

      return response.created({
        success: true,
        data: persona,
        message: 'Persona creada exitosamente',
      })
    } catch (error) {
      return response.status(500).send({
        success: false,
        message: 'Error al crear la persona',
        error: error.message,
      })
    }
  }

  async update({ params, request, response, auth }: HttpContext) {
    try {
      const persona = await Persona.query()
        .where('id', params.id)
        .whereNull('deleted_at')
        .firstOrFail()

      const data = request.only(['nombre', 'edad', 'genero'])

      if (data.nombre !== undefined && data.nombre.trim() === '') {
        return response.status(400).send({ success: false, message: 'El nombre no puede estar vacío' })
      }

      if (data.edad !== undefined && (data.edad < 0 || data.edad > 150)) {
        return response.status(400).send({ success: false, message: 'Edad inválida' })
      }

      if (data.genero !== undefined && !['masculino', 'femenino'].includes(data.genero)) {
        return response.status(400).send({
          success: false,
          message: 'El género debe ser masculino o femenino',
        })
      }

      persona.merge(data)
      await persona.save()

      const usuario = auth.user?.fullName
      const client = new MongoClient(mongoUri)
      await client.connect()
      await client.db(mongoDb).collection(auditCollection).insertOne({
        usuario,
        fecha: new Date(),
        accion: 'editar',
        detalles: `Persona editada: ${persona.nombre}`
      })
      await client.close()

      return response.ok({
        success: true,
        data: persona,
        message: 'Persona actualizada exitosamente',
      })
    } catch (error) {
      if (error.code === 'E_ROW_NOT_FOUND') {
        return response.status(404).send({ success: false, message: 'Persona no encontrada' })
      }
      return response.status(500).send({
        success: false,
        message: 'Error al actualizar la persona',
        error: error.message,
      })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    try {
      const persona = await Persona.query()
        .where('id', params.id)
        .whereNull('deleted_at')
        .firstOrFail()

      persona.deletedAt = DateTime.local()
      await persona.save()

      // Auditoría: persona eliminada
      const usuario = auth.user?.fullName || auth.user?.email || 'desconocido'
      const client = new MongoClient(mongoUri)
      await client.connect()
      await client.db(mongoDb).collection(auditCollection).insertOne({
        usuario,
        fecha: new Date(),
        accion: 'eliminar',
        detalles: `Persona eliminada: ${persona.nombre}`
      })
      await client.close()

      return response.ok({
        success: true,
        message: 'Persona eliminada exitosamente',
      })
    } catch (error) {
      if (error.code === 'E_ROW_NOT_FOUND') {
        return response.status(404).send({ success: false, message: 'Persona no encontrada' })
      }
      return response.status(500).send({
        success: false,
        message: 'Error al eliminar la persona',
        error: error.message,
      })
    }
  }
}
