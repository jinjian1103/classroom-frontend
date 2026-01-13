<!-- eslint-disable vue/multi-word-component-names --><template>
  <div class="profile-container">
    <h2 class="page-title">个人信息</h2>

    <div class="profile-content">
      <el-card class="profile-card">
        <div class="card-header">
          <h3>基本信息</h3>
          <el-button type="primary" @click="showEditDialog" :disabled="editing">
            编辑信息
          </el-button>
        </div>

        <div class="user-info">
          <div class="info-item">
            <label>用户名：</label>
            <span>{{ userInfo.username }}</span>
          </div>
          <div class="info-item">
            <label>姓名：</label>
            <span v-if="!editing">{{ userInfo.name }}</span>
            <el-input v-else v-model="editForm.name" placeholder="请输入姓名" />
          </div>
          <div class="info-item">
            <label>手机号：</label>
            <span v-if="!editing">{{ userInfo.phone || '未设置' }}</span>
            <el-input v-else v-model="editForm.phone" placeholder="请输入手机号" />
          </div>
          <div class="info-item">
            <label>用户角色：</label>
            <el-tag :type="userInfo.role === 'ADMIN' ? 'danger' : 'success'">
              {{ userInfo.role === 'ADMIN' ? '管理员' : '普通用户' }}
            </el-tag>
          </div>
          <div class="info-item">
            <label>注册时间：</label>
            <span>{{ formatDateTime(userInfo.createdAt) }}</span>
          </div>
        </div>

        <div v-if="editing" class="edit-actions">
          <el-button @click="cancelEdit">取消</el-button>
          <el-button type="primary" @click="saveProfile" :loading="saving">
            保存修改
          </el-button>
        </div>
      </el-card>

      <el-card class="password-card">
        <h3>修改密码</h3>
        <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules">
          <el-form-item label="当前密码" prop="currentPassword">
            <el-input
              v-model="passwordForm.currentPassword"
              type="password"
              placeholder="请输入当前密码"
              show-password
            />
          </el-form-item>

          <el-form-item label="新密码" prop="newPassword">
            <el-input
              v-model="passwordForm.newPassword"
              type="password"
              placeholder="请输入新密码"
              show-password
            />
          </el-form-item>

          <el-form-item label="确认新密码" prop="confirmPassword">
            <el-input
              v-model="passwordForm.confirmPassword"
              type="password"
              placeholder="请再次输入新密码"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="changePassword" :loading="changingPassword">
              修改密码
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { updateProfile, updatePassword } from '@/api/user'

const userStore = useUserStore()

const userInfo = reactive({
  username: '',
  name: '',
  phone: '',
  role: '',
  createdAt: ''
})

const editing = ref(false)
const saving = ref(false)
const changingPassword = ref(false)

// 编辑表单
const editForm = reactive({
  name: '',
  phone: ''
})

// 密码表单
const passwordFormRef = ref()
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const loadUserInfo = async () => {
  try {
    if (userStore.user) {
      Object.assign(userInfo, userStore.user)
      Object.assign(editForm, {
        name: userStore.user.name,
        phone: userStore.user.phone || ''
      })
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

const showEditDialog = () => {
  editing.value = true
  Object.assign(editForm, {
    name: userInfo.name,
    phone: userInfo.phone || ''
  })
}

const cancelEdit = () => {
  editing.value = false
}

const saveProfile = async () => {
  // 简单验证
  if (!editForm.name.trim()) {
    ElMessage.warning('姓名不能为空')
    return
  }

  if (editForm.phone && !/^1[3-9]\d{9}$/.test(editForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  try {
    saving.value = true

    await updateProfile({
      name: editForm.name,
      phone: editForm.phone
    })

    // 更新本地存储的用户信息
    userInfo.name = editForm.name
    userInfo.phone = editForm.phone

    if (userStore.user) {
      userStore.user.name = editForm.name
      userStore.user.phone = editForm.phone
    }

    ElMessage.success('个人信息更新成功')
    editing.value = false
  } catch (error) {
    console.error('更新失败:', error)
    ElMessage.error('更新失败')
  } finally {
    saving.value = false
  }
}

const changePassword = async () => {
  if (!passwordFormRef.value) return

  try {
    await passwordFormRef.value.validate()
    changingPassword.value = true

    // 验证当前密码
    if (userInfo.password && passwordForm.currentPassword !== userInfo.password) {
      ElMessage.error('当前密码错误')
      return
    }

    await updatePassword({
      newPassword: passwordForm.newPassword
    })

    ElMessage.success('密码修改成功')
    passwordFormRef.value.resetFields()
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error('修改密码失败')
  } finally {
    changingPassword.value = false
  }
}

const formatDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped>
.profile-container {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  margin-bottom: 30px;
  color: #333;
  text-align: center;
}

.profile-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-card,
.password-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h3 {
  margin: 0;
  color: #333;
}

.user-info {
  padding: 10px 0;
}

.info-item {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.info-item label {
  font-weight: bold;
  color: #666;
  min-width: 100px;
}

.info-item span {
  color: #333;
  flex: 1;
}

.info-item .el-input {
  width: 300px;
}

.edit-actions {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.password-card h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}
</style>
