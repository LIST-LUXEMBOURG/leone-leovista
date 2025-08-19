<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<script setup>
import {onMounted, ref} from "vue";
import Menubar from 'primevue/menubar';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Menu from 'primevue/menu';

const TITLE = import.meta.env.VITE_APP_TITLE
const menuItems = []; // Empty if you don't need dynamic menu items
const menu = ref();
const items = ref([
    {
      label: 'Menu',
      items: [
        {label: 'about the project', icon: 'pi pi-info-circle', command: () => {
          showDialog.value = true;}}
      ]
    }
    ]);
// Menu toogle
const toggle = (event) => {
  menu.value.toggle(event);
};
// Dialog
const showDialog = ref(false);
const handleDialogClose = () => {
  showDialog.value = false; // Reset the dialog state to false when it is closed
};
const openDialog = () => {
  showDialog.value = true;
};

// Works in Chromium-based browsers (Chrome 89+, Edge 89+)
// Falls back to the older navigator.platform string.
function getPlatform() {
  const uaData = navigator.userAgentData;      // new API
  if (uaData?.platform) return uaData.platform;         // "Linux", "macOS", "Windows"
  return navigator.platform;                            // e.g. "Linux x86_64"
}


const os = ref('')

onMounted(() => {
  os.value = getPlatform();
  console.log(`Detected platform: ${os.value}`);
})
</script>

<template>
  <header class="menubar-wrapper">
    <Menubar :model="menuItems" class="full-width-menubar">
      <template #start>
        <img src="../assets/LIST.png" alt="Logo" class="menubar-logo" />
      </template>
      <template #end>
        <div class="menubar-end">
          <h1 class="menubar-title">{{ TITLE }}</h1>
            <Button type="button" class="black-button" icon="pi pi-info-circle" @click="toggle" aria-haspopup="true" aria-controls="overlay_menu" />
            <Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
        </div>
      </template>
    </Menubar>
    <Dialog header="About us" v-model:visible="showDialog" modal @hide="handleDialogClose">
      <p>This tool was developed as part of the LEONE project.</p>
      <p><a href="https://www.project-leone.eu/" target="_blank" style="color: black">LEONE project web site</a></p>
    </Dialog>
  </header>
</template>

<style scoped>
.menubar-wrapper {
  width: 100%;
  background-color: rgba(148,163,184, 0.7); /* Background color for the header */
}

.full-width-menubar {
  max-width: 100%;
  background-color: rgba(148,163,184, 0.7); /* Ensures the background color of the wrapper is used */
  border: none; /* Removes any border if present */
}

.menubar-logo {
  height: 50px; /* Adjust the height of the logo as needed */
  width: auto;
}

.menubar-title {
  color: black; /* Text color for the title */
  margin: 0; /* Removes default margin */
  font-size: 1.5rem; /* Adjust font size as needed */
}
.menubar-end {
  display: flex; /* Flexbox to align items horizontally */
  align-items: center; /* Center items vertically */
  gap: 10px; /* Space between the title and button */
}
.black-button {
  background-color: black !important; 
  color: white !important; 
  border: none; 
  padding: 0.5rem 1rem; 
  border-radius: 4px; 
}
.black-button:hover {
  background-color: #333 !important; /* Darker shade on hover */
}
</style>
