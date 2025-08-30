import { createApp } from 'vue'
import App from './App.vue'
import 'bootstrap/dist/css/bootstrap.min.css'

const app = createApp(App)

// Register global components if needed
// app.component('ComponentName', Component)

app.mount('#app')