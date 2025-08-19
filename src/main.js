/*
© 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
*/

import './assets/main.css'

import {createApp, ref} from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

import 'primevue/resources/themes/lara-dark-teal/theme.css'
import 'primeflex/primeflex.css'
import 'primeicons/primeicons.css'; 
import 'primevue/resources/primevue.min.css'
import "cesium/Build/Cesium/Widgets/widgets.css";

import PrimeVue from 'primevue/config'

import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Tooltip from 'primevue/tooltip';

const pinia = createPinia()
const app = createApp(App)

const rootPath = ref('')

app.use(PrimeVue, { ripple: true })

app.directive('tooltip', Tooltip);  
app.component('Button', Button)
app.component('InputText', InputText)
app.use(pinia)
app.mount('#app')
