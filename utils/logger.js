//permette di avere tutte le funzioni di stampa in una parte

const info = (...params) => {
    if (process.env.NODE_ENV !== 'test'){
        console.log(...params)
    }
    
}

const error = (...params) => {
    if (process.env.NODE_ENV !== 'test') {
        console.error(...params)
    }
    
}

module.exports = {info, error}