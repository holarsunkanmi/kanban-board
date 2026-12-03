'use client'

import { useEffect, useState } from 'react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import boardReducer, { hydrate } from './boardSlice'
import { loadBoard, saveBoard } from '@/lib/storage'

function makeStore() {
  return configureStore({ reducer: { board: boardReducer } })
}

export default function StoreProvider({ children }) {
  // One store per browser session, created lazily on the client.
  const [store] = useState(makeStore)

  useEffect(() => {
    // localStorage only exists in the browser, so load the saved board after mount.
    store.dispatch(hydrate(loadBoard()))
    let last = store.getState().board
    return store.subscribe(() => {
      const board = store.getState().board
      if (board !== last && board.hydrated) {
        last = board
        saveBoard({ tasks: board.tasks, columns: board.columns })
      }
    })
  }, [store])

  return <Provider store={store}>{children}</Provider>
}
