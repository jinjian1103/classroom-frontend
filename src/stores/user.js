import { defineStore } from 'pinia'
import { getCurrentUser, logout } from '@/api/auth'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref('')

  const setUser = (userData) => {
    user.value = userData
  }

  const setToken = (newToken) => {
    token.value = newToken
  }

  const fetchCurrentUser = async () => {
    try {
      const res = await getCurrentUser()
      user.value = res.data
      return res.data
    } catch (error) {
      user.value = null
      throw error
    }
  }

  const userLogout = async () => {
    try {
      await logout()
    } finally {
      user.value = null
      token.value = ''
    }
  }

  return {
    user,
    token,
    setUser,
    setToken,
    fetchCurrentUser,
    userLogout
  }
})
