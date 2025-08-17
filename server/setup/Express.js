const compression = require('compression')
const session = require('express-session')
const cors = require('cors')
const bodyParser = require('body-parser')
const methodOverride = require('method-override')
const logger = require('morgan')
const helmet = require('helmet')

module.exports = (server, config) => {
  const { prod, cookie } = config
  // Helmet helps you secure your Express servers by setting various HTTP headers
  // https://github.com/helmetjs/helmet
  server.use(helmet())

  // Enable CORS with various options
  // https://github.com/expressjs/cors
  server.use(cors())
  server.disable('x-powered-by')
  // GZIP files
  server.use(compression())
  // Basic logger(dev)
  if (!prod) server.use(logger('dev'))

  // Parse incoming request bodies
  // https://github.com/expressjs/body-parser
  server.use(bodyParser.json())
  server.use(bodyParser.urlencoded({ extended: true }))

  // Sessions (consider using a DB to manage sessions in prod)
  server.set('trust proxy', 1);  
  server.use(session({
    secret: cookie.secret,
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 60000,secure: true, }
  }))
  server.use(function(req,res,next){
    if(!req.session){
        return next(new Error('Oh no')) //handle error
    }
    next() //otherwise continue
  });

  // Lets you use HTTP verbs such as PUT or DELETE
  // https://github.com/expressjs/method-override
  server.use(methodOverride())
}
