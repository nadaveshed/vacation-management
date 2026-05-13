import { createRouter, createWebHistory } from 'vue-router';
import RequesterView from '@/modules/requester/RequesterView.vue';
import ValidatorView from '@/modules/validator/ValidatorView.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', redirect: '/requester' },
        { path: '/requester', component: RequesterView },
        { path: '/validator', component: ValidatorView },
    ],
});

export default router;
