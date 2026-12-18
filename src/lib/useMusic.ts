import { useSyncExternalStore } from 'react'
import { getMusicState, subscribeMusic } from './music'

export const useMusic = () =>
  useSyncExternalStore(subscribeMusic, getMusicState, getMusicState)
