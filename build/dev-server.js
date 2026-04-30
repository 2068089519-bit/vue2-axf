'use strict'
require('./check-versions')()

const config = require('../config')
const devEnv = require('../config/dev.env')
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = JSON.parse(devEnv.NODE_ENV)
}

const opn = require('opn')
const path = require('path')
const express = require('express')
const webpack = require('webpack')
const proxyMiddleware = require('http-proxy-middleware')
const webpackConfigPromise = require('./webpack.dev.conf')

const port = process.env.PORT || config.dev.port
const autoOpenBrowser = !!config.dev.autoOpenBrowser
const proxyTable = config.dev.proxyTable

const app = express()

webpackConfigPromise.then(webpackConfig => {
  const compiler = webpack(webpackConfig)

  const devMiddleware = require('webpack-dev-middleware')(compiler, {
    publicPath: webpackConfig.output.publicPath,
    quiet: true
  })

  const hotMiddleware = require('webpack-hot-middleware')(compiler, {
    log: false,
    heartbeat: 2000
  })

  Object.keys(proxyTable).forEach(function (context) {
    let options = proxyTable[context]
    if (typeof options === 'string') {
      options = { target: options }
    }
    app.use(proxyMiddleware(options.filter || context, options))
  })

  app.use(require('connect-history-api-fallback')())

  app.use(devMiddleware)

  app.use(hotMiddleware)

  const staticPath = path.posix.join(config.dev.assetsPublicPath, config.dev.assetsSubDirectory)
  app.use(staticPath, express.static('./static'))

  const uri = 'http://localhost:' + port

  console.log('> Starting dev server...')
  
  devMiddleware.waitUntilValid(() => {
    console.log('> Listening at ' + uri + '\n')
    if (autoOpenBrowser && process.env.NODE_ENV !== 'testing') {
      opn(uri)
    }
  })

  app.listen(port, (err) => {
    if (err) {
      console.log(err)
      return
    }
    console.log('> Server started on port ' + port)
  })
}).catch(err => {
  console.error('Error starting server:', err)
})
