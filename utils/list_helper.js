const _ = require('lodash')



const dummy = (blogs) => {
    return 1
}

const totalLikes = (blogs) => {
    return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
    if (blogs.length === 0){
        return null
    }

    return blogs.reduce((favorite, blog) => blog.likes > favorite.likes ? blog : favorite)
}

const mostBlogs = (blogs) => {
    if (blogs.length === 0) {
        return null 
    }

    const counts = _.countBy(blogs, 'author')
    const authors = _.map(counts, (count, author) => ({
        author: author,
        blogs: count
    }))
    return _.maxBy(authors, 'blogs' )
}

const mostLikes = (blogs) => {
    if (blogs.length === 0) {
        return null
    }

    const groups = _.groupBy(blogs, 'author')
    const authors = _.map(groups, (authorBlogs, author) => ({
        author: author,
        likes: _.sumBy(authorBlogs, 'likes')
    }))

    return _.maxBy(authors, 'likes')
}


module.exports = {dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes}