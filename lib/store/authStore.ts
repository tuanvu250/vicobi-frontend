import { refreshToken as callRefreshToken } from './../api/services/authService'
import { create } from 'zustand'
import { getCookie, setCookie, deleteCookie } from 'cookies-next'
import apiService, { apiAIService } from '@/lib/api/core'
import { getAuthCookieConfig } from '@/lib/utils/cookieConfig'

export interface User {
  at_hash?: string
  sub: string
  email_verified?: boolean
  iss: string
  'cognito:username': string
  aud: string
  event_id?: string
  token_use?: string
  auth_time?: number
  exp: number
  'custom:role'?: string
  iat: number
  jti?: string
  email: string
}

// Helper function to decode JWT token
const decodeJWT = (token: string) => {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Failed to decode JWT token:', error)
    return null
  }
}

// Check if token is expired
const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeJWT(token)
    if (!decoded || !decoded.exp) {
      return true
    }

    // exp is in seconds, Date.now() is in milliseconds
    const expirationTime = decoded.exp * 1000
    const currentTime = Date.now()

    // Add 5 minute buffer before actual expiry
    const bufferTime = 5 * 60 * 1000

    return currentTime >= expirationTime - bufferTime
  } catch (error) {
    console.error('Failed to check token expiry:', error)
    return true
  }
}

// Get token expiry time in milliseconds
const getTokenExpiryTime = (token: string): number | null => {
  try {
    const decoded = decodeJWT(token)
    if (!decoded || !decoded.exp) {
      return null
    }
    return decoded.exp * 1000
  } catch (error) {
    console.error('Failed to get token expiry time:', error)
    return null
  }
}

interface AuthState {
  token: string | null
  refreshToken: string | null
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isInitialized: boolean
  tokenExpiryTimer: NodeJS.Timeout | null

  // Actions
  setToken: (token: string | null, refreshToken?: string | null) => void
  setUser: (user: User | null) => void
  login: (token: string, refreshToken?: string) => void
  logout: () => void
  syncAuthState: () => void
  syncUserFromProfile: (user: User) => void
  refreshAccessToken: () => Promise<boolean>
  checkTokenExpiry: () => void
  scheduleTokenRefresh: (token: string) => void
  clearTokenExpiryTimer: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  tokenExpiryTimer: null,

  setToken: (token, refreshToken) => {
    if (token) {
      setCookie('auth-token', token, getAuthCookieConfig())
      if (refreshToken) {
        setCookie('refresh-token', refreshToken, {
          ...getAuthCookieConfig(),
          maxAge: 30 * 24 * 60 * 60, // 30 days for refresh token
        })
      }
      apiService.setAuthToken(token)
      apiAIService.setAuthToken(token)

      // Schedule token refresh
      get().scheduleTokenRefresh(token)
    } else {
      const cookieConfig = getAuthCookieConfig()
      deleteCookie('auth-token', {
        path: cookieConfig.path,
        domain: cookieConfig.domain,
        secure: cookieConfig.secure,
      })
      deleteCookie('refresh-token', {
        path: cookieConfig.path,
        domain: cookieConfig.domain,
        secure: cookieConfig.secure,
      })
      apiService.setAuthToken(null)
      apiAIService.setAuthToken(null)

      // Clear timer
      get().clearTokenExpiryTimer()
    }

    set({ token, refreshToken, isAuthenticated: !!token })
  },

  setUser: (user) => {
    if (user) {
      const state = get()
      const userWithId = { ...user }
      if (state.token) {
        const decodedToken = decodeJWT(state.token)
        if (decodedToken && decodedToken.sub) {
          userWithId.sub = decodedToken.sub
        }
      }
      set({ user: userWithId })
    } else {
      set({ user: null })
    }
  },

  login: (token, refreshToken) => {
    setCookie('auth-token', token, getAuthCookieConfig())
    if (refreshToken) {
      setCookie('refresh-token', refreshToken, {
        ...getAuthCookieConfig(),
        maxAge: 30 * 24 * 60 * 60,
      })
    }
    apiService.setAuthToken(token)
    apiAIService.setAuthToken(token)

    const decoded = decodeJWT(token)
    let baseUser: User | null = null

    if (decoded && decoded.sub) {
      baseUser = {
        sub: decoded.sub,
        email: decoded.email || '',
        'cognito:username': decoded['cognito:username'] || decoded.sub,
        at_hash: decoded.at_hash,
        email_verified: decoded.email_verified,
        iss: decoded.iss,
        aud: decoded.aud,
        event_id: decoded.event_id,
        token_use: decoded.token_use,
        auth_time: decoded.auth_time,
        exp: decoded.exp,
        'custom:role': decoded['custom:role'],
        iat: decoded.iat,
        jti: decoded.jti,
      } as User
    }

    const mergedUser = baseUser || null

    set({
      token,
      refreshToken: refreshToken || null,
      user: mergedUser,
      isAuthenticated: true,
    })

    // Schedule token refresh
    get().scheduleTokenRefresh(token)
  },

