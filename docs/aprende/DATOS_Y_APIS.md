# 📡 Datos, Fetch y APIs en MitaDOM (`v2.9.0`)

- **Actualizado:** `2026-11-30`
- **Regla de Oro:** nunca dispares un `fetch()` sin manejo de cancelación (`AbortSignal`), estado de carga ni manejo de errores.

---

## 1. Los 4 Patrones Oficiales para Cargar Datos

| Caso de Uso | Herramienta MitaDOM | Por Qué Elegirla |
| :--- | :--- | :--- |
| **Datos ligados a una ruta (`/empleos/:id`)** | `loader({ params, signal })` en `mita-dom/router` | Carga en paralelo antes de pintar y cancela automáticamente si el usuario navega rápido |
| **Búsqueda reactiva o cascada dependiente** | `crearMemoAsincrono(async (signal) => ...)` (`mita-dom/async`) | Cancela *race conditions*, mantiene valor *stale* y avisa si tarda (`LONG_HOLD`) |
| **Ahorro de red (pedir solo al hacer clic vs automático con caché)** | `crearControladorFetchingPorModo()` (`mita-dom/devtools`) | Control explícito `'al-hacer-click'` (0 llamadas al entrar) o `'automatico-al-entrar'` con TTL |
| **Adopción tras SSR sin doble `fetch`** | `hidratarConsultaUnaVez(clave, fn)` (`mita-dom/streaming`) | Lee `window.__MITA_HYDRATION__` en `0ms` ("Queries Render Once") |

---

## 2. Ejemplo Claro y Explícito con `crearMemoAsincrono` (Cero Race Conditions)

```js
import { crearEstadoLocal } from 'mita-dom/signals';
import { crearMemoAsincrono } from 'mita-dom/async';

const textoBusqueda = crearEstadoLocal('frontend');

const resultadosEmpleos = crearMemoAsincrono(
  async (signalCancelacion) => {
    const consulta = textoBusqueda.get().trim();
    const respuesta = await fetch(`/api/empleos?q=${encodeURIComponent(consulta)}`, {
      signal: signalCancelacion
    });
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al consultar empleos`);
    }
    return respuesta.json();
  },
  {
    valorInicial: [],
    umbralEsperaProlongadaMs: 2500,
    nombre: 'api:empleos'
  }
);

// Suscribirse para pintar sin reescribir toda la página:
const detener = resultadosEmpleos.estado.suscribir((estado) => {
  if (estado.pendiente) console.log('⏳ Cargando...');
  else if (estado.error) console.error('❌ Error:', estado.error);
  else console.log('✅ Empleos recibidos:', estado.valor.length);
});
```

---

## 3. Mutaciones Seguras (`action`, `crearFetcher` y Rollback Optimista)
- Usa **`router.enviarAccion('/empleos', { metodo: 'POST', datos })`** para formularios que revalidan la ruta actual.
- Usa **`router.crearFetcher().enviar('/api/likes', ...)`** para botones rápidos ("Me gusta", "Guardar") sin cambiar la URL.
- Usa **`crearEstadoOptimistaConRollback()`** cuando quieras respuesta visual en `0ms` con reversión automática si falla el backend.
