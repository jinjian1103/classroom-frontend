<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="admin-classrooms-container">
    <div class="page-header">
      <h2>教室管理</h2>
      <div class="header-actions">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索教室..."
          style="width: 200px; margin-right: 10px;"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="showAddClassroomDialog">
          <el-icon><Plus /></el-icon>
          添加教室
        </el-button>
      </div>
    </div>

    <el-card class="classrooms-card">
      <!-- 表格直接显示所有数据 -->
      <el-table :data="classrooms" style="width: 100%" max-height="600">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column prop="capacity" label="容量" width="80" />
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              @click="showEditClassroomDialog(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              size="small"
              type="danger"
              @click="handleDeleteClassroom(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑教室对话框 -->
    <el-dialog v-model="classroomDialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="classroomFormRef" :model="classroomForm" :rules="classroomRules">
        <el-form-item label="教室编号" prop="roomNumber">
          <el-input v-model="classroomForm.roomNumber" placeholder="请输入教室编号" />
        </el-form-item>

        <el-form-item label="容量" prop="capacity">
          <el-input-number
            v-model="classroomForm.capacity"
            :min="1"
            :max="500"
            style="width: 100%"
            placeholder="请输入教室容量"
          />
        </el-form-item>

        <el-form-item label="位置" prop="location">
          <el-input v-model="classroomForm.location" placeholder="请输入教室位置" />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select v-model="classroomForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="可用" value="AVAILABLE" />
            <el-option label="维修中" value="MAINTENANCE" />
            <el-option label="已借用" value="BOOKED" />
          </el-select>
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="classroomForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入教室描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="classroomDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitClassroomForm" :loading="classroomLoading">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  searchClassrooms,
  createClassroom,
  updateClassroom,
  deleteClassroom
} from '@/api/classroom'

// 移除了 currentPage, pageSize, total
const searchKeyword = ref('')
const classrooms = ref([])

// 教室对话框相关
const classroomDialogVisible = ref(false)
const classroomLoading = ref(false)
const classroomFormRef = ref()
const isEditMode = ref(false)
const editingClassroomId = ref(null)

const classroomForm = reactive({
  roomNumber: '',
  capacity: 50,
  location: '',
  status: 'AVAILABLE',
  description: ''
})

const classroomRules = {
  roomNumber: [{ required: true, message: '请输入教室编号', trigger: 'blur' }],
  capacity: [
    { required: true, message: '请输入教室容量', trigger: 'blur' },
    { type: 'number', min: 1, message: '容量必须大于0', trigger: 'blur' }
  ],
  location: [{ required: true, message: '请输入教室位置', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const dialogTitle = computed(() => {
  return isEditMode.value ? '编辑教室' : '添加教室'
})

const getStatusTagType = (status) => {
  const typeMap = {
    'AVAILABLE': 'success',
    'MAINTENANCE': 'warning',
    'BOOKED': 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    'AVAILABLE': '可用',
    'MAINTENANCE': '维修中',
    'BOOKED': '已借用'
  }
  return textMap[status] || status
}

// 简化：不再处理分页
const loadClassrooms = async () => {
  try {
    const res = await searchClassrooms(searchKeyword.value)
    classrooms.value = res.data || [] // 直接赋值全部数据
  } catch (error) {
    console.error('加载教室失败:', error)
    ElMessage.error('加载教室失败')
  }
}

const handleSearch = () => {
  loadClassrooms() // 搜索时重新加载全部匹配数据
}

const showAddClassroomDialog = () => {
  isEditMode.value = false
  editingClassroomId.value = null
  resetClassroomForm()
  classroomDialogVisible.value = true
}

const showEditClassroomDialog = (classroom) => {
  isEditMode.value = true
  editingClassroomId.value = classroom.id
  Object.assign(classroomForm, {
    roomNumber: classroom.roomNumber,
    capacity: classroom.capacity,
    location: classroom.location,
    status: classroom.status,
    description: classroom.description
  })
  classroomDialogVisible.value = true
}

const resetClassroomForm = () => {
  Object.assign(classroomForm, {
    roomNumber: '',
    capacity: 50,
    location: '',
    status: 'AVAILABLE',
    description: ''
  })
  if (classroomFormRef.value) {
    classroomFormRef.value.resetFields()
  }
}

const submitClassroomForm = async () => {
  if (!classroomFormRef.value) return

  try {
    await classroomFormRef.value.validate()
    classroomLoading.value = true

    if (isEditMode.value) {
      await updateClassroom(editingClassroomId.value, classroomForm)
      ElMessage.success('教室信息更新成功')
    } else {
      await createClassroom(classroomForm)
      ElMessage.success('教室创建成功')
    }

    classroomDialogVisible.value = false
    loadClassrooms()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error(isEditMode.value ? '更新失败' : '创建失败')
  } finally {
    classroomLoading.value = false
  }
}

const handleDeleteClassroom = async (classroom) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除教室 "${classroom.roomNumber}" 吗？此操作不可恢复。`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteClassroom(classroom.id)
    ElMessage.success('教室删除成功')
    loadClassrooms()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadClassrooms()
})
</script>

<style scoped>
.admin-classrooms-container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.header-actions {
  display: flex;
  align-items: center;
}

.classrooms-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 可选：给表格加个最大高度并支持滚动 */
:deep(.el-table__body-wrapper) {
  max-height: 500px;
  overflow-y: auto;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
