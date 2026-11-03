//permette di avere tutte le funzioni di stampa in una parte

const info = (...params) => {
    console.log(...params)
}

const error = (...params) => {
    console.error(...params)
}

module.exports = {info, error}