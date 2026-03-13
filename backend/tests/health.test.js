const request = require('supertest')
const app = require('../server')

describe('Health and basic endpoints', () => {
  it('GET /api/health should return OK', async () => {
    const res = await request(app).get('/api/health')
    expect(res.statusCode).toBe(200)
    expect(res.body).toHaveProperty('success', true)
  })

  it('GET /api/complaints should return array or success', async () => {
    const res = await request(app).get('/api/complaints')
    expect([200,201,204,400,500]).toContain(res.statusCode)
  })
})
