const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

// prima di ogni test: un solo utente, "root" con password "segreta"
beforeEach(async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('segreta', 10)
    const user = new User({ username: 'root', name: 'Admin', passwordHash })
    await user.save()
})

test('login with correct password returns a token', async () => {
    const response = await api
        .post('/api/login')
        .send({ username: 'root', password: 'segreta' })
        .expect(200)

    assert(response.body.token)
    assert.strictEqual(response.body.username, 'root')
})

test('login with wrong password fails', async () => {
    const response = await api
        .post('/api/login')
        .send({ username: 'root', password: 'sbagliata' })
        .expect(401)

    assert.strictEqual(response.body.token, undefined)
})

test('login with unknown username fails', async () => {
    await api
        .post('/api/login')
        .send({ username: 'nessuno', password: 'segreta' })
        .expect(401)
})

after(async () => {
    await mongoose.connection.close()
})
