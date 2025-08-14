import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import { MongoClient } from 'mongodb'

const mongoUri = process.env.MONGO_URI || 'mmongodb+srv://myAtlasDBUser:db12345@myatlasclusteredu.6u0pek4.mongodb.net/'
const mongoDb = 'test'
const auditCollection = 'auditoria'

export default class AuthController {
  public async register({ request, response }: HttpContext) {
    try {
      const data = request.only(['email', 'password', 'fullName'])  

      if (!data.email || !data.password || !data.fullName) {
        return response.badRequest({ message: 'Todos los campos son obligatorios' })
      }

      const exists = await User.findBy('email', data.email)
      if (exists) {
        return response.conflict({ message: 'El correo ya está registrado' })
      }

      const user = await User.create(data)
      user.password = undefined as any 

      return response.created({
        message: 'Usuario registrado exitosamente',
        user,
      })
    } catch (error) {
      return response.internalServerError({
        message: 'Error al registrar el usuario',
        error: error.message,
      })
    }
  }

  public async login({ request, response }: HttpContext) {
    try {
      const { email, password } = request.only(['email', 'password'])

      const user = await User.findBy('email', email)
      if (!user) {
        return response.unauthorized({ message: 'Credenciales inválidas' })
      }

      const passwordVerified = await hash.verify(user.password, password)
      if (!passwordVerified) {
        return response.unauthorized({ message: 'Credenciales inválidas' })
      }

      const token = await User.accessTokens.create(user, ['*'])

      user.password = undefined as any

      
      const client = new MongoClient(mongoUri)
      await client.connect()
      await client.db(mongoDb).collection(auditCollection).insertOne({
        usuario: user.fullName,
        fecha: new Date(),
        accion: 'login',
        detalles: 'Inicio de sesión exitoso'
      })
      await client.close()

      return response.ok({
        message: 'Inicio de sesión exitoso',
        user,
        token: {
          type: token.type,
          value: token.value?.release(), 
          expiresAt: token.expiresAt,
        },
      })
    } catch (error) {
      return response.internalServerError({
        message: 'Error al iniciar sesión',
        error: error.message,
      })
    }
  }


  public async logout({ auth, response }: HttpContext) {
    try {
      const user = auth.user
      const currentToken = user?.currentAccessToken

      if (user && currentToken) {
        await User.accessTokens.delete(user, currentToken.identifier)
        const client = new MongoClient(mongoUri)
        await client.connect()
        await client.db(mongoDb).collection(auditCollection).insertOne({
          usuario: user.fullName,
          fecha: new Date(),
          accion: 'logout',
          detalles: 'Cierre de sesión exitoso'
        })
        await client.close()
      }

      return response.ok({ message: 'Sesión cerrada correctamente' })
    } catch (error) {
      return response.internalServerError({
        message: 'Error al cerrar sesión',
        error: error.message,
      })
    }
  }
}
