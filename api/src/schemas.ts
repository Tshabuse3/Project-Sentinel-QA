// JSON Schemas for the Juice Shop responses this suite checks.
// Only the fields the client relies on are required; extra fields are allowed,
// so a schema failure means a field was removed or changed type (a breaking change).

const product = {
  type: 'object',
  required: ['id', 'name', 'description', 'price', 'image'],
  properties: {
    id: { type: 'integer' },
    name: { type: 'string', minLength: 1 },
    description: { type: 'string' },
    price: { type: 'number', minimum: 0 },
    deluxePrice: { type: 'number', minimum: 0 },
    image: { type: 'string' },
  },
};

export const schemas = {
  error: {
    type: 'object',
  },

  registeredUser: {
    type: 'object',
    required: ['status', 'data'],
    properties: {
      status: { const: 'success' },
      data: {
        type: 'object',
        required: ['id', 'email', 'role'],
        properties: {
          id: { type: 'integer' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string' },
        },
      },
    },
  },

  login: {
    type: 'object',
    required: ['authentication'],
    properties: {
      authentication: {
        type: 'object',
        required: ['token', 'bid', 'umail'],
        properties: {
          token: { type: 'string', pattern: '^[\\w-]+\\.[\\w-]+\\.[\\w-]+$' },
          bid: { type: 'integer' },
          umail: { type: 'string' },
        },
      },
    },
  },

  whoami: {
    type: 'object',
    required: ['user'],
    properties: {
      user: {
        type: 'object',
        properties: { id: { type: 'integer' }, email: { type: 'string' } },
      },
    },
  },

  productList: {
    type: 'object',
    required: ['status', 'data'],
    properties: { status: { const: 'success' }, data: { type: 'array', items: product } },
  },

  singleProduct: {
    type: 'object',
    required: ['status', 'data'],
    properties: { status: { const: 'success' }, data: product },
  },

  basket: {
    type: 'object',
    required: ['status', 'data'],
    properties: {
      status: { const: 'success' },
      data: {
        type: 'object',
        required: ['id', 'Products'],
        properties: {
          id: { type: 'integer' },
          UserId: { type: ['integer', 'null'] },
          Products: {
            type: 'array',
            items: {
              allOf: [
                product,
                {
                  type: 'object',
                  required: ['BasketItem'],
                  properties: {
                    BasketItem: {
                      type: 'object',
                      required: ['id', 'quantity', 'ProductId', 'BasketId'],
                      properties: {
                        id: { type: 'integer' },
                        quantity: { type: 'integer', minimum: 1 },
                        ProductId: { type: 'integer' },
                        BasketId: { type: 'integer' },
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    },
  },

  basketItem: {
    type: 'object',
    required: ['status', 'data'],
    properties: {
      status: { const: 'success' },
      data: {
        type: 'object',
        required: ['id', 'ProductId', 'BasketId', 'quantity'],
        properties: {
          id: { type: 'integer' },
          ProductId: { type: 'integer' },
          BasketId: { type: 'integer' },
          quantity: { type: 'integer' },
        },
      },
    },
  },
} as const;

export type SchemaName = keyof typeof schemas;
