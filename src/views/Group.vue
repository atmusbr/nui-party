<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import vTooltip from "@directives/tooltip";
import User from "@icons/User.vue";
import Trash from "@icons/Trash.vue";
import Loading from "@components/Loading.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);
const kickingLoading = ref(false);

const roomId =
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) || "";

const room = computed(() => settings.rooms.find((r) => r.Id === roomId));
const members = ref([]);

const fetchMembers = () => {
  loading.value = true;
  fetchNui("GetMembers", { Room: roomId })
    .then((res) => {
      if (!res) return router.push({ name: "Home" });
      const found = settings.rooms.find((r) => r.Id == roomId);
      if (found) {
        members.value = res;
        found.Members = res.length;
      }
    })
    .finally(() => (loading.value = false));
};

if (!room.value) {
  router.push({ name: "Home" });
  throw new Error("Sala não encontrada");
}

const leaveGroup = () => {
  if (loading.value || !room.value) return;
  fetchNui("KickMember", { Room: roomId, Passport: settings.passport })
    .then(async (ok) => {
      if (ok) {
        await settings.getRooms();
        router.push({ name: "Home" });
      }
    })
    .finally(() => (loading.value = false));
};

const confirmKick = (passport) => {
  if (loading.value || kickingLoading.value || !room.value) return;
  settings.kicking = {
    room: roomId,
    passport,
    name:
      members.value.find((m) => m.Passport === passport)?.Name ||
      "Desconhecido",
    loading: false,
    fn: () => {
      if (
        !loading.value &&
        settings.kicking &&
        !settings.kicking.loading &&
        room.value
      ) {
        settings.kicking.loading = true;
        fetchNui("KickMember", { Room: roomId, Passport: passport })
          .then((ok) => {
            if (ok) fetchMembers();
          })
          .finally(() => (settings.kicking = null));
      }
    },
  };
};

onMounted(() => {
  fetchMembers();
});
</script>

<template>
  <div
    v-if="room"
    :class="[
      'flex flex-col items-stretch gap-4 transition-opacity duration-500',
      { 'pointer-events-none opacity-50': settings.kicking },
    ]"
  >
    <div class="bg-from/50 p-7 rounded-md">
      <p :class="['text-xs', theme.grayscale ? 'text-white/30' : 'text-main']">
        {{ room.Creator.Name }}
      </p>
      <div class="mt-1 flex items-center justify-between gap-4">
        <div class="flex-1 flex items-center gap-2">
          <p class="font-semibold text-xl">{{ room.Name }}</p>
        </div>
        <div class="flex items-center gap-2">
          <User class="w-4 h-4 min-w-4 min-h-4" />
          <p>{{ room.Members }}</p>
        </div>
      </div>
      <button
        :class="[
          'mt-4 rounded py-1.5 px-4 text-sm transition-colors w-full',
          theme.grayscale
            ? 'bg-white text-black hover:bg-neutral-300'
            : 'bg-main text-mainText hover:bg-mainHover',
        ]"
        @click="leaveGroup"
      >
        SAIR DO GRUPO
      </button>
    </div>
    <div
      class="flex-1 overflow-hidden bg-from/50 py-7 px-5 rounded-md flex flex-col"
    >
      <p class="font-semibold text-xl px-2">MEMBROS</p>
      <Loading v-if="loading" text="Carregando membros..." />
      <div
        v-else
        class="mt-4 flex-1 overflow-hidden overflow-y-auto scrollbar-hide divide-y divide-white/15 divide-dashed"
      >
        <div
          v-for="(member, index) in members.sort(
            (a, b) => a.Passport - b.Passport,
          )"
          :key="index"
          :class="[
            'flex items-center justify-between gap-4 py-2 px-2',
            member.Passport === settings.passport
              ? 'font-semibold ' +
                (theme.grayscale ? 'bg-white/10' : 'bg-main/10 text-main')
              : 'last:pb-0 first:pt-0',
          ]"
        >
          <div class="flex-1 overflow-hidden flex items-center gap-1">
            <span
              :class="[
                'text-xs',
                member.Passport === settings.passport
                  ? theme.grayscale
                    ? ''
                    : 'text-main'
                  : 'text-white/50',
              ]"
              >#{{ member.Passport }}</span
            >
            <span
              :class="[
                'text-xs',
                member.Passport === settings.passport
                  ? theme.grayscale
                    ? ''
                    : 'text-main'
                  : 'text-white/50',
              ]"
              >-</span
            >
            <span class="flex-1 truncate">{{ member.Name }}</span>
          </div>
          <button
            v-if="
              room &&
              settings.passport === room.Creator.Passport &&
              member.Passport !== settings.passport
            "
            v-tooltip="'Expulsar Membro'"
            :class="[
              'transition-colors',
              theme.grayscale
                ? 'text-white/50 hover:text-white/75'
                : 'text-main hover:text-mainHover',
            ]"
            @click="confirmKick(member.Passport)"
          >
            <Trash class="size-4 min-w-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
