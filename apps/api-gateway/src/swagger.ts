export const swaggerConfig = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Gateway',
      version: '1.0.0',
      description: 'Main entry point for the collaborative canvas application'
    },
    servers: [
      {
        url: 'http://localhost:3000',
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
