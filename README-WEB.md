# Web ChiruChip (MVP Fase 1)

Sitio estático ultraliviano y mobile-first basado en [propuesta-web.md](../propuesta-web.md) para convertir visitas de Instagram, Google Maps y referidos en consultas calificadas por WhatsApp (`299 580-5348`).

## Estructura

```text
web/
├── index.html          # Página completa + JSON-LD LocalBusiness y Service
├── robots.txt          # Configuración para buscadores
├── sitemap.xml         # Reemplazar URL final antes de publicar
├── assets/
│   ├── css/styles.css  # Sistema visual claro (#F7F7F5, #7D2F3D, #A8CF45)
│   ├── js/app.js       # Cotizador 30s a WhatsApp + eventos dataLayer
│   └── img/            # 12 fotos reales optimizadas a WebP + OG JPG + logos
```

## Vista previa local

Abrí una terminal en esta carpeta y ejecutá:

```powershell
python -m http.server 8080
```

Luego visitá `http://localhost:8080`. También podés probar preselección por URL: `http://localhost:8080/?servicio=volteo#cotizar` o `?servicio=colaborativo#cotizar`.

## Qué incluye

- **Hero optimizado para celular** con foto real en campo, promesa clara para `Villa Pehuenia-Moquehue`, reducción `10 a 1`, factura, seguro y ART.
- **Franja Próxima Ruta ChiruChip** interactiva (con aviso de seña previa para localidades fuera de Villa Pehuenia-Moquehue).
- **Los 4 servicios** (chipeado de ramas, volteo en altura, trozado y picado de leña) con enlace directo al cotizador preseleccionado.
- **Chipeado Colaborativo** destacado en bordó (`#7D2F3D`).
- **Comparador Antes / Después** y galería real.
- **Cotizador de 30 segundos** en 4 pasos con vista previa en vivo, botón `Copiar mensaje` y enlace dinámico `https://wa.me/5492995805348?text=...`.
- **Preguntas frecuentes** reales (sin inventar ratings, precios ni reseñas).
- **Eventos listos para GA4 / GTM** en `window.dataLayer`: `click_whatsapp_cotizador`, `click_whatsapp_directo`, `select_zona_ruta`, `click_colaborativo`, `scroll_trabajos`.

## Pendiente antes de publicar en dominio

1. Confirmar el **dominio** (`chiruchip.com.ar` o `chiruchip.ar`) y reemplazar `REEMPLAZAR-DOMINIO-CHIRUCHIP` en `sitemap.xml` (y sumar `<link rel="canonical">` y URL absoluta en `og:image` dentro de `index.html`).
2. Confirmar **horarios reales** de atención para actualizar el footer (y opcionalmente agregar `openingHours` al JSON-LD).
3. Confirmar **tipo de factura (A/B)** para mencionarlo en el FAQ si desean.
4. Agregar **fechas concretas** en `Próxima Ruta ChiruChip` cuando definan salidas a Aluminé, Junín de los Andes o San Martín de los Andes.
5. Conectar el contenedor de **GA4 / Google Tag Manager** (y Meta Pixel si activan pauta).
