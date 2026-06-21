<script setup>
import { useSettingsStore } from "@stores/settings";
import Room from "@components/Room.vue";

const settings = useSettingsStore();
</script>

<template>
  <div class="overflow-hidden overflow-y-auto scrollbar-hide space-y-4">
    <Room
      v-for="room in settings.rooms"
      :id="room.Id"
      :creator="room.Creator"
      :name="room.Name"
      :members="room.Members"
      :mode="room.Mode"
      :key="room.Id"
    />
  </div>
</template>
