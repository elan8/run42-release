<script setup>
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

const { frontmatter, theme } = useData();
const latestPath = computed(() => withBase(frontmatter.value.source
  .replace(/^docs\//, '/')
  .replace(/index\.md$/, '')
  .replace(/\.md$/, '')));
</script>

<template>
  <div v-if="frontmatter.docRelease && frontmatter.docRelease !== theme.elan8Docs.latest" class="version-notice">
    You are reading v{{ frontmatter.docRelease }}.
    <a :href="latestPath">Read the latest stable guide</a>
  </div>
</template>
