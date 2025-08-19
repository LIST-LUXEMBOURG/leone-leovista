<!--
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
-->

<script setup>
import { ref, onMounted} from "vue";
import Chart from "primevue/chart";
const props = defineProps({
  title: {
    type: String,
    required: false
  }
})
const chartData = ref();
const chartOptions = ref();

onMounted(() => {
  chartData.value = setChartData();
  chartOptions.value = setChartOptions();
});

const setChartData = () => {
  const documentStyle = getComputedStyle(document.documentElement);

  return {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
      {
        label: 'Dataset 1',
        fill: false,
        borderColor: documentStyle.getPropertyValue('--cyan-300'),
        yAxisID: 'y',
        tension: 0.4,
        data: [65, 59, 80, 81, 56, 55, 10],
      },
      {
        label: 'Dataset 2',
        fill: false,
        borderColor: documentStyle.getPropertyValue('--yellow-300'),
        yAxisID: 'y1',
        tension: 0.4,
        data: [28, 48, 40, 19, 86, 27, 90]
      }
    ]
  };
};
const setChartOptions = () => {
  const documentStyle = getComputedStyle(document.documentElement);
  const textColor = documentStyle.getPropertyValue('--text-color');
  const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
  const textColorBlack = '#000';
  const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

  return {
    stacked: false,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: textColorBlack
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: textColorBlack
        },
        grid: {
          color: surfaceBorder
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        ticks: {
          color: textColorBlack
        },
        grid: {
          color: surfaceBorder
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        ticks: {
          color: textColorBlack
        },
        grid: {
          drawOnChartArea: false,
          color: surfaceBorder
        }
      }
    }
  };
}

</script>

<template>
  <div class=" w-full flex flex-column">
    <div class="flex flex-0">
      <h4 class="m-1">Metrics for {{ props.title }}</h4>
    </div>
    <div class="flex flex-1">
      <div class="flex flex-row w-full">
        <div class="flex flex-1">
          <Chart type="line" :data="chartData" :options="chartOptions" class="sommer-chart-full" />
        </div>
        <div class="flex flex-1">
          <div class="metrics-table">
            <p class="font-semibold">metric #1: <span>value#1</span></p>
            <p class="font-semibold">metric #2: <span>value#2</span></p>
            <p class="font-semibold">metric #3: <span>value#3</span></p>
            <p class="font-semibold">metric #4: <span>value#4</span></p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* sommer: weird hack to make the chart 100% width/height, but without its (seemingly manual) height calculation going haywire */
.sommer-chart-full {
  width: calc(100% - 2rem);
  height: calc(100% - 2rem); 
}
</style>
