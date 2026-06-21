<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import User from "@icons/User.vue";
import UsersGroup from "@icons/UsersGroup.vue";
import Lock from "@icons/Lock.vue";

const props = defineProps({
  id: {},
  name: {},
  members: {},
  mode: {},
  creator: {},
});

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const password = ref("");

const enterPrivate = () => {
  if (loading.value || !password.value || props.mode !== "private") return;
  loading.value = true;
  fetchNui("EnterRoom", { Room: props.id, Password: password.value })
    .then((ok) => {
      if (ok) router.push({ name: "Group", params: { id: props.id } });
    })
    .finally(() => (loading.value = false));
};

const enterPublic = () => {
  if (loading.value) return;
  loading.value = true;
  fetchNui("EnterRoom", { Room: props.id })
    .then((ok) => {
      if (ok) router.push({ name: "Group", params: { id: props.id } });
    })
    .finally(() => (loading.value = false));
};
</script>

<template>
  <div class="rounded-md bg-from/50 p-7">
    <p :class="['text-xs', theme.grayscale ? 'text-white/50' : 'text-main']">
      {{ creator.Name }}
    </p>
    <p class="mt-1 font-semibold text-xl">{{ name }}</p>
    <div class="mt-6 flex items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <User class="w-4 h-4" />
        <p>{{ members }}</p>
      </div>
      <div class="flex items-center gap-2">
        <router-link
          v-if="settings.passport === creator.Passport"
          :to="{ name: 'Group', params: { id } }"
          :class="[
            'rounded-md h-8 w-32 flex items-center justify-center gap-2 text-sm transition-colors',
            theme.grayscale
              ? 'bg-white text-from hover:bg-neutral-300'
              : 'bg-main text-mainText hover:bg-mainHover',
          ]"
        >
          <UsersGroup class="size-4 min-w-4" />
          <p>MEU GRUPO</p>
        </router-link>
        <template v-else-if="mode === 'private'">
          <Lock class="size-4 min-w-4 text-white/30" />
          <input
            type="password"
            class="rounded-md h-8 w-32 px-2 text-sm transition ring-1 ring-white/30 bg-transparent text-center placeholder:text-white/30 focus:ring-white/75"
            v-model="password"
            placeholder="ENTRAR"
            @keypress.enter="enterPrivate"
          />
        </template>
        <button
          v-else
          :class="[
            'rounded-md h-8 w-32 flex items-center justify-center text-sm transition-colors',
            theme.grayscale
              ? 'bg-white text-from hover:bg-neutral-300'
              : 'bg-main text-mainText hover:bg-mainHover',
          ]"
          @click="enterPublic"
        >
          ENTRAR
        </button>
      </div>
    </div>
  </div>
</template>
