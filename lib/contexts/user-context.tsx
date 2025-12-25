"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface Address {
  id: string
  fullName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  zipCode: string
  isDefault: boolean
}

export interface Order {
  id: string
  items: Array<{
    productId: string
    name: string
    price: number
    quantity: number
    image: string
  }>
  totalAmount: number
  status: "pending" | "confirmed" | "shipped" | "delivered"
  paymentMethod: string
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED"
  shippingAddress: Address
  orderDate: string
  deliveryDate: string
}

interface User {
  id: string
  name: string
  email: string
  addresses: Address[]
  orders: Order[]
  browsingHistory: string[] // product IDs
}

interface UserContextType {
  user: User | null
  isLoggedIn: boolean
  login: (email: string, password: string) => boolean
  signup: (name: string, email: string, password: string) => boolean
  logout: () => void
  addAddress: (address: Omit<Address, "id">) => void
  updateAddress: (id: string, address: Partial<Address>) => void
  deleteAddress: (id: string) => void
  addOrder: (order: Omit<Order, "id" | "orderDate">) => void
  addToBrowsingHistory: (productId: string) => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user))
    } else {
      localStorage.removeItem("user")
    }
  }, [user])

  const login = (email: string, password: string) => {
    // Mock authentication
    const mockUser: User = {
      id: "user-1",
      name: "John Doe",
      email,
      addresses: [],
      orders: [],
      browsingHistory: [],
    }
    setUser(mockUser)
    return true
  }

  const signup = (name: string, email: string, password: string) => {
    // Mock signup
    const mockUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      addresses: [],
      orders: [],
      browsingHistory: [],
    }
    setUser(mockUser)
    return true
  }

  const logout = () => {
    setUser(null)
  }

  const addAddress = (address: Omit<Address, "id">) => {
    if (!user) return
    const newAddress: Address = {
      ...address,
      id: `addr-${Date.now()}`,
    }
    setUser({
      ...user,
      addresses: [...user.addresses, newAddress],
    })
  }

  const updateAddress = (id: string, updates: Partial<Address>) => {
    if (!user) return
    setUser({
      ...user,
      addresses: user.addresses.map((addr) => (addr.id === id ? { ...addr, ...updates } : addr)),
    })
  }

  const deleteAddress = (id: string) => {
    if (!user) return
    setUser({
      ...user,
      addresses: user.addresses.filter((addr) => addr.id !== id),
    })
  }

  const addOrder = (orderData: Omit<Order, "id" | "orderDate">) => {
    if (!user) return
    const newOrder: Order = {
      ...orderData,
      id: `order-${Date.now()}`,
      orderDate: new Date().toISOString(),
    }
    setUser({
      ...user,
      orders: [newOrder, ...user.orders],
    })
  }

  const addToBrowsingHistory = (productId: string) => {
    if (!user) return
    const history = user.browsingHistory.filter((id) => id !== productId)
    setUser({
      ...user,
      browsingHistory: [productId, ...history].slice(0, 20), // Keep last 20
    })
  }

  return (
    <UserContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        login,
        signup,
        logout,
        addAddress,
        updateAddress,
        deleteAddress,
        addOrder,
        addToBrowsingHistory,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}
