import { useSyncExternalStore } from 'react'
import { getDataVersion, subscribeToData } from '../services/dataEvents'

// Changes whenever any service writes data. Add it to a fetch key to refresh.
export const useDataVersion = () => useSyncExternalStore(subscribeToData, getDataVersion)
