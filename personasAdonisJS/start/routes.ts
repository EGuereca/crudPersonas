/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

router.get('/', async () => {
  return {
    hello: 'world',
  }
})

// Rutas públicas
router.post('/api/register', '#controllers/auth_controller.register')
router.post('/api/login', '#controllers/auth_controller.login')

// Rutas protegidas
router.group(() => {
  router.get('/api/personas', '#controllers/personas_controller.index')
  router.get('/api/personas/:id', '#controllers/personas_controller.show')
  router.post('/api/personas', '#controllers/personas_controller.store')
  router.put('/api/personas/:id', '#controllers/personas_controller.update')
  router.delete('/api/personas/:id', '#controllers/personas_controller.destroy')
  router.post('/api/logout', '#controllers/auth_controller.logout')
  router.get('/api/auditoria', '#controllers/audit_controller.index')
}).use(middleware.auth())
