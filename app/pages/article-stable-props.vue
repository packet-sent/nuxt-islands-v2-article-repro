<script setup>
const { path } = useRoute()
const islandProps = { path }
</script>

<template>
  <NuxtIsland name="ArticleBody" :props="islandProps" />
</template>
