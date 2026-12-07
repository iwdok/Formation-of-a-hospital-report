import React from 'react'
import { roverstore } from './roverStore.mjs'
import { useLocalObservable } from 'mobx-react'

const RoverContext = React.createContext(null)

export const RoverProvider = ({children}) => {
  const roverStore = useLocalObservable(roverstore)

  return <RoverContext.Provider value={roverStore}>
    {children}
  </RoverContext.Provider>
}

export const useRoverStore = () => React.useContext(RoverContext)