import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { DEFAULT_CONTENT } from '../data/defaultContent.js'

const ContentContext = createContext({
  content: DEFAULT_CONTENT,
  loading: false,
  refreshContent: async () => {},
  setContentLocal: () => {},
})

function deepMerge(defaults, incoming) {
  if (incoming === null || incoming === undefined) return defaults
  if (Array.isArray(defaults)) {
    return Array.isArray(incoming) ? incoming : defaults
  }
  if (typeof defaults === 'object' && typeof incoming === 'object') {
    const out = { ...defaults }
    for (const key of Object.keys(incoming)) {
      if (key in defaults) {
        out[key] = deepMerge(defaults[key], incoming[key])
      } else {
        out[key] = incoming[key]
      }
    }
    return out
  }
  return incoming
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_CONTENT)
  const [loading, setLoading] = useState(true)

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      if (data?.hasCustomContent && data?.content) {
        setContent(deepMerge(DEFAULT_CONTENT, data.content))
      } else {
        setContent(DEFAULT_CONTENT)
      }
    } catch {
      setContent(DEFAULT_CONTENT)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshContent()
  }, [refreshContent])

  return (
    <ContentContext.Provider
      value={{
        content,
        loading,
        refreshContent,
        setContentLocal: (next) => setContent(deepMerge(DEFAULT_CONTENT, next)),
      }}
    >
      {children}
    </ContentContext.Provider>
  )
}

export function useContent() {
  return useContext(ContentContext)
}
