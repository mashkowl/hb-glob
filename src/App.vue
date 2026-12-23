<script setup>
import { ref } from 'vue';
import Mail from '@/components/Mail.vue';
import PostCard from '@/components/PostCard.vue';

const scene = ref('mail');
</script>

<template>
  <main>
    <Transition name="scene">
      <Mail v-if="scene === 'mail'" @open-postcard="scene = 'postcard'" />
      <PostCard v-else @close="scene = 'mail'" />
    </Transition>
  </main>
</template>

<style scoped>
main {
  position: fixed;
  inset: 0;
  overflow: hidden;
}
</style>
