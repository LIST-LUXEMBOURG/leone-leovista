<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<script setup>
import {ref, watch, onMounted, onUnmounted, reactive} from "vue";
import * as Cesium from "cesium";
import { Viewer } from "cesium";
import { simulationStore } from '@/stores/simulationStore';

let viewer = ref(null)
let dataSources = ref([]); // Store loaded data sources
let satellites = reactive({});
let infrastructure = reactive({});
let vehicles = reactive({});
let logs = reactive({});
let previousEntity = null;
let originalColor = null;

const props = defineProps({
  title: {
    type: String,
    required: false
  },
  idCesiumContainer: {
    type: String,
    required: true
  },
  satFile: {
    type: String,
    required: false
  },
  infraFile: {
    type: String,
    required: false
  },
  vehFile: {
    type: String,
    required: false
  },
  clock: {
    type: Object,
    required:false
  },
  showEntities: {
    type: Boolean,
    required: false
  },
  pickedEntity: {
    type: Object,
    required: false
  }
});

const emit = defineEmits(['entity-clicked']);

onMounted( () => {
  const MODELS_BASE_URL = import.meta.env.VITE_MODELS_BASE_URL;
  Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN;
  viewer = new Viewer(props.idCesiumContainer, {
    baseLayer: Cesium.ImageryLayer.fromProviderAsync(
      Cesium.TileMapServiceImageryProvider.fromUrl(
        Cesium.buildModuleUrl("Assets/Textures/NaturalEarthII")
      )
    ),
    clockViewModel: new Cesium.ClockViewModel(props.clock),
    selectionIndicator: false,
    shouldAnimate: true,
    homeButton: false,
    navigationHelpButton: false,
    navigationInstructionsInitiallyVisible: false,
    baseLayerPicker: false,
    geocoder: false,
    sceneModePicker: true,
    fullscreenButton: false
  });

  // Customise the InfoBox
  const frame = viewer.infoBox.frame;
  frame.addEventListener('load', function () {
    if (frame.contentDocument) {
      // Create a style element
      var style = frame.contentDocument.createElement('style');
      style.textContent = `
        .cesium-infoBox-description {
          color: white;
          background-color: rgba(38, 38, 38, 0.95);
          margin-right: 0px;  
        }
      `;
      // Append the style element to the iframe's head
      frame.contentDocument.head.appendChild(style);
    } else {
      console.error('Content document is not available.');
    }
  }, false);

  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  handler.setInputAction(function(click) {
  const pickedObject = viewer.scene.pick(click.position);
  
  if (Cesium.defined(pickedObject) && Cesium.defined(pickedObject.id)) {
      const entity = pickedObject.id;
      // Emit the clicked entity to the parent component
      emit("entity-clicked", entity);
    }
  },Cesium.ScreenSpaceEventType.LEFT_CLICK);

  if (props.idCesiumContainer.split('_')[1] === 'space') {
    // Satellites
    satellites = JSON.parse(simulationStore().getSimulationContent(props.idCesiumContainer.split('_')[0], 'space.czml'));
    const satellitesDataSource = new Cesium.CzmlDataSource("satellites");
    viewer.dataSources.add(satellitesDataSource);
    satellitesDataSource.load(satellites, {sourceUri: MODELS_BASE_URL}).then(() => {
      viewer.scene.screenSpaceCameraController.minimumZoomDistance = 1000000; // Set the minimum zoom distance (in meters)
      viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000; // Set the maximum zoom distance (in meters)
      viewer.animation.container.style.visibility = 'hidden';
      viewer.timeline.container.style.visibility = 'hidden';
    }).catch((error) => {
      console.error("Error loading satellites: ", error);
    });
    // set the title
    const params = JSON.parse(simulationStore().getSimulationContent(props.idCesiumContainer.split('_')[0], 'parameters.json'));
    simulationStore().setSimulationTitle(props.idCesiumContainer.split('_')[0], params[0].title);

  }
  if (props.idCesiumContainer.split('_')[1] === 'ground') {
    // Infrastructure
    infrastructure = JSON.parse(simulationStore().getSimulationContent(props.idCesiumContainer.split('_')[0], 'infrastructure.czml'));
    const infrastructureDataSource = new Cesium.CzmlDataSource("infrastructure");
    viewer.dataSources.add(infrastructureDataSource);
    infrastructureDataSource.load(infrastructure, {sourceUri: MODELS_BASE_URL}).then(() => {
      console.log("infrastructure loaded OK");
    }).catch((error) => {
      console.error("Error loading infrastructure: ", error);
    });
    // Vehicles
    vehicles = JSON.parse(simulationStore().getSimulationContent(props.idCesiumContainer.split('_')[0], 'ground.czml'));
    const vehiclesDataSource = new Cesium.CzmlDataSource("vehicles");
    viewer.dataSources.add(vehiclesDataSource);
    vehiclesDataSource.load(vehicles, {sourceUri: MODELS_BASE_URL}).then(() => {
      // Find the first entity with a defined position
        let firstEntity = null;
        const entities = vehiclesDataSource.entities.values;
          for (const entity of entities) {
            if (entity.position && entity.id.includes("_VEHTYPE_")) {
              firstEntity = entity;
              break;
            }
          }
        // Fly to the first entity's position
        if (firstEntity) {
         viewer.zoomTo(firstEntity);
         //  viewer.camera.flyTo({
         //    destination : Cesium.Cartesian3.fromDegrees(firstEntity.position.cartographicDegrees[1], firstEntity.position.cartographicDegrees[2], 32.71)
         //  });
        }
    }).catch((error) => {
      console.error("Error loading vehicles: ", error);
    });
  }
});

