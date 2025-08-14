import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'


const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

// Añade la interfaz HasApiTokens para que el modelo tenga métodos y propiedades de tokens
export default class User extends compose (BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare fullName: string | null

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  // Proveedor de tokens de acceso para este modelo
    public static readonly accessTokens = DbAccessTokensProvider.forModel(User)


  // Para TypeScript y seguridad, declara que tu modelo tiene los tokens
 public accessTokens!: typeof User.accessTokens
  public currentAccessToken?: InstanceType<typeof User.accessTokens['BaseModel']> | null
}
