<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<script setup>
import Button from 'primevue/button';
import ButtonGroup from "primevue/buttongroup";
import Dialog from 'primevue/dialog';
import Splitter from 'primevue/splitter';
import SplitterPanel from 'primevue/splitterpanel';
import {ref, onMounted, computed, onBeforeUnmount, defineAsyncComponent} from 'vue';
import {simulationStore} from "@/stores/simulationStore";
const ParametersComponent = defineAsyncComponent(() => import("@/components/ParametersComponent.vue"));
const LogsComponent = defineAsyncComponent(() => import("@/components/LogsComponent.vue"));
const EarthSatellitesComponent = defineAsyncComponent(() => import("@/components/EarthSatellitesComponent.vue"));

const props = defineProps({
  idCesiumContainer: {
    type: String,
    required: true
  },
  idMapContainer: {
    type: String,
    required: true
  },
  clock: {
    type: Object,
    required: true
  },
  isSynchronized: {
    type: Boolean,
    required: true
  }
})
const emit = defineEmits(['toggleSync']);   // declare emit named 'toggleSync'
const showEntities = ref(true);
const pickedEntity = ref(null);
const showDialog = ref(false);
const showParametersDialog = ref(false);
const isFullScreen = ref(false);

const dirHandle = ref(null)
const dirMap    = ref({})     // { subDirName: [ 'file1', 'file2', ... ] }
const error = ref('')

function toggleShowEntities() {
  showEntities.value = !showEntities.value;
}
const dialogPosition = computed(() => {
  return props.idCesiumContainer === "cesiumContainer1" ? "bottomleft" : "bottomright";
});

const dialogParamPosition = computed(() => {
  return props.idCesiumContainer === "cesiumContainer1" ? "left" : "right";
});

function toggleFullScreen() {
  const fullScreenContainer = document.getElementById(`${props.idCesiumContainer}_wrapper`);
//  console.log("The extended container = ", fullScreenContainer)

  if (!document.fullscreenElement) {
    if (fullScreenContainer.requestFullscreen) {
      fullScreenContainer.requestFullscreen();
    } else if (fullScreenContainer.webkitRequestFullscreen) {
      fullScreenContainer.webkitRequestFullscreen();
    } else if (fullScreenContainer.msRequestFullscreen) {
      fullScreenContainer.msRequestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  }
}

function handleFullscreenChange() {
  const isFullscreen = !!document.fullscreenElement;
  // console.log("Is full screen = ", isFullscreen)
  isFullScreen.value = isFullscreen;
  const splitterContainer = document.querySelector(`#${props.idCesiumContainer}_wrapper .splitterContainer`);
  if (splitterContainer) {
//    console.log("splitterContainer = ", splitterContainer)
    splitterContainer.style.height = isFullscreen ? '90vh' : '80vh';
  }
}
onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange);
});
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
});
const handleEntityClicked = (entity) => {
  if (pickedEntity.value !== entity) {
    console.log("Dashboard Component: Entity clicked in viewer = ", entity);
    pickedEntity.value = entity; 
  }
};

function toggleDialog() {
  showDialog.value = !showDialog.value;
  // console.log("clicked from the container = ", props.idCesiumContainer)
}

function toggleParametersDialog() {
  if (props.idCesiumContainer === "cesiumContainer1" && simulationStore().isSimulationFilesLeftLoaded) {
    showParametersDialog.value = !showParametersDialog.value;
  }
  if (props.idCesiumContainer === "cesiumContainer2" && simulationStore().isSimulationFilesRightLoaded) {
    showParametersDialog.value = !showParametersDialog.value;
  }

}

