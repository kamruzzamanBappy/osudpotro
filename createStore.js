import Immutable from 'immutable'
import { createWrapper, HYDRATE } from "next-redux-wrapper";
import thunkMiddleware from 'redux-thunk'
import { createLogger } from 'redux-logger'
import { createStore, applyMiddleware } from 'redux'
import { composeWithDevTools } from 'redux-devtools-extension'
import {prod} from './config'
import rootReducer from './reducers'


const appReducer = (state, action) => {
  if (action.type === HYDRATE) {
    const nextState = {
      ...state, 
      ...action.payload, 
    }
    if (state.login.currentUser) {
      nextState.login.currentUser = state.login.currentUser
    }
    return nextState
  } else {
    return rootReducer(state, action)
  }
}

function createMiddlewares (middlewares) {
  if (!prod) {
    middlewares.push(createLogger({
      level: 'info',
      collapsed: true,
      stateTransformer: (state) => {
        const newState = {}

        for (const i of Object.keys(state)) {
          if (Immutable.Iterable.isIterable(state[i])) {
            newState[i] = state[i].toJS()
          } else {
            newState[i] = state[i]
          }
        }

        return newState
      }
    }))
    return composeWithDevTools(applyMiddleware(...middlewares));
  }

  return applyMiddleware(...middlewares)
}

const makeStore = (context) => {
  const { isServer } = context

  if (isServer) {
    return createStore(appReducer, createMiddlewares([thunkMiddleware]));
  } else {
    const { persistStore, persistReducer } = require("redux-persist");
    const storage = require("redux-persist/lib/storage").default;
    const persistConfig = {
      key: 'root',
      storage,
      whitelist: ['login']
    }

    const persistedReducer = persistReducer(persistConfig, appReducer)
    const appStore = createStore(
      persistedReducer,
      createMiddlewares([thunkMiddleware])
    ); 
    appStore.__persistor = persistStore(appStore);
    return appStore;
  }
}

export const wrapper = createWrapper(makeStore);
