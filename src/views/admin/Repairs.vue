<!-- eslint-disable vue/multi-word-component-names -->
 <template>
  <div class="admin-repairs-container">
    <div class="page-header">
      <h2>报修处理</h2>
      <div class="filter-buttons">
        <el-radio-group v-model="filterStatus" @change="loadRepairs">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="REPORTED">待处理</el-radio-button>
          <el-radio-button label="RESOLVED">已解决</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <el-card class="repairs-card">
      <el-table :data="repairs" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="报修人" width="100" />
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column prop="issueDescription" label="问题描述" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getRepairStatusTagType(scope.row.status)">
              {{ getRepairStatusText(scope.row.status) }}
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
        <el-table-column label="操作" width="120" v-if="filterStatus !== 'RESOLVED'">
          <template #default="scope">
            <el-button
              size="small"
              type="success"
              @click="handleMarkResolved(scope.row)"
              :disabled="scope.row.status === 'RESOLVED'"
            >
              标记解决
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadRepairs"
          @current-change="loadRepairs"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAllRepairs, updateRepairStatus } from '@/api/repair'

const filterStatus = ref('')
const repairs = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const getRepairStatusTagType = (status) => {
  const typeMap = {
    'REPORTED': 'warning',
    'RESOLVED': 'success'
  }
  return typeMap[status] || 'info'
}

const getRepairStatusText = (status) => {
  const textMap = {
    'REPORTED': '待处理',
    'RESOLVED': '已解决'
  }
  return textMap[status] || status
}

const loadRepairs = async () => {
  try {
    const res = await getAllRepairs()
    if (res.data) {
      let filteredRepairs = res.data

      // 根据筛选条件过滤
      if (filterStatus.value) {
        filteredRepairs = filteredRepairs.filter(
          repair => repair.status === filterStatus.value
        )
      }

      repairs.value = filteredRepairs
      total.value = filteredRepairs.length
    }
  } catch (error) {
    console.error('加载报修记录失败:', error)
    ElMessage.error('加载报修记录失败')
  }
}

const handleMarkResolved = async (repair) => {
  try {
    await ElMessageBox.confirm(
      `确定要将 "${repair.userName}" 对教室 "${repair.roomNumber}" 的报修标记为已解决吗？`,
      '确认解决',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    await updateRepairStatus(repair.id, 'RESOLVED')
    ElMessage.success('报修状态已更新为已解决')
    loadRepairs()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

const formatDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  loadRepairs()
})
</script>

<style scoped>
.admin-repairs-container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.repairs-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>
