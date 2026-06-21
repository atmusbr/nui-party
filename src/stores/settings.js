import { defineStore } from "pinia";
import { ref } from "vue";
import fetchNui from "@utils/fetchNui";

/**
 * Store de estado da interface de grupos/salas.
 *  - `display`  → controla a montagem da UI (toggle via eventos NUI Open/Close).
 *  - `passport` → passaporte do player atual.
 *  - `group`    → id do grupo do player (se já estiver em um).
 *  - `rooms`    → lista de salas disponíveis.
 *  - `kicking`  → estado da confirmação de expulsão em andamento.
 */
export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const loading = ref(false);
  const passport = ref(0);
  const group = ref(null);
  const rooms = ref([]);

  return {
    display,
    loading,
    passport,
    group,
    rooms,
    kicking: ref(null),
    getRooms: async () => {
      if (loading.value) return;
      loading.value = true;
      await fetchNui("GetRooms")
        .then((res) => {
          if (!res) return;
          const { Group, Rooms } = res;
          group.value = Group || null;
          rooms.value = Rooms;
        })
        .finally(() => (loading.value = false));
    },
  };
});
