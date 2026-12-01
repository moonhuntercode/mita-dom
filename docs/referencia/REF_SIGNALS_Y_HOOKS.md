# ⚡ Referencia: Signals y Hooks (`mita-dom/signals` y `mita-dom/async`)

- **Equivalente en `react.dev/reference/react/hooks`:** `useState`, `useMemo`, `useEffect`, `useContext`, `useOptimistic`, `untrack`.
- **Laboratorios interactivos:** `/laboratorio` — Lecciones **1, 3, 4, 16 (`solid2`) y 17 (`v28syntax`)**.

Cada palabra reservada documenta **firma, subpath, por qué se creó, para qué sirve, ejemplo correcto ✅ y anti-patrón ❌**.

---

## 1. `sinRastrear(fn)` (`untrack`)

- **Firma:** `sinRastrear<T>(fn: () => T): T`
- **Importación:** `import { sinRastrear } from 'mita-dom/signals';` (o `'mita-dom'`)
- **¿Por qué se creó?** Porque `crearEfecto(fn)` auto-rastrea **todo** `signal.get()` que se ejecute dentro de él. Cuando un efecto necesitaba leer o incrementar un contador interno de auditoría (o hacer `estado.patch()` sobre sí mismo como en `crearMemoAsincrono` tras un `LONG_HOLD`), se auto-suscribía provocando un **bucle infinito** o ejecuciones duplicadas innecesarias.
- **¿Para qué sirve?** Ejecuta `fn()` suspendiendo temporalmente el rastreo reactivo activo: puedes leer (`.get()`) o mutar (`.set()` / `.patch()`) cualquier Signal adentro **sin suscribir el efecto actual a ese Signal**.

#### ✅ Ejemplo Correcto
```js
import { crearEstadoLocal, crearEfecto, sinRastrear } from 'mita-dom/signals';

const filtro = crearEstadoLocal('remoto');
const auditoriaClicks = crearEstadoLocal(0);

// Solo vuelve a correr cuando cambia `filtro`.
// Mutar `auditoriaClicks` adentro NO dispara el efecto otra vez (0 bucles).
const detener = crearEfecto(() => {
  const actual = filtro.get();
  sinRastrear(() => {
    auditoriaClicks.set(auditoriaClicks.get() + 1);
  });
  console.log('Filtro aplicado:', actual);
});

auditoriaClicks.set(99); // NO dispara el efecto
filtro.set('presencial'); // SÍ dispara el efecto
detener();
```

#### ❌ Anti-Patrón a Evitar
```js
// ❌ Sin sinRastrear: leer y mutar `auditoriaClicks` dentro del efecto crea auto-disparo / bucle infinito
crearEfecto(() => {
  const n = auditoriaClicks.get();
  auditoriaClicks.set(n + 1);
});
```

---

## 2. `crearEstadoLocal(valorInicial, opciones?)`

- **Firma:** `crearEstadoLocal<T>(valorInicial: T, opciones?: { immutable?: boolean, guard?: Function, debug?: boolean }): Signal<T>`
- **Importación:** `import { crearEstadoLocal } from 'mita-dom/signals';`
- **¿Por qué se creó?** Para encapsular estado reactivo privado por instancia de Web Component sin contaminar el scope global ni requerir re-renders de toda la página. En `v2.8+`, la consola es silenciosa por defecto en Vitest/CI/producción (`{ debug: true }` opt-in).
- **¿Para qué sirve?** Contadores, pestañas activas, inputs locales, toggles de UI y estado aislado de componentes re-usables.

#### ✅ Ejemplo Correcto
```js
const contador = crearEstadoLocal(0);
contador.set(1);
contador.update((n) => n + 1); // => 2
```

#### ❌ Anti-Patrón a Evitar
```js
// ❌ Prohibido en v2.7+: usar `.value` en lugar de `.get()` / `.set()`
// ❌ Prohibido mutar objetos en sitio: `estado.get().items.push(x)` (usa `estado.update(...)` o `estado.patch(...)`)
```

---

## 3. `crearEstadoCompartido(nombre, valorInicial, opciones?)` y `obtenerEstadoCompartido(nombre)`

