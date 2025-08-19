<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<template>
  <div>
      <Card class="custom-card">
        <template #content>
          <div>
            <!-- Display loading message while fetching data -->
            <p v-if="loading">Loading...</p>
            <DataTable :value="params" tableStyle="min-width: 10rem" class="custom-table">
              <Column header="Label">
                <template #body="slotProps">
                  {{ displayLabel(slotProps.data) }}
                </template>
              </Column>
              <Column header="Value">
                <template #body="slotProps">
                  {{ displayValue(slotProps.data) }}
                </template>
              </Column>
            </DataTable>
          </div>
        </template>
      </Card>
  </div>
</template>

<script setup>
import {ref, onMounted, onUnmounted} from 'vue';
import Card from "primevue/card";
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import { simulationStore } from '@/stores/simulationStore';

const visible = ref(false);
let params = ref([]);
const loading = ref(true);
const props = defineProps({
  idContainer: {
    type: String,
    required: true
  }
});

function displayLabel(label) {
  return Object.keys(label)[0];
}

function displayValue(value) {
  return Object.values(value)[0];
}

// Fetch the params from the JSON file
onMounted(async () => {
  if (props.idContainer === 'cesiumContainer1') {
    params = Object.create(JSON.parse(simulationStore().getSimulationContent('cesiumContainer1', 'parameters.json')));
    params.splice(0, 1);  // remove the first element 'title'
    loading.value = false;
  } else if (props.idContainer === 'cesiumContainer2') {
    params = Object.create(JSON.parse(simulationStore().getSimulationContent('cesiumContainer2', 'parameters.json')));
    params.splice(0, 1);  // remove the first element 'title'
    loading.value = false;
  }
});

onUnmounted(() => {
  params.value = [];
  loading.value = false;
});
</script>

<style scoped>
</style>
