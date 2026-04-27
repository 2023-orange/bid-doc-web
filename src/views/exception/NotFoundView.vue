<template>
  <el-result title="404" sub-title="对不起，您访问的页面不存在">
    <template #extra>
      <el-button type="primary" @click="$router.push('/')">回到首页</el-button>
    </template>
  </el-result>
</template>