  logout: () => {
    const cookieConfig = getAuthCookieConfig()
    deleteCookie('auth-token', {
      path: cookieConfig.path,
      domain: cookieConfig.domain,
      secure: cookieConfig.secure,
    })
    deleteCookie('refresh-token', {
      path: cookieConfig.path,
      domain: cookieConfig.domain,
      secure: cookieConfig.secure,
    })
    deleteCookie('auth-user', {
      path: cookieConfig.path,
      domain: cookieConfig.domain,
      secure: cookieConfig.secure,
    })
    apiService.setAuthToken(null)
    apiAIService.setAuthToken(null)

    // Clear timer
    get().clearTokenExpiryTimer()

    set({
      token: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    })
  },

  refreshAccessToken: async () => {
    try {
      const { refreshToken, user } = get()

      if (!refreshToken) {
        console.warn('No refresh token available')
        get().logout()
        return false
      }

      if (!user) {
        console.warn('No user information available for token refresh')
        get().logout()
        return false
      }

      // Call Cognito refresh token API
      const response = (await callRefreshToken(user.email, refreshToken)) as {
        idToken: string
        accessToken: string
        refreshToken?: string
      }

      if (response.idToken && response.accessToken) {
        get().setToken(response.idToken, response.refreshToken || refreshToken)
        console.log('Token refreshed successfully')
        return true
      }

      return false
    } catch (error) {
      console.error(' Failed to refresh token:', error)
      get().logout()
      window.dispatchEvent(new Event('logout'))
      return false
    }
  },

  checkTokenExpiry: () => {
    const { token } = get()

    if (!token) {
      return
    }

    if (isTokenExpired(token)) {
      console.warn('Token is expired, attempting refresh...')
      get().refreshAccessToken()
    }
  },

  scheduleTokenRefresh: (token: string) => {
    // Clear existing timer
    get().clearTokenExpiryTimer()

    const expiryTime = getTokenExpiryTime(token)

    if (!expiryTime) {
      return
    }

    // Calculate time until token expires (with 5 min buffer)
    const currentTime = Date.now()
    const timeUntilExpiry = expiryTime - currentTime - 5 * 60 * 1000

    if (timeUntilExpiry <= 0) {
      // Token already expired or about to expire
      get().refreshAccessToken()
      return
    }

    console.log(
      `Token refresh scheduled in ${Math.floor(timeUntilExpiry / 1000 / 60)} minutes`,
    )

    // Schedule refresh
    const timer = setTimeout(() => {
      console.log('Auto-refreshing token...')
      get().refreshAccessToken()
    }, timeUntilExpiry)

    set({ tokenExpiryTimer: timer })
  },

  clearTokenExpiryTimer: () => {
    const { tokenExpiryTimer } = get()
    if (tokenExpiryTimer) {
      clearTimeout(tokenExpiryTimer)
      set({ tokenExpiryTimer: null })
    }
  },

