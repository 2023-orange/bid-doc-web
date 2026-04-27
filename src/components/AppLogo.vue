<template>
  <div class="app-logo">
    <img src="@/assets/logo.png" alt="Logo" v-if="showLogo" />
    <span class="title">BID-DOC</span>
  </div>
</template>

<script setup lang="ts">
defineProps({
  showLogo: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.app-logo {
  display: flex;
  align-items: center;
  padding: 10px;
  color: #fff;
}
.title {
  font-size: 20px;
  font-weight: bold;
}
</style>
