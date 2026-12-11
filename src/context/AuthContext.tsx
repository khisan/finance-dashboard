import { useState, useEffect, createContext, useContext } from "react"
import { LoginRequest, AuthContextType } from "../types/auth"
import { User } from "@/types/user"
import { authServices } from "@/services/auth/authService"
import {
  clearAuthStorage,
  persistAuthSession,
  persistAuthUser,
  readAuthToken,
  readAuthUserRaw,
  setRememberedEmail,
} from "@/lib/authStorage"

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = readAuthUserRaw()
    if (!storedUser) return null
    try {
      return JSON.parse(storedUser)
    } catch (error) {
      console.error("Gagal parse data user:", error)
      clearAuthStorage()
      return null
    }
  })
  const [token, setToken] = useState<string | null>(() => readAuthToken())
  const [isLoading, setIsLoading] = useState<boolean>(false)

  useEffect(() => {
    const storedUser = readAuthUserRaw()
    const storedToken = readAuthToken()

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
      } catch (error) {
        console.error("Gagal parse data user:", error)
        clearAuthStorage()
      }
    }

    setIsLoading(false)
  }, [])

  const login = async (credentials: LoginRequest): Promise<void> => {
    setIsLoading(true)
    try {
      const token = await authServices.login(credentials)
      const remember = credentials.rememberMe === true
      persistAuthSession(token, remember)
      setRememberedEmail(remember ? credentials.email : null)
      setToken(token)
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    // Session is cleared from both storages; the remembered email stays
    // so the login form can still autofill it next time.
    clearAuthStorage()
    setUser(null)
    setToken(null)
  }

  const getUser = async (email: string) => {
    setIsLoading(true)
    try {
      const user = await authServices.getUser(email)
      persistAuthUser(JSON.stringify(user))
      setUser(user)
      console.log("set user: ", user)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, getUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}