onUnmounted(() => {
  satellites = {};
  infrastructure = {};
  vehicles = {};
  logs = {};
  viewer.destroy();
});

// Watch the button from the parent component
watch(() => props.showEntities, (newVal) => {
  // Iterate through each relevant data source: satellites and vehicles
  const satellitesDataSource = viewer.dataSources.getByName("satellites")[0];
  const vehiclesDataSource = viewer.dataSources.getByName("vehicles")[0];
  if (satellitesDataSource) {
    satellitesDataSource.entities.values.forEach(entity => {
      if (entity.id.startsWith("link")) {
        entity.show = newVal; // Show or hide only entities with IDs starting with "link" (i.e. the links between cars and satellites)
      }
    });
  }
  if (vehiclesDataSource) {
    vehiclesDataSource.entities.values.forEach(entity => {
      if (entity.id.startsWith("link")) {
        entity.show = newVal; // Show or hide only entities with IDs starting with "link" (i.e. the links between cars and satellites)
      }
    });
  }
});

// Watch the pickedEntity
watch(() => props.pickedEntity, (newVal) => {
  console.log("Watcher triggered with new value:", newVal);

  if (!newVal) {
    console.log("No new entity selected");
    return;
  }

  const entityId = newVal._id; 
  if (entityId !== null) {
    let foundEntity = null;

    // Iterate through each data source 
    dataSources.value.forEach(dataSource => { 
      const entity = dataSource.entities.getById(entityId);
      if (entity) {
        foundEntity = entity;
      }
    });

    if (foundEntity) {
      console.log("We found the entity:", foundEntity);

      // Reset color of previously clicked entity, if applicable
      if (Cesium.defined(previousEntity) && Cesium.defined(previousEntity.label)) {
        previousEntity.label.fillColor = originalColor;
      }

      // Store current entity as the previous entity for the next click
      previousEntity = foundEntity;

      // Store original color and change the label color to indicate selection
      if (Cesium.defined(foundEntity.label)) {
        originalColor = foundEntity.label.fillColor;
        foundEntity.label.fillColor = Cesium.Color.RED; // Highlight the current entity
      }

      // Additional logic: search for "link" entities related to the clicked entity
      dataSources.value.forEach(dataSource => {
        dataSource.entities.values.forEach(linkEntity => {
          if (linkEntity.id.startsWith("link") && linkEntity.id.includes(foundEntity.id)) {
            // Show this "link" entity
            linkEntity.show = true;
            // Switch between satellites on-Click
          } else if (!foundEntity.id.includes("VEHICLE") && linkEntity.id.startsWith("link"))
           {
            // Hide links
            linkEntity.show = false;
          } 
        });
      });
    } else {
      console.log("No matching entity found in data sources.");
    }
  }
});

</script>

<template>
  <div class="h-full w-full">
    <div :id="idCesiumContainer" class="h-full w-full"></div>
  </div>
</template>

<style scoped>
</style>
