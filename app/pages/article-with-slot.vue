<script setup>
const { path } = useRoute()
</script>

<template>
  <NuxtIsland name="ArticleBodyWithSlot" :props="{ path }" />
</template>
