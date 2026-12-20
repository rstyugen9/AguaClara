# AguaClara
Sistema para gestionar solicitudes y entregas de agua por pipa en colonias con abasto irregular.
Versión: 1.0.0 · Node.js + SQLite

## Requisitos
Node.js 22.13 o superior (recomendado 24 LTS).

## Instalación y ejecución
```bash
cd 03_Software
npm install
npm run demo                 # carga datos ficticios y muestra el resultado
node src/cli.js ayuda        # lista de comandos
```
## Pruebas
```bash
cd 03_Software
npm test
```
## Entregables (se irán enlazando)
01_Documentacion_Tecnica · 02_Gestion_CI_CD · 03_Software · 04_Manual_de_Usuario · 05_Pruebas_y_Calidad · 06_Video_Demostrativo · 07_Colaboracion_Tecnica

## Estado de los entregables (corte de entrega)

| Entregable | Estado |
|---|---|
| 2. Repo y CI/CD | Parcial: pipeline, issues #1 a #7, PR #8 a #11, fallo controlado y su corrección. Falta release y rollback |
| 3. Software | Funcional: instalación y ejecución descritas arriba |
| 1, 4, 5, 6, 7 | Pendientes de entrega |

Evidencias de ejecución (GitHub Actions):
- Run inicial exitoso: https://github.com/rstyugen9/AguaClara/actions/runs/50567797575
- PR #8, README: https://github.com/rstyugen9/AguaClara/actions/runs/50571578995
- PR #9, cobertura CLI: https://github.com/rstyugen9/AguaClara/actions/runs/50581580303
- PR #10, acciones actualizadas: https://github.com/rstyugen9/AguaClara/actions/runs/50583016039
- PR #11 fallo controlado (rojo): https://github.com/rstyugen9/AguaClara/actions/runs/50584473902
- PR #11 corregido (verde): https://github.com/rstyugen9/AguaClara/actions/runs/50584708832

Licencia: ver LICENSE. Uso de IA: ver DECLARACION_IA.md.
