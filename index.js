require('dotenv').config() //carica la librerira dotenv e di leggere e copiare ogni riga li presente
const express = require('express') // server e gestione HTPP
const mongoose = require('mongoose') // database e comunicazione con esso
const logger = require('./utils/loggers') //connessione ai logger

const app = express() //questo oggetto rappressenta ora il server

//descrive come è fatto il blog - schema
const blogSchema = mongoose.Schema({ 
  title: String,
  author: String,
  url: String,
  likes: Number,
})

//crea effettivamente il modello che utilizza lo schema prima descritto
const Blog = mongoose.model('Blog', blogSchema)

//definisce la connesione con il database
const mongoUrl = process.env.MONGODB_URI
mongoose.connect(mongoUrl, { family: 4 })

app.use(express.json()) //middleware che legge richiesta, se json lo trasforma in javascript

//manda lista di tutti i blog
app.get('/api/blogs', (request, response) => {
  Blog.find({}).then((blogs) => {
    response.json(blogs)
  })
})

//richiesta di POST, crea nuovo blog e lo salvi nel database
app.post('/api/blogs', (request, response) => {
  const blog = new Blog(request.body)

  blog.save().then((result) => {
    response.status(201).json(result)
  })
})

//accedi alla porta per comunicare, accende il server
const PORT = process.env.PORT || 3003
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`)
})