import { createRouter, createWebHashHistory } from "vue-router";

import Home from "@views/Home.vue";
import Group from "@views/Group.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/Group/:id", name: "Group", component: Group },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
