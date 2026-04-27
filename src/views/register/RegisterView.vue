<template>
  <div class="auth-container">
    <div class="bg-decoration">
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
    </div>

    <div class="auth-content register-content">
      <div class="brand-section">
        <div class="brand-info">
          <div class="logo-wrapper">
            <el-icon :size="40" color="#2563eb"><FolderChecked /></el-icon>
          </div>
          <h1 class="system-name">加入 BID-DOC</h1>
          <p class="subtitle">创建您的账户，开始高效、安全的文档管理之旅</p>
          
          <div class="features">
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>快速开通账户</span>
            </div>
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>数据加密存储</span>
            </div>
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>多级组织架构适配</span>
            </div>
          </div>
        </div>
      </div>

      <div class="form-section">
        <el-card class="auth-card" shadow="never">
          <div class="form-header">
            <h2>注册账户</h2>
            <p>请填写以下信息完成注册申请</p>
          </div>

          <el-form
            ref="formRef"
            :model="registerForm"
            :rules="rules"
            label-position="top"
            size="large"
          >
            <div class="form-grid">
              <el-form-item label="用户名" prop="username">
                <el-input v-model="registerForm.username" placeholder="登录账号" />
              </el-form-item>
              <el-form-item label="真实姓名" prop="realName">
                <el-input v-model="registerForm.realName" placeholder="您的真实姓名" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="registerForm.email" placeholder="example@domain.com" />
              </el-form-item>
              <el-form-item label="手机号" prop="mobile">
                <el-input v-model="registerForm.mobile" placeholder="11位手机号码" />
              </el-form-item>
              <el-form-item label="部门 ID" prop="deptId">
                <el-input v-model="registerForm.deptId" placeholder="请输入所属部门 ID" />
              </el-form-item>
              <el-form-item label="职级" prop="jobLevel">
                <el-select v-model="registerForm.jobLevel" placeholder="选择职级" style="width: 100%">
                  <el-option v-for="i in 10" :key="i" :label="`L${i}`" :value="i" />
                </el-select>
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input v-model="registerForm.password" type="password" placeholder="设置登录密码" show-password />
              </el-form-item>
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input v-model="registerForm.confirmPassword" type="password" placeholder="再次输入密码" show-password />
              </el-form-item>
            </div>
            
            <div class="form-actions">
              <el-button
                type="primary"
                class="submit-btn"
                :loading="loading"
                @click="handleRegister"
              >
                注 册
              </el-button>
            </div>

            <div class="form-footer">
              <span>已有账号？</span>
              <router-link to="/login">返回登录</router-link>
            </div>
          </el-form>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { FolderChecked, CircleCheck } from '@element-plus/icons-vue'
import { registerApi } from '@/api/auth'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  realName: '',
  email: '',
  mobile: '',
  deptId: '',
  jobLevel: 1
})

const validateConfirmPassword = (_rule: any, value: string, callback: any) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  deptId: [{ required: true, message: '请输入部门 ID', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
})

const handleRegister = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const { confirmPassword, ...submitData } = registerForm
        await registerApi(submitData)
        ElMessage.success('注册成功，账号待管理员启用后才能登录')
        router.push('/login')
      } catch (error: any) {
        console.error(error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
/* 样式保持不变 */
.auth-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8fafc;
  overflow: hidden;
}

.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.blob {
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
}

.blob-1 { background-color: #dbeafe; top: -100px; right: -100px; }
.blob-2 { background-color: #eff6ff; bottom: -100px; left: -100px; }

.auth-content {
  position: relative;
  z-index: 1;
  display: flex;
  width: 1100px;
  max-width: 95vw;
  min-height: 700px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.8);
  overflow: hidden;
}

.brand-section {
  flex: 40%;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 60px;
  color: #fff;
  display: flex;
  align-items: center;
}

.logo-wrapper {
  width: 72px; height: 72px;
  background: #fff; border-radius: 18px;
  display: flex; justify-content: center; align-items: center;
  margin-bottom: 32px;
}

.system-name { font-size: 32px; font-weight: 700; margin-bottom: 12px; }
.subtitle { color: #94a3b8; margin-bottom: 48px; }

.features { display: flex; flex-direction: column; gap: 20px; }
.feature-item { display: flex; align-items: center; gap: 12px; color: #e2e8f0; }
.feature-item .el-icon { color: #3b82f6; }

.form-section {
  flex: 60%;
  padding: 40px 60px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.auth-card { width: 100%; border: none; background: transparent; }
.form-header { margin-bottom: 30px; }
.form-header h2 { font-size: 28px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
.form-header p { color: #64748b; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0 20px;
}

.submit-btn {
  width: 100%; height: 48px;
  font-size: 16px; font-weight: 600;
  border-radius: 12px;
  background: #2563eb; border: none;
  margin-top: 20px;
}

.form-footer { margin-top: 20px; text-align: center; font-size: 14px; color: #64748b; }
.form-footer a { color: #2563eb; font-weight: 600; text-decoration: none; margin-left: 4px; }

@media (max-width: 1024px) {
  .brand-section { display: none; }
  .auth-content { width: 600px; }
  .form-grid { grid-template-columns: 1fr; }
  .form-section { flex: 100%; padding: 40px; }
}
</style>
