'use strict'

const express = require('express')
const path = require('path')
const webpack = require('webpack')
const webpackDevMiddleware = require('webpack-dev-middleware')
const webpackConfig = require('./webpack.dev.conf')

const app = express()
const port = process.env.PORT || 8080

console.log('> Starting simple dev server...')

webpackConfig.then(config => {
  console.log('> Webpack config loaded, compiling...')
  
  const compiler = webpack(config)
  
  const devMiddleware = webpackDevMiddleware(compiler, {
    publicPath: config.output.publicPath,
    stats: 'minimal'
  })
  
  app.use(devMiddleware)
  
  app.use(express.static('static'))
  
  devMiddleware.waitUntilValid(() => {
    console.log('> Compilation complete!')
    console.log('> Server running at http://localhost:' + port)
  })
  
  app.listen(port, (err) => {
    if (err) {
      console.error('> Error starting server:', err)
      process.exit(1)
    }
    console.log('> Server listening on port ' + port)
  })
}).catch(err => {
  console.error('> Error loading webpack config:', err)
  process.exit(1)
})
