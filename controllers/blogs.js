const blogsRouter = require('express').Router()
const { request } = require('express')
const Blog = require('../models/blog')

//manda richiesta per lista di tutti i blog
blogsRouter.get('/', (request, response) => {
    Blog.find({}).then((blogs) => {
        response.json(blogs)
    })
})

//richiesta di POST, crea nuovo blog e lo salvi nel database
blogsRouter.post('/', (request, response, next) => {
    const blog = new Blog(request.body)

    blog.save()
        .then((result) => {
            response.status(201).json(result)
        })
        .catch((error) => next(error))
         
})

module.exports = blogsRouter