  syncAuthState: () => {
    if (typeof window === 'undefined') return

    const cookieToken = getCookie('auth-token')
    const cookieRefreshToken = getCookie('refresh-token')

    set((state) => {
      const storeHasToken = !!state.token
      const cookieHasToken = !!cookieToken

      if (storeHasToken !== cookieHasToken) {
        if (cookieHasToken) {
          // Check if token is expired
          if (isTokenExpired(cookieToken as string)) {
            console.warn('Stored token is expired')
            get().refreshAccessToken()
            return state
          }

          apiService.setAuthToken(cookieToken as string)
          apiAIService.setAuthToken(cookieToken as string)

          let userData = null
          const decoded = decodeJWT(cookieToken as string)
          if (decoded && decoded.sub) {
            userData = {
              sub: decoded.sub,
              email: decoded.email || '',
              'cognito:username': decoded['cognito:username'] || decoded.sub,
              at_hash: decoded.at_hash,
              email_verified: decoded.email_verified,
              iss: decoded.iss,
              aud: decoded.aud,
              event_id: decoded.event_id,
              token_use: decoded.token_use,
              auth_time: decoded.auth_time,
              exp: decoded.exp,
              'custom:role': decoded['custom:role'],
              iat: decoded.iat,
              jti: decoded.jti,
            } as User
          }

          // Schedule token refresh
          get().scheduleTokenRefresh(cookieToken as string)

          return {
            token: cookieToken as string,
            refreshToken: (cookieRefreshToken as string) || null,
            user: userData,
            isAuthenticated: true,
            isInitialized: true,
          }
        } else {
          apiService.setAuthToken(null)
          apiAIService.setAuthToken(null)

          get().clearTokenExpiryTimer()
          return {
            token: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,
            isInitialized: true,
          }
        }
      }

      if (storeHasToken && state.token) {
        // Check token expiry on sync
        if (isTokenExpired(state.token)) {
          console.warn('Token expired during sync')
          get().refreshAccessToken()
        } else {
          apiService.setAuthToken(state.token)
          apiAIService.setAuthToken(state.token)
        }
      }

      return { isAuthenticated: storeHasToken, isInitialized: true }
    })
  },

  syncUserFromProfile: (user: User) => {
    if (typeof window === 'undefined') return

    const state = get()
    const userWithId = { ...user }

    if (state.token) {
      const decodedToken = decodeJWT(state.token)
      if (decodedToken && decodedToken.sub) {
        userWithId.sub = decodedToken.sub
      }
    }

    setCookie('auth-user', JSON.stringify(userWithId), getAuthCookieConfig())
    set({ user: userWithId })
  },
}))

// Initialize auth state
const initializeAuth = () => {
  if (typeof window === 'undefined') return

  const state = useAuthStore.getState()
  const cookieToken = getCookie('auth-token')
  const cookieRefreshToken = getCookie('refresh-token')

  console.log(' [AUTH INIT] Initializing auth state:', {
    hasCookieToken: !!cookieToken,
    hasCookieRefreshToken: !!cookieRefreshToken,
    storeToken: state.token,
    storeIsAuthenticated: state.isAuthenticated,
  })

  if (cookieToken) {
    // Check if token is expired
    if (isTokenExpired(cookieToken as string)) {
      console.warn('[AUTH INIT] Token is expired on init')
      state.refreshAccessToken()
      return
    }

    if (!state.token || state.token !== cookieToken) {
      apiService.setAuthToken(cookieToken as string)
      apiAIService.setAuthToken(cookieToken as string)
      state.setToken(cookieToken as string, cookieRefreshToken as string)
    } else {
      apiService.setAuthToken(cookieToken as string)
      apiAIService.setAuthToken(cookieToken as string)
      state.scheduleTokenRefresh(cookieToken as string)
    }

    if (!state.user) {
      const decoded = decodeJWT(cookieToken as string)
      if (decoded && decoded.sub) {
        const userData = {
          sub: decoded.sub,
          email: decoded.email || '',
          'cognito:username': decoded['cognito:username'] || decoded.sub,
          at_hash: decoded.at_hash,
          email_verified: decoded.email_verified,
          iss: decoded.iss,
          aud: decoded.aud,
          event_id: decoded.event_id,
          token_use: decoded.token_use,
          auth_time: decoded.auth_time,
          exp: decoded.exp,
          'custom:role': decoded['custom:role'],
          iat: decoded.iat,
          jti: decoded.jti,
        } as User
        state.setUser(userData)
      }
    }
  } else {
    if (state.token || state.isAuthenticated) {
      state.logout()
    }
  }

  state.syncAuthState()

  // Check token expiry periodically (every 1 minute)
  setInterval(() => {
    state.checkTokenExpiry()
  }, 60 * 1000)

  const handleLogout = () => {
    state.logout()
  }

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      state.checkTokenExpiry()
    }
  }

  window.addEventListener('logout', handleLogout)
  window.addEventListener('visibilitychange', handleVisibilityChange)

  window.addEventListener('beforeunload', () => {
    window.removeEventListener('logout', handleLogout)
    window.removeEventListener('visibilitychange', handleVisibilityChange)
  })
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'complete') {
    initializeAuth()
  } else {
    document.addEventListener('DOMContentLoaded', initializeAuth)
    setTimeout(initializeAuth, 0)
  }
}
