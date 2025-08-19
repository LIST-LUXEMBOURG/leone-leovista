<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<script setup>
import Textarea from "primevue/textarea";
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import * as Cesium from "cesium";
import { simulationStore } from '@/stores/simulationStore';

const store = simulationStore();
const props = defineProps({
  idContainer: {
    type: String,
    required: true
  },
  clock: {
    type: Object,
    required: true
  },
  logWindowDuration: {
    type: Number,
    default: 10000 // Duration in milliseconds (10 seconds)
  }
});

const logs = ref([]); // Store all logs
const visibleLogs = ref([]); // Store only logs within the time window
const logOutput = ref(""); // Text area to show logs
const textareaRef = ref(null); // Ref for the textarea element

// Function to fetch logs from the provided JSON file
function fetchLogs() {
  // Convert JSON data into Cesium.JulianDate instances
  if (props.idContainer === "cesiumContainer1") {
    logs.value = JSON.parse(store.getSimulationContent("cesiumContainer1", "logs.json")).map(log => ({
      time: Cesium.JulianDate.fromIso8601(log.time), // Convert back to Cesium.JulianDate
      message: log.message
    }));
  }
  if (props.idContainer === "cesiumContainer2") {
    logs.value = JSON.parse(store.getSimulationContent("cesiumContainer2", "logs.json")).map(log => ({
      time: Cesium.JulianDate.fromIso8601(log.time), // Convert back to Cesium.JulianDate
      message: log.message
    }));
  }
}

// Function to update the visible logs based on the current time and the log window duration
function updateVisibleLogs(currentTime) {
  const currentTimeMs = Cesium.JulianDate.toDate(currentTime).getTime();
  const logWindowStart = currentTimeMs - props.logWindowDuration;

  // Filter logs that fall within the current time window
  visibleLogs.value = logs.value.filter(log => {
    const logTimeMs = Cesium.JulianDate.toDate(log.time).getTime();
    return logTimeMs >= logWindowStart && logTimeMs <= currentTimeMs;
  });

  // Update the logOutput to show the latest logs in the time window
  logOutput.value = visibleLogs.value.map(log => log.message).join("\n");
}

// Watch for changes in the clock's current time
watch(
  () => props.clock.currentTime, 
  (newTime) => {
    if (newTime) {
      updateVisibleLogs(newTime); // Update visible logs whenever the time changes
    }
  }
);

// Function to handle the clock listener for real-time updates
function startClockListener() {
  props.clock.onTick.addEventListener(() => {
    updateVisibleLogs(props.clock.currentTime); // Update logs on each clock tick
  });
}

function stopClockListener() {
  props.clock.onTick.removeEventListener(() => {
    updateVisibleLogs(props.clock.currentTime); // Clean up listener on unmount
  });
}

onMounted(() => {
  fetchLogs();
  startClockListener();
});

onBeforeUnmount(() => {
  stopClockListener();
});
</script>

<template>
  <div class="h-full w-full flex flex-column">
      <Textarea v-model="logOutput" ref="textareaRef" disabled class="t-area h-full w-full m-0" style="resize: none; padding: 10px;" />
  </div>
</template>

<style scoped>
.t-area {
  font-family: monospace;
  font-size: 12px;
  overflow-y: auto;
}
</style>