async function buildDirMap (rootHandle) {
  const result = {}
  const simulationFiles = []

  for await (const [name, handle] of rootHandle.entries()) {
    if (handle.kind === 'directory') {
      const files = []
      for await (const [subName, subHandle] of handle.entries()) {
        if (subHandle.kind === 'file') files.push(subName)
      }
      result[name] = files
    }
    if (handle.kind === 'file') {
      const file = await handle.getFile()
      const content = await file.text()
      const size = await file.size
      if (file.name.endsWith(".json") || file.name.endsWith(".czml")) {
      simulationFiles.push({
        name: name,
        content: content,
        size: size
      })
      console.log("file name = ", name)
      // console.log("file content = ", content)
      result[name] = [name]
    }
  }}
  // console.log("directory name = ", dirHandle.value['name'])
  //console.log("result = ", result)
  // console.log("result is a ", typeof result)
  // store new values for the simulation directories
  // simulationStore().setRootPath(dirHandle.value['name'])
  // simulationStore().setSimulationFiles(result)
  if (props.idCesiumContainer === "cesiumContainer1") {
    // console.log("idCesiumContainer = ", props.idCesiumContainer)
    simulationStore().setSimulationFilesLeft(simulationFiles)
  }
  if (props.idCesiumContainer === "cesiumContainer2") {
    // console.log("idCesiumContainer = ", props.idCesiumContainer)
    simulationStore().setSimulationFilesRight(simulationFiles)
  }
  if (simulationStore().isSimulationFilesLeftLoaded && simulationStore().isSimulationFilesRightLoaded) {
    // check that both simulations are in the samme timeframe
    const simuLeft = JSON.parse(simulationStore().getSimulationContent("cesiumContainer1", "ground.czml"))
    const simuRight = JSON.parse(simulationStore().getSimulationContent("cesiumContainer2", "ground.czml"))
    console.log("simuLeft = ", simuLeft[0].clock.interval)
    console.log("simuRight = ", simuRight[0].clock.interval)
    if (simuLeft[0].clock.interval === simuRight[0].clock.interval) {
      console.log("The two simulations are in the same timeframe")
      simulationStore().enableClockSync();
    }
    else {
      console.log("The two simulations are in different timeframes")
      simulationStore().resetClockSync();
    }
  }
  return result
}

async function pickDirectory () {
  error.value = ''
  dirMap.value = {}
  dirHandle.value = null
  try {
    // 1️⃣ Open the directory picker (user gesture required)
    dirHandle.value = await window.showDirectoryPicker({mode: 'read'})

    // 2️⃣ Optionally store the permission for later sessions
    await navigator.storage.persist()    // for PWA use-case

    // 3️⃣ Read the directory entries
    // 2️⃣ Build the map and show it
    dirMap.value = await buildDirMap(dirHandle.value)
  } catch (e) {
    // User cancelled or browser not supported
    if (e.name !== 'AbortError') {
      error.value = `Error: ${e.message}`
      console.error(e)
    }
  }
}

function loadSimulation() {
  pickDirectory();
}

function resetSimulation() {
  if (props.idCesiumContainer === "cesiumContainer1") {
    simulationStore().clearSimulationFilesLeft();
  }
  if (props.idCesiumContainer === "cesiumContainer2") {
    simulationStore().clearSimulationFilesRight();
  }
  simulationStore().resetClockSync();   // disabled clock sync
}

const isButtonActive = computed(() => {
  return ((props.idCesiumContainer === 'cesiumContainer1' && !simulationStore().isSimulationFilesLeftLoaded)
      || (props.idCesiumContainer === 'cesiumContainer2' && !simulationStore().isSimulationFilesRightLoaded));
});

const isBothSimulationsCouldSynchronize = computed(() => {
  return !simulationStore().isEnablingClockSync;
});
</script>

