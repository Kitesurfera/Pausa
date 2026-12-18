# PAUSA

> Un momento para ti. No tienes que resolverlo todo hoy. Vamos a bajar el ritmo, poco a poco.

PAUSA es una aplicación web progresiva (PWA) personal para regular el estrés con pequeñas pausas a lo largo del día. Se instala en el iPhone como una app, funciona sin conexión y guarda todos los registros **solo en el dispositivo**.

No hay rachas, puntos ni penalizaciones. PAUSA es una herramienta de bienestar, **no un servicio médico**.

---

## Índice

1. [Qué incluye](#qué-incluye)
2. [Puesta en marcha local](#puesta-en-marcha-local)
3. [Despliegue en Vercel paso a paso](#despliegue-en-vercel-paso-a-paso)
4. [Notificaciones push: cómo funcionan y cómo activarlas](#notificaciones-push)
5. [Instalar PAUSA en el iPhone](#instalar-pausa-en-el-iphone)
6. [Privacidad y seguridad](#privacidad-y-seguridad)
7. [Estructura del proyecto](#estructura-del-proyecto)
8. [Comprobaciones y pruebas](#comprobaciones-y-pruebas)
9. [Limitaciones conocidas](#limitaciones-conocidas)

---

## Qué incluye

| Sección | Contenido |
| --- | --- |
| **Inicio** | Saludo según la hora, las tres pausas del día (mañana, tarde y noche) con su hora, duración y estado, «Tu progreso de hoy», acceso rápido a «¿Cómo te encuentras ahora?» y el botón **Necesito parar**. |
| **Rutinas** | Tres rutinas guiadas paso a paso, con temporizador, pausa, retroceso y salida sin penalización: *Despertar sin prisa* (2 min), *Salir del piloto automático* (3 min) y *Desconectar* (5 min, con diario de cuatro preguntas). |
| **Necesito parar** | Modo SOS de 2–3 minutos: parar, postura, respiración sin forzar ni retener, anclaje y reflexión sobre qué estaba ocurriendo. Muestra siempre el aviso de seguridad y el botón para llamar al 112. |
| **Mi estado** | Nivel de ansiedad 0–10, emociones, sensaciones físicas (como autorregistro, no diagnóstico), situaciones y una nota libre. Varios registros al día e historial con borrado. |
| **Evolución** | Ansiedad media, evolución, pausas completadas, momentos del día con más ansiedad, situaciones y sensaciones frecuentes. Filtros de 7, 30 y 90 días, gráficos accesibles con tabla alternativa y mensajes sin conclusiones médicas. |
| **Ajustes** | Nombre opcional, hora y días de cada pausa, mensaje de cada recordatorio, notificaciones (activar, probar, desactivar), pausar todos los avisos, avisos discretos, sonido, ocultar textos personales, exportar/importar JSON, eliminar todos los registros e instrucciones de instalación. |

Tecnología: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide, IndexedDB (`idb`), Web Push (`web-push`) y un service worker propio.

---

## Puesta en marcha local

Requisitos: **Node.js 20.9 o superior** y npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Otros comandos:

```bash
npm run lint         # ESLint (reglas de Next.js y del compilador de React)
npm test             # pruebas unitarias (Vitest)
npm run typecheck    # tipos de rutas + TypeScript
npm run build        # compilación de producción
npm start            # sirve la compilación (http://localhost:3000)
npm run icons        # regenera iconos y pantallas de inicio en public/
```

Sin variables de entorno, todo funciona salvo las notificaciones push con la app cerrada (la pantalla de Ajustes lo indica con claridad). Para probarlas en local:

```bash
cp .env.example .env.local
npx web-push generate-vapid-keys   # copia las dos claves en .env.local
npm run dev
```

En desarrollo, si no hay Redis configurado, las suscripciones se guardan en memoria (se pierden al reiniciar) y el service worker no guarda nada en caché, para no interferir con la recarga en caliente. Para probar el modo sin conexión usa `npm run build && npm start`.

---

## Despliegue en Vercel paso a paso

Este entorno no tenía acceso a una cuenta de Vercel, así que el despliegue no se ha realizado. El proyecto está listo; estos son los pasos:

### 1. Importar el proyecto

Todo el despliegue cabe en planes gratuitos: Vercel **Hobby** (cuenta personal, no un equipo, que exige el plan Pro), Upstash **Free** y, para el programador, GitHub Actions o cron-job.org.

1. Entra en [vercel.com/new](https://vercel.com/new) e importa el repositorio de GitHub.
2. Vercel detecta Next.js automáticamente. No hace falta cambiar los comandos de compilación.
3. **Rama de producción:** Vercel despliega en producción la rama por defecto del repositorio. Si prefieres usar `main`, crea esa rama a partir de esta y elígela en *Project › Settings › Git › Production Branch*.
4. Pulsa **Deploy**. En este punto la app ya funciona (rutinas, registros, evolución, uso sin conexión e instalación); solo faltan las notificaciones push.

### 2. Añadir el almacenamiento de suscripciones (Upstash Redis, gratis)

Crea la base de datos directamente en Upstash: el plan gratuito no pide tarjeta y basta de sobra para una app personal. PAUSA hace unas 10 000 operaciones al mes con el programador cada 10 minutos, muy por debajo del límite gratuito.

1. Entra en [console.upstash.com](https://console.upstash.com) y regístrate (por ejemplo, con tu cuenta de GitHub).
2. Pulsa **Create Database**: pon un nombre (p. ej. `pausa`), elige la región más cercana a la de Vercel (por defecto Vercel usa Washington D. C., `us-east-1`) y el plan **Free**.
3. En la página de la base de datos, en la sección **REST API**, copia `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`.
4. Añádelas en Vercel como variables de entorno (paso siguiente).

Si prefieres la integración del Marketplace de Vercel (*Storage › Upstash for Redis*), también funciona: crea `KV_REST_API_URL` y `KV_REST_API_TOKEN`, que PAUSA reconoce. Si al hacerlo te pide un pago, usa el camino de arriba.

### 3. Añadir las variables de entorno

En *Project › Settings › Environment Variables* (entorno **Production**):

| Variable | Valor |
| --- | --- |
| `VAPID_PUBLIC_KEY` | clave pública de `npx web-push generate-vapid-keys` |
| `VAPID_PRIVATE_KEY` | clave privada del mismo comando (**nunca** con prefijo `NEXT_PUBLIC_`) |
| `VAPID_SUBJECT` | `mailto:tu-correo@ejemplo.com` |
| `CRON_SECRET` | una cadena aleatoria de 16 caracteres o más (`openssl rand -base64 32`) |
| `UPSTASH_REDIS_REST_URL` | la URL REST de tu base de datos de Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | el token REST de tu base de datos de Upstash |

Genera las claves VAPID **una sola vez**: si las cambias, todos los dispositivos tendrán que volver a activar las notificaciones.

Después, vuelve a desplegar (*Deployments › … › Redeploy*) para que se apliquen.

### 4. Comprobar el despliegue

- Abre `https://TU-DOMINIO/api/push/config`. Debe responder `{"available":true,…,"storage":"redis"}`.
- Abre `https://TU-DOMINIO/api/cron/reminders` en el navegador: debe responder `401 No autorizado` (está protegido).
- Abre la app en el móvil, ve a **Ajustes › Recordatorios**, activa los avisos y pulsa **Enviar prueba**.

### 5. Programar el envío de recordatorios

Las notificaciones las envía `/api/cron/reminders`, que hay que llamar **cada 5–10 minutos** con la cabecera `Authorization: Bearer <CRON_SECRET>`. Envía los avisos cuya hora haya pasado hace menos de `REMINDER_WINDOW_MINUTES` (30 por defecto) y nunca envía el mismo aviso dos veces el mismo día.

El plan gratuito de Vercel (Hobby) solo permite crons diarios en el momento de escribir esto, por eso no hay ninguno en `vercel.json`: un cron cada pocos minutos haría fallar el despliegue. Elige una opción:

**Opción A — GitHub Actions (incluida, gratuita en repositorios públicos).**
El flujo `.github/workflows/recordatorios.yml` ya está en el repositorio y no hace nada hasta que lo configures. En GitHub › *Settings › Secrets and variables › Actions*:
- pestaña **Variables**: crea `PAUSA_URL` con la URL de producción (por ejemplo `https://pausa.vercel.app`);
- pestaña **Secrets**: crea `CRON_SECRET` con el mismo valor que en Vercel.

Lánzalo una vez a mano desde *Actions › Recordatorios PAUSA › Run workflow* para comprobarlo. Ten en cuenta que GitHub puede retrasar las ejecuciones programadas varios minutos y desactiva los flujos programados de repositorios sin actividad durante 60 días.

**Opción B — cron-job.org (gratuito, más puntual).**
Crea una cuenta en [cron-job.org](https://cron-job.org), añade un trabajo con la URL `https://TU-DOMINIO/api/cron/reminders`, cada 5 minutos, y en *Advanced › Headers* añade `Authorization` con el valor `Bearer TU_CRON_SECRET`.

**Opción C — Upstash QStash.** Crea una programación `*/5 * * * *` hacia la misma URL y reenvía la cabecera con `Upstash-Forward-Authorization: Bearer TU_CRON_SECRET`.

**Opción D — Vercel Pro.** Con un plan que permita crons frecuentes, crea `vercel.json` con:

```json
{ "crons": [{ "path": "/api/cron/reminders", "schedule": "*/5 * * * *" }] }
```

Vercel envía automáticamente `Authorization: Bearer $CRON_SECRET` a sus crons.

---

## Notificaciones push

### Qué ocurre al activarlas

1. La persona pulsa **Activar recordatorios** en Ajustes. Solo entonces se pide permiso al sistema (en iOS es obligatorio que sea tras un toque).
2. El navegador crea una suscripción push con la clave pública VAPID.
3. El dispositivo envía al servidor **únicamente**: la suscripción técnica (dirección del servicio push y sus claves de cifrado), la zona horaria y el horario de recordatorios (horas, días, identificador del mensaje elegido, pausa y modo discreto). **Nunca** registros, emociones, notas ni nombre.
4. El programador llama a `/api/cron/reminders`; el servidor calcula qué avisos tocan en la hora local de cada dispositivo y los envía.
5. Si cambias horas, días o mensajes, el horario se actualiza solo. Al desactivar, la suscripción se borra del servidor y del navegador.

### Robustez y seguridad de los endpoints

- `/api/push/config` solo expone la clave **pública**. La privada nunca llega al cliente.
- `subscribe`, `unsubscribe` y `test` exigen el mismo origen, validan estrictamente los datos, limitan las peticiones por minuto y solo aceptan servicios push conocidos (Apple, Google, Mozilla, Microsoft y los que añadas en `PUSH_ALLOWED_HOSTS`), para que el servidor no pueda usarse como proxy.
- `/api/cron/reminders` exige `CRON_SECRET` (comparación en tiempo constante) y responde 503 si no está configurado.
- Las suscripciones caducadas o revocadas (respuestas 404/410 o `expirationTime` vencido) se eliminan automáticamente. Si el navegador renueva la suscripción, el service worker la sustituye conservando el horario.
- Un máximo de `PUSH_MAX_SUBSCRIPTIONS` dispositivos (20 por defecto). Si tu despliegue es público y te preocupa que alguien ocupe esos huecos, reduce el límite o protege el proyecto en Vercel.

### Alternativas que siempre funcionan

- **Avisos dentro de la app**: mientras PAUSA está abierta, muestra un aviso a la hora de cada pausa (si no hay push activo, para no duplicar).
- **Calendario (.ics)**: Ajustes › Recordatorios › *Añadir a mi calendario* crea eventos repetidos con alarma en la app Calendario. No se guarda nada en el servidor.
- **Atajos de iOS**: instrucciones en Ajustes para crear una automatización a una hora fija que abra PAUSA.

---

## Instalar PAUSA en el iPhone

1. Abre la URL de PAUSA en **Safari**.
2. Toca **Compartir** (el cuadrado con la flecha hacia arriba).
3. Elige **Añadir a pantalla de inicio** y toca **Añadir**.
4. Abre PAUSA **desde el icono**: se verá a pantalla completa, con su pantalla de inicio, y funcionará sin conexión.
5. Para recibir notificaciones (iOS 16.4 o posterior): dentro de la app instalada, ve a **Ajustes › Recordatorios › Activar recordatorios** y acepta el permiso.

Si alguna vez las bloqueas: *Ajustes del iPhone › Notificaciones › PAUSA › Permitir notificaciones*. Los modos de concentración de iOS pueden silenciarlas.

En Android (Chrome) o en ordenador, el navegador ofrece «Instalar app»; PAUSA muestra el botón en Ajustes cuando está disponible.

---

## Privacidad y seguridad

- **Local por defecto**: registros, respuestas y pausas viven en IndexedDB del dispositivo. Las preferencias simples, en `localStorage`.
- **Sin datos emocionales fuera del dispositivo**, sin cuentas, sin analítica, sin publicidad y sin rastreadores. Los datos no se usan para entrenar modelos.
- **Exportar e importar** todo en JSON y **eliminar** todos los registros desde Ajustes.
- **Política de seguridad de contenidos** en producción con `connect-src 'self'`: el navegador no puede enviar datos a otros dominios. Además: `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` y `Permissions-Policy`.
- Opción para **difuminar los textos personales** y **avisos discretos** en la pantalla bloqueada.
- La capa de datos está detrás de una interfaz (`src/lib/storage/repository.ts`). Si en el futuro se añade sincronización en la nube, deberá ser **voluntaria y con autenticación y controles de acceso**.

---

## Estructura del proyecto

```
src/
  app/
    (tabs)/            Inicio, Rutinas, Mi estado, Diario, Evolución, Ajustes, Sobre PAUSA, Sin conexión
    (focus)/           Reproductor de rutinas a pantalla completa y «Necesito parar»
    api/push/*         config, subscribe, unsubscribe, test
    api/cron/reminders Envío programado de recordatorios
    api/calendar       Calendario .ics (sin estado)
    manifest.ts        Manifiesto de la PWA
  components/          UI por dominio (home, routine, mood, insights, settings, notifications, pwa, ui…)
  hooks/               Ajustes, datos en vivo, plataforma, push, temporizador, wake lock…
  lib/
    routines/          Definición de las rutinas y guardado de sesiones
    storage/           Repositorio IndexedDB, validación y copias JSON
    settings/          Esquema y almacén de preferencias
    insights/          Cálculo de la evolución
    reminders/         Mensajes, horarios (compartidos cliente/servidor) y .ics
    push/              Cliente push y validación de suscripciones
    server/            Solo servidor: entorno, Redis REST, suscripciones, envío y programador
    pwa/               Plataforma, instalación, registro del service worker, pantallas de inicio
public/
  sw.js                Service worker (sin conexión + push)
  icons/, splash/      Iconos y pantallas de inicio (generados con `npm run icons`)
scripts/generate-icons.mjs
.github/workflows/recordatorios.yml   Programador opcional
```

---

## Comprobaciones y pruebas

Antes de entregar se ha ejecutado:

- `npm run lint`, `npm run typecheck`, `npm test` (34 pruebas: horarios y zonas horarias, calendario, validación de suscripciones, envío programado sin duplicados con Redis simulado, estadísticas y validación de datos) y `npm run build`: sin errores.
- Pruebas en navegador (Playwright) emulando iPhone SE, iPhone 15 Pro Max y Pixel 7: todas las pantallas sin desbordes ni errores de consola, sin errores de hidratación, navegación y rutinas **sin conexión**, y flujos completos (registro de estado, modo SOS, diario nocturno, cambio de horario, pausa de avisos, exportar, borrar e importar).
- Notificaciones: suscripción, prueba, envío programado (una sola vez por día), baja y gestión de suscripciones caducadas contra el servidor de desarrollo; recepción en el service worker verificada con un push simulado.

---

## Limitaciones conocidas

- **iPhone**: las notificaciones web solo funcionan con PAUSA instalada en la pantalla de inicio y iOS 16.4 o posterior. Safari en modo normal no las admite.
- **Puntualidad**: los avisos dependen del programador externo; pueden llegar con unos minutos de margen (GitHub Actions puede retrasarse más).
- **Sin conexión**: todo funciona salvo activar o probar las notificaciones y descargar el calendario. Las páginas se guardan para uso sin conexión tras la primera visita con conexión.
- **Datos por dispositivo**: al no haber cuentas, cada dispositivo tiene sus propios registros. Para pasarlos a otro, exporta e importa el JSON.
- Borrar los datos del navegador o desinstalar la app elimina los registros: exporta una copia si quieres conservarlos.

---

Tipografía [Inter](https://rsms.me/inter/) bajo SIL Open Font License (`src/app/fonts/LICENSE-Inter.txt`).
