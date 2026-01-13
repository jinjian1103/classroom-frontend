<!-- eslint-disable vue/multi-word-component-names -->
 <template>
  <div class="repairs-container">
    <div class="page-header">
      <h2>我的报修记录</h2>
      <el-button type="primary" @click="showRepairDialog">
        <el-icon><Plus /></el-icon>
        提交报修
      </el-button>
    </div>

    <el-card class="repairs-card">
      <div class="filter-section">
        <el-radio-group v-model="filterStatus" @change="loadRepairs">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="REPORTED">待处理</el-radio-button>
          <el-radio-button label="RESOLVED">已解决</el-radio-button>
        </el-radio-group>
      </div>

      <el-table :data="repairs" style="width: 100%">
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column prop="issueDescription" label="问题描述" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="报修时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="resolvedAt" label="解决时间" width="180">
          <template #default="scope">
            {{ scope.row.resolvedAt ? formatDateTime(scope.row.resolvedAt) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'REPORTED'"
              size="small"
              type="info"
              @click="showRepairDetail(scope.row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="repairs.length === 0" class="empty-state">
        <el-empty description="暂无报修记录" />
      </div>
    </el-card>

    <!-- 报修对话框 -->
    <el-dialog v-model="repairDialogVisible" title="提交教室报修" width="500px">
      <el-form ref="repairFormRef" :model="repairForm" :rules="repairRules">
        <el-form-item label="选择教室" prop="classroomId">
          <el-select
            v-model="repairForm.classroomId"
            placeholder="请选择教室"
            style="width: 100%"
          >
            <el-option
              v-for="classroom in classrooms"
              :key="classroom.id"
              :label="`${classroom.roomNumber} (${classroom.location})`"
              :value="classroom.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="问题描述" prop="issueDescription">
          <el-input
            v-model="repairForm.issueDescription"
            type="textarea"
            :rows="4"
            placeholder="请详细描述教室存在的问题"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="repairDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitRepair" :loading="repairLoading">
            提交报修
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 报修详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="报修详情" width="500px">
      <div v-if="selectedRepair" class="repair-detail">
        <div class="detail-item">
          <label>教室编号：</label>
          <span>{{ selectedRepair.roomNumber }}</span>
        </div>
        <div class="detail-item">
          <label>问题描述：</label>
          <p class="issue-description">{{ selectedRepair.issueDescription }}</p>
        </div>
        <div class="detail-item">
          <label>报修状态：</label>
          <el-tag :type="getStatusTagType(selectedRepair.status)">
            {{ getStatusText(selectedRepair.status) }}
          </el-tag>
        </div>
        <div class="detail-item">
          <label>报修时间：</label>
          <span>{{ formatDateTime(selectedRepair.createdAt) }}</span>
        </div>
        <div v-if="selectedRepair.resolvedAt" class="detail-item">
          <label>解决时间：</label>
          <span>{{ formatDateTime(selectedRepair.resolvedAt) }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getMyRepairs, createRepair } from '@/api/repair'
import { getAllClassrooms } from '@/api/classroom'

const repairs = ref([])
const classrooms = ref([])
const filterStatus = ref('')
const loading = ref(false)

// 报修对话框相关
const repairDialogVisible = ref(false)
const repairLoading = ref(false)
const repairFormRef = ref()
const repairForm = reactive({
  classroomId: '',
  issueDescription: ''
})

const repairRules = {
  classroomId: [
    { required: true, message: '请选择教室', trigger: 'change' }
  ],
  issueDescription: [
    { required: true, message: '请输入问题描述', trigger: 'blur' },
    { min: 10, message: '问题描述至少10个字符', trigger: 'blur' }
  ]
}

// 详情对话框相关
const detailDialogVisible = ref(false)
const selectedRepair = ref(null)

const getStatusTagType = (status) => {
  const typeMap = {
    'REPORTED': 'warning',
    'RESOLVED': 'success'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    'REPORTED': '待处理',
    'RESOLVED': '已解决'
  }
  return textMap[status] || status
}

const loadRepairs = async () => {
  try {
    loading.value = true
    const res = await getMyRepairs()
    if (res.data) {
      let filteredRepairs = res.data

      // 根据筛选条件过滤
      if (filterStatus.value) {
        filteredRepairs = filteredRepairs.filter(
          repair => repair.status === filterStatus.value
        )
      }

      repairs.value = filteredRepairs
    }
  } catch (error) {
    console.error('加载报修记录失败:', error)
    ElMessage.error('加载报修记录失败')
  } finally {
    loading.value = false
  }
}

const loadClassrooms = async () => {
  try {
    const res = await getAllClassrooms()
    if (res.data) {
      classrooms.value = res.data
    }
  } catch (error) {
    console.error('加载教室列表失败:', error)
  }
}

const showRepairDialog = async () => {
  if (classrooms.value.length === 0) {
    await loadClassrooms()
  }
  repairDialogVisible.value = true
  repairForm.classroomId = ''
  repairForm.issueDescription = ''
}

const showRepairDetail = (repair) => {
  selectedRepair.value = repair
  detailDialogVisible.value = true
}

const submitRepair = async () => {
  if (!repairFormRef.value) return

  try {
    await repairFormRef.value.validate()
    repairLoading.value = true

    await createRepair({
      classroomId: repairForm.classroomId,
      issueDescription: repairForm.issueDescription
    })

    ElMessage.success('报修申请提交成功')
    repairDialogVisible.value = false
    repairFormRef.value.resetFields()
    loadRepairs()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('报修提交失败')
  } finally {
    repairLoading.value = false
  }
}

const formatDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  loadRepairs()
  loadClassrooms()
})
</script>

<style scoped>
.repairs-container {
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

.repairs-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.filter-section {
  margin-bottom: 20px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.repair-detail {
  padding: 10px;
}

.detail-item {
  margin-bottom: 16px;
  display: flex;
  align-items: flex-start;
}

.detail-item label {
  font-weight: bold;
  color: #666;
  min-width: 80px;
}

.detail-item span,
.detail-item p {
  margin: 0;
  color: #333;
  flex: 1;
}

.issue-description {
  line-height: 1.6;
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  margin-top: 5px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
