<script setup>
import { ref, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import vTooltip from "@directives/tooltip";
import RouterButton from "@components/RouterButton.vue";
import Input from "@components/Input.vue";
import Scribble from "@icons/Scribble.vue";
import Back from "@icons/Back.vue";
import UsersGroup from "@icons/UsersGroup.vue";
import Plus from "@icons/Plus.vue";
import Close from "@icons/Close.vue";
import House from "@icons/House.vue";
import Lock from "@icons/Lock.vue";
import Shield from "@icons/Shield.vue";
import Spinner from "@icons/Spinner.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const confirming = ref(false);
const creating = ref(false);
const showCreate = ref(false);
const roomName = ref("");
const password = ref("");
const mode = ref("public");
const nameInputRef = ref(null);

const openCreate = () => {
  showCreate.value = true;
  roomName.value = "";
  password.value = "";
  mode.value = "public";
};

const createRoom = () => {
  if (
    confirming.value ||
    creating.value ||
    !roomName.value ||
    !mode.value ||
    (mode.value === "private" && !password.value)
  )
    return;
  creating.value = true;
  fetchNui("CreateRoom", {
    Name: roomName.value,
    Password: mode.value === "private" ? password.value : undefined,
  })
    .then(async (id) => {
      if (id) {
        await settings.getRooms();
        router.push({ name: "Group", params: { id } });
      }
    })
    .finally(() => {
      creating.value = false;
      showCreate.value = false;
    });
};

const setMode = (m) => {
  mode.value = m;
};

const confirmKickAction = () => {
  if (confirming.value || !settings.kicking || settings.kicking.loading) return;
  settings.kicking.fn();
};

watch(
  () => [settings.display, route.name],
  () => {
    showCreate.value = false;
    confirming.value = false;
    creating.value = false;
    settings.kicking = null;
  },
);

watch(mode, (m) => {
  if (m !== "private") password.value = "";
});

useNuiEvent("Open", (payload) => {
  router.push({ name: "Home" });
  const { Passport, Group, Rooms } = payload;
  settings.passport = Passport;
  settings.group = Group || null;
  settings.rooms = Rooms;
  settings.display = true;
});

useNuiEvent("Close", () => {
  settings.display = false;
  settings.passport = 0;
  settings.group = null;
  settings.rooms = [];
});

useKeyboard("Escape", () => {
  if (settings.display) {
    fetchNui("Close");
    settings.display = false;
    settings.passport = 0;
    settings.group = null;
    settings.rooms = [];
  }
});

watch(
  () => settings.display,
  () => {
    settings.loading = false;
  },
);

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="settings.display"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>
    <Transition name="fade-left">
      <div
        v-if="settings.display"
        :class="[
          'absolute z-10 top-1/2 -translate-y-1/2 left-16 w-96 py-16 flex flex-col gap-6 h-full overflow-hidden',
          { 'pointer-events-none': settings.loading },
        ]"
      >
        <div class="flex items-center justify-between gap-4">
          <h1 class="font-extrabold text-4xl">GRUPOS</h1>
          <Transition name="fade-fast" mode="out-in">
            <RouterButton
              v-if="route.name !== 'Home'"
              variant="outline"
              to="Home"
              :icon="Back"
              label="VOLTAR"
              key="back"
            />
            <RouterButton
              v-else-if="settings.group"
              to="Group"
              :params="{ id: settings.group }"
              :icon="UsersGroup"
              label="MEU GRUPO"
              key="group"
            />
            <RouterButton
              v-else-if="!showCreate"
              :icon="Plus"
              label="CRIAR SALA"
              @click="openCreate"
              key="create"
            />
          </Transition>
        </div>
        <div
          :class="[
            'flex-1 relative overflow-hidden transition-opacity duration-500',
            { 'pointer-events-none opacity-50': showCreate },
          ]"
        >
          <router-view v-slot="{ Component }">
            <Transition name="fade">
              <component
                :is="Component"
                class="absolute top-0 left-0 size-full"
              />
            </Transition>
          </router-view>
        </div>
      </div>
    </Transition>
    <Transition name="fade-down">
      <div
        v-if="route.name === 'Home' && showCreate"
        :class="[
          'absolute z-40 bottom-16 left-16 w-96 transition-all bg-from/90 rounded-lg p-10 space-y-2',
          { 'pointer-events-none': settings.loading },
        ]"
      >
        <div class="flex items-center justify-between mb-4">
          <h1 class="font-semibold text-xl">Criar Sala</h1>
          <button
            v-tooltip="'Fechar'"
            class="text-white/50 transition-colors hover:text-white"
            @click="showCreate = false"
          >
            <Close class="size-6 min-w-6" />
          </button>
        </div>
        <Input
          ref="nameInputRef"
          :icon="House"
          label="Nome da Sala"
          placeholder="Digite o nome da Sala"
          v-model="roomName"
        />
        <Input
          v-if="mode === 'private'"
          :icon="Lock"
          type="password"
          label="Senha"
          placeholder="Digite a senha"
          v-model="password"
          :password="true"
        />
        <div
          class="relative flex items-stretch gap-2 bg-from/60 ring-1 ring-white/10 rounded-lg"
        >
          <label
            class="absolute top-4 left-4 flex items-center justify-center gap-1 pointer-events-none -mb-10"
          >
            <Shield
              :class="[
                'size-3 min-w-3',
                theme.grayscale ? 'text-white/50' : 'text-main',
              ]"
            />
            <span class="text-xs text-white/50 whitespace-nowrap"
              >Privacidade</span
            >
          </label>
          <div class="flex-1 pt-10 px-4 pb-4">
            <div class="relative size-full flex items-center h-8">
              <div
                :class="[
                  'absolute top-0 left-0 w-1/2 h-full rounded-md transition-all',
                  [
                    theme.grayscale ? 'bg-white' : 'bg-main',
                    mode === 'public' ? '' : 'translate-x-full',
                  ],
                ]"
              ></div>
              <p
                :class="[
                  'h-full cursor-pointer relative flex-1 text-center flex items-center justify-center rounded-md transition-colors',
                  mode === 'public'
                    ? theme.grayscale
                      ? 'text-from'
                      : 'text-mainText'
                    : '',
                ]"
                @click="setMode('public')"
              >
                Pública
              </p>
              <p
                :class="[
                  'h-full cursor-pointer relative flex-1 text-center flex items-center justify-center rounded-md transition-colors',
                  mode === 'private'
                    ? theme.grayscale
                      ? 'text-from'
                      : 'text-mainText'
                    : '',
                ]"
                @click="setMode('private')"
              >
                Privada
              </p>
            </div>
          </div>
        </div>
        <button
          :class="[
            'w-full h-10 min-h-10 max-h-10 rounded-md transition-colors flex items-center justify-center',
            theme.grayscale
              ? 'bg-white text-black hover:bg-neutral-300'
              : 'bg-main text-mainText hover:bg-mainHover',
          ]"
          :disabled="creating"
          @click="createRoom"
        >
          <Spinner v-if="creating" class="size-5" />
          <template v-else>Confirmar</template>
        </button>
      </div>
    </Transition>
    <Transition name="fade-down">
      <div
        v-if="route.name === 'Group' && settings.kicking"
        :class="[
          'absolute z-40 bottom-16 left-16 w-96 transition-all bg-from/90 rounded-lg p-10 space-y-2',
          { 'pointer-events-none': settings.loading },
        ]"
      >
        <p class="text-center text-white/50 mb-6">
          Tem certeza que deseja expulsar
          <span
            :class="['font-bold', theme.grayscale ? 'text-white' : 'text-main']"
            >#{{ settings.kicking.passport }} -
            {{ settings.kicking.name }}</span
          >?
        </p>
        <button
          :class="[
            'w-full h-10 min-h-10 max-h-10 rounded-md transition-colors flex items-center justify-center',
            theme.grayscale
              ? 'bg-white text-black hover:bg-neutral-300'
              : 'bg-main text-mainText hover:bg-mainHover',
          ]"
          :disabled="settings.kicking.loading"
          @click="confirmKickAction"
        >
          <Spinner v-if="settings.kicking.loading" class="size-5" />
          <template v-else>Confirmar</template>
        </button>
        <button
          class="w-full h-10 rounded-md transition text-center cursor-pointer text-white/50 ring-1 ring-white/20 hover:bg-white/10 hover:ring-white/50 hover:text-white"
          :disabled="settings.kicking.loading"
          @click="settings.kicking = null"
        >
          Cancelar
        </button>
      </div>
    </Transition>
  </div>
</template>
