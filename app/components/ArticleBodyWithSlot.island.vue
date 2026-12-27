<script setup>
defineProps({ path: String })
</script>

<template>
  <article>Body of {{ path }}<slot name="unused" /></article>
</template>