- **Firma:** `crearEstadoCompartido<T>(nombreUnico: string, valorInicial: T, opciones?: { persistirLocal?: boolean, descripcion?: string, reglas?: string }): Signal<T>`
- **Importación:** `import { crearEstadoCompartido, obtenerEstadoCompartido, listarEstadosCompartidos } from 'mita-dom/signals';`
- **¿Por qué se creó?** Para reemplazar *props drilling* y el `Context` pesado de React por un registro central auditable (`listarEstadosCompartidos()`) con persistencia opcional en `localStorage` y reglas documentadas.
- **¿Para qué sirve?** Compartir sesión de usuario, carrito de compras, configuración de tema/paleta o estado entre 2 o más Web Components hermanos sin acoplarlos.

#### ✅ Ejemplo Correcto
```js
crearEstadoCompartido('empleos:cfg', { habilitado: true }, {
  persistirLocal: true,
  descripcion: 'Control global del tablón de empleos'
});

// En cualquier otro Web Component:
const cfg = obtenerEstadoCompartido('empleos:cfg');
cfg?.patch({ habilitado: false });
```

#### ❌ Anti-Patrón a Evitar
```js
// ❌ Reutilizar la misma clave `persistKey` en dos estados diferentes (el linter lo bloqueará)
```

---

## 4. `crearEfecto(fn)` y `signal.derivar(fn)`

- **Firma:** `crearEfecto(fn: () => void): () => void` | `signal.derivar<U>(fn: (v: T) => U): SignalDerivado<U>`
- **Importación:** `import { crearEfecto } from 'mita-dom/signals';`
- **¿Por qué se creó?** En `v2.6` había que suscribirse manualmente a 3 Signals distintos y limpiar 3 funciones por separado. `crearEfecto()` rastrea automáticamente las dependencias reales leídas con `.get()`, y `.derivar()` crea valores calculados de solo lectura sin duplicar estado.
- **¿Para qué sirve?** Sincronizar el DOM granular, calcular totales/filtros derivados y ejecutar efectos secundarios con limpieza en 1 línea (`detener()`).

#### ✅ Ejemplo Correcto
```js
const precio = crearEstadoLocal(100);
const cantidad = crearEstadoLocal(2);
const total = precio.derivar((p) => p * cantidad.get());

const detener = crearEfecto(() => {
  document.querySelector('#out-total').textContent = `Bs. ${total.get()}`;
});
this.registrarLimpieza(detener);
```

---

## 5. `crearMemoAsincrono(fnAsync, opciones?)` y `crearEstadoVinculado(leerFuente, calcular)`

- **Firma:** `crearMemoAsincrono<T>(fnAsync: (abortSignal: AbortSignal) => Promise<T>, opciones?): { estado, valor, estaPendiente, recargar, destruir }`
- **Importación:** `import { crearMemoAsincrono, crearEstadoVinculado } from 'mita-dom/async';`
- **¿Por qué se crearon?** Inspirados en **Solid 2.0 Async Graph** y **Angular 20 `linkedSignal`**: las promesas en UI suelen sufrir *race conditions* (una petición lenta vieja pisa una nueva) y selecciones hijas huérfanas cuando cambia la lista padre.
- **¿Para qué sirven?** `crearMemoAsincrono` cancela automáticamente peticiones obsoletas con `AbortSignal`, mantiene datos *stale* mientras carga y avisa si hay `LONG_HOLD`; `crearEstadoVinculado` permite al usuario elegir un valor pero lo reinicia automáticamente si cambia el padre.

#### ✅ Ejemplo Correcto
```js
const departamento = crearEstadoLocal('Santa Cruz');
const ciudades = crearMemoAsincrono(async (signal) => {
  const dep = departamento.get();
  const res = await fetch(`/api/ciudades?dep=${encodeURIComponent(dep)}`, { signal });
  return res.json();
}, { valorInicial: [] });

const ciudadActiva = crearEstadoVinculado(
  () => ciudades.estado.get().valor || [],
  (lista) => lista[0] || ''
);
```

---

## 6. `crearEstadoOptimistaConRollback(valorInicial)`

- **Firma:** `crearEstadoOptimistaConRollback<T>(valorInicial: T)`
- **Importación:** `import { crearEstadoOptimistaConRollback } from 'mita-dom/async';`
- **¿Por qué se creó?** Inspirado en `useOptimistic` de React 19: los usuarios perciben lentitud si esperan 400ms a MySQL para ver un "Me gusta", pero el rollback manual ante fallo de red se suele olvidar.
- **¿Para qué sirve?** Aplica el valor optimista en `0ms` y revierte automáticamente al valor previo confirmado si la promesa del servidor falla.

```js
const likes = crearEstadoOptimistaConRollback(25);
await likes.aplicarConServidor(likes.valor() + 1, () => apiGuardarLike());
```
