<script setup>
const { path } = useRoute()
</script>

<template>
  <NuxtIsland name="ArticleBody" :props="{ path }" />
</template>
