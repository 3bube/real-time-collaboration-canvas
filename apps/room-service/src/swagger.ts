export const swaggerConfig = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Room Service API',
      version: '1.0.0',
      description: 'Room management, membership, and invite functionality for the collaborative canvas'
    },
    servers: [
      {
        url: 'http://localhost:3002',
        description: 'Local development'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'JWT token in Authorization header'
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/swagger-schemas.ts']
}
