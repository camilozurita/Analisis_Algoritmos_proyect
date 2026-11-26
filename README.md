# FibraPlan — React + Vite

Primera versión de una aplicación académica para representar una red de fibra óptica y optimizarla mediante el algoritmo de Kruskal.

## Requisitos

- Node.js 18 o superior
- npm

## Ejecutar en Windows (PowerShell)

1. Descomprime la carpeta `fibraplan-react`.
2. Abre una terminal dentro de esa carpeta.
3. Instala las dependencias:

   ```powershell
   npm install
   ```

4. Inicia el servidor de desarrollo:

   ```powershell
   npm run dev
   ```

5. Abre en el navegador la dirección local que muestre Vite (normalmente `http://localhost:5173`).

## Pantallas incluidas

- **Introducción:** explica el objetivo del proyecto y el algoritmo de Kruskal.
- **Simulador:** permite agregar nodos, crear conexiones y asignar distancias en metros.
- **Optimización:** ejecuta Kruskal, resalta el árbol de expansión mínima y calcula distancia y costo estimado.
- **Vista urbana:** muestra el camino dentro del árbol desde el nodo `Central` hasta el destino seleccionado.

## Supuestos académicos

- El nodo `Central` es el origen fijo.
- Las conexiones son bidireccionales.
- El peso de cada arista es la distancia en metros.
- El costo estimado es de **100 Bs por metro**.
- Kruskal genera un árbol de expansión mínima; no garantiza redundancia ante cortes de cable.
- El recorrido mostrado en el mapa es el camino entre Central y el destino dentro del árbol de expansión mínima. No es necesariamente la ruta más corta entre todos los caminos posibles (ese sería otro problema, por ejemplo, Dijkstra).
- El mapa es esquemático y no utiliza coordenadas geográficas reales.

## Compilar para producción

```powershell
npm run build
```

La versión compilada queda en `dist/`.


## Configuración de React

El proyecto incluye `vite.config.js` con el complemento oficial de React para que Vite transforme correctamente los componentes JSX.
