<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<script setup>
import Dashboard from "@/pages/Dashboard.vue";
import HeaderComponent from "@/components/HeaderComponent.vue";
import Splitter from 'primevue/splitter';
import SplitterPanel from 'primevue/splitterpanel';
import { createClock } from '@/components/sharedClock';
import { ref } from 'vue';

const clockBaseline = createClock();
const clockVariation = createClock();
const isSynchronized = ref(false);

// Toggle synchronization state from Dashboard (emit event 'toggleSync')
const toggleSync = () => {
  console.log("synchronizing clocks");
  // check that clocks are in the same timeframe
  isSynchronized.value = !isSynchronized.value;

  if (isSynchronized.value) {
    // Sync the clocks: Make both clocks point to the same time and track them together
    clockVariation.startTime = clockBaseline.startTime.clone();  // Clone to avoid reference issues
    clockVariation.currentTime = clockBaseline.currentTime.clone();
    clockVariation.multiplier = clockBaseline.multiplier;
    clockVariation.shouldAnimate = clockBaseline.shouldAnimate;

    // Make the clockVariation follow clockBaseline during the animation frames
    clockBaseline.onTick.addEventListener(syncClocks);
  } else {
    // Desync: Remove event listener to stop syncing them
    clockBaseline.onTick.removeEventListener(syncClocks);
  }
};

// Function to sync clockVariation with clockBaseline on each tick
const syncClocks = () => {
  clockVariation.currentTime = clockBaseline.currentTime.clone();
};

</script>

<template>

  <div class="flex flex-column h-full max-h-screen" style="overflow: hidden;">
    <div class="flex flex-0">
      <HeaderComponent />
    </div>
    <div class="flex flex-1">
      <Splitter class="w-full" style="background-color: black;">
      <SplitterPanel class="flex items-center justify-center" :size="50" :minSize="0">
        <Dashboard idCesiumContainer="cesiumContainer1"
                   idMapContainer="mapContainerBaseline"
                   :clock="clockBaseline" :isSynchronized="isSynchronized"
                   @toggleSync="toggleSync"/>
      </SplitterPanel>
      <SplitterPanel class="flex items-center justify-center" :size="50" :minSize="0">
        <Dashboard idCesiumContainer="cesiumContainer2"
                   idMapContainer="mapContainerVariation"
                   :clock="isSynchronized ? clockBaseline : clockVariation" :isSynchronized="isSynchronized"
                   @toggleSync="toggleSync"/>
      </SplitterPanel>
    </Splitter>
    </div>
  </div>
</template>

<style scoped>

</style>
