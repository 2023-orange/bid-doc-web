<template>
  <el-result title="403" sub-title="对不起，您没有权限访问该页面">
    <template #extra>
      <el-button type="primary" @click="$router.push('/')">回到首页</el-button>
    </template>
  </el-result>
</template>
