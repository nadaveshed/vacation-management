import { ref } from 'vue';

const isOpen = ref(window.innerWidth >= 768);

export const useSidebar = () => {
    const toggle = () => { isOpen.value = !isOpen.value; };
    const close  = () => { isOpen.value = false; };
    return { isOpen, toggle, close };
};
