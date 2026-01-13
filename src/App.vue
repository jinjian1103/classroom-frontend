<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

onMounted(async () => {
  // 应用启动时尝试获取用户信息
  try {
    await userStore.fetchCurrentUser()
  } catch  {
    // 获取失败，用户未登录
  }
})
</script>