<template>
  <div class="flex flex-column w-full h-screen" :id="idCesiumContainer + '_wrapper'">
    <div class="flex flex-0 justify-content-center">
      <h2 class="m-0"
      v-if="(props.idCesiumContainer === 'cesiumContainer1' && simulationStore().isSimulationFilesLeftLoaded)
                                    || (props.idCesiumContainer === 'cesiumContainer2' && simulationStore().isSimulationFilesRightLoaded)">
        {{ simulationStore().getSimulationTitle(props.idCesiumContainer) }}
      </h2>
      <h2 class="m-0"
      v-else>
        No Simulation loaded
      </h2>
    </div>

    <div class="flex flex-0 justify-content-center align-items-center gap-3 mb-1">
      <ButtonGroup>
        <Button
            @click.prevent="loadSimulation"
            id="loadSimulationButton"
            severity="secondary"
            v-tooltip.bottom="'Load Simulation'"
            icon="pi pi-arrow-circle-down">
        </Button>
        <Button id="resetSimulationButton"
                v-tooltip.bottom="'Clear Simulation'"
                icon="pi pi-eraser"
                severity="secondary"
                @click.prevent="resetSimulation">
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button
            :disabled="isButtonActive"
          @click="toggleShowEntities"
          id="toggleButton"
          severity="secondary"
          v-tooltip.bottom="showEntities ? 'Hide Links' : 'Show Links'"
          :icon="showEntities ? 'pi pi-eye-slash' : 'pi pi-eye'">
        </Button>
        <Button
          @click="toggleFullScreen"
          :id="idCesiumContainer + '_fullScreenButton'"
          severity="secondary"
          v-tooltip.bottom="isFullScreen ? 'Exit Full Screen' : 'Full Screen'"
          :icon="isFullScreen ? 'pi pi-window-minimize' : 'pi pi-window-maximize'">
        </Button>
        <Button
            :disabled="isButtonActive"
            @click="toggleDialog"
          id="dialogButton"
          severity="secondary"
          v-tooltip.bottom="showDialog ? 'Hide logs' : 'Show logs'"
          :icon="showDialog ? 'pi pi-times' : 'pi pi-chart-bar'">
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button
            :disabled="isBothSimulationsCouldSynchronize"
            @click="emit('toggleSync')"
            id="syncButton"
            severity="secondary"
            v-tooltip.bottom="isSynchronized ? 'Desynchronize Clocks' : 'Synchronize Clocks'"
            :icon="isSynchronized ? 'pi pi-pause' : 'pi pi-clock'">
        </Button>
        <Button
            :disabled="isButtonActive"
            @click.prevent="toggleParametersDialog"
            id="parametersButton"
            severity="secondary"
            v-tooltip.bottom="showParametersDialog ? 'Hide Parameters' : 'Show Parameters'"
            :icon="showParametersDialog ? 'pi pi-times' : 'pi pi-cog'">
        </Button>
      </ButtonGroup>
    </div>
    <div  class="flex flex-1">
      <Splitter layout="vertical" class="splitterContainer" >
        <SplitterPanel class="flex items-center justify-center" :size="50">
          <EarthSatellitesComponent :idCesiumContainer="idCesiumContainer + '_space'"
                                    :clock="clock"
                                    :showEntities="showEntities"
                                    :pickedEntity="pickedEntity"
                                    @entity-clicked="handleEntityClicked"
                                    v-if="(props.idCesiumContainer === 'cesiumContainer1' && simulationStore().isSimulationFilesLeftLoaded)
                                    || (props.idCesiumContainer === 'cesiumContainer2' && simulationStore().isSimulationFilesRightLoaded)"/>
          <div v-else class="flex items-center justify-center w-full">
            <h3 class="flex m-0 h-full w-full align-items-center justify-content-center">No Simulation loaded</h3>
          </div>
        </SplitterPanel>
        <SplitterPanel class="flex items-center justify-center" :size="50">
          <EarthSatellitesComponent :idCesiumContainer="idCesiumContainer + '_ground'"
                                    :clock="clock"
                                    :showEntities="showEntities"
                                    :pickedEntity="pickedEntity"
                                    @entity-clicked="handleEntityClicked"
                                    v-if="(props.idCesiumContainer === 'cesiumContainer1' && simulationStore().isSimulationFilesLeftLoaded)
                                    || (props.idCesiumContainer === 'cesiumContainer2' && simulationStore().isSimulationFilesRightLoaded)"/>
          <div v-else class="flex items-center justify-center w-full">
            <h3 class="flex m-0 h-full w-full align-items-center justify-content-center">No Simulation loaded</h3>
          </div>
        </SplitterPanel>
      </Splitter>
    </div>
    <!-- Logs Dialogs -->
    <Dialog v-model:visible="showDialog"  :position=dialogPosition :closable="false"
            style="position: absolute; bottom: 50px; height: 20vh; width: 48vw; background-color: rgba(128, 128, 128, 0.8);">
      <template #container>
        <LogsComponent :idContainer="props.idCesiumContainer" :clock="clock"/>
      </template>
    </Dialog>
    <!-- Parameters Dialogs -->
    <Dialog v-model:visible="showParametersDialog" header="Parameters" :style="{ width: '20rem' }" :position=dialogParamPosition :closable="false" :draggable="false" >
      <ParametersComponent :idContainer="props.idCesiumContainer"/>
    </Dialog>
  </div>
</template>

<style scoped>
.splitterContainer {
  height: 80vh;
}
</style>
