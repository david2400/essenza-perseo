# Integración essenza-perseo ↔ perseo_java (fase 2)

## Cómo funciona

- `PERSEO_DEMO=true` → todas las pantallas usan los datos de ejemplo en memoria (fase 1).
- `PERSEO_DEMO=false` (o sin definir) → las pantallas **conectadas** leen y escriben en perseo_java
  (`PERSEO_API_URL`, prefijo `/api`, JSON snake_case, token Bearer de la sesión). Las pantallas sin
  endpoint siguen con datos de ejemplo y muestran la etiqueta "Datos de ejemplo".
- Nombres, documento y sexo de las personas viven en access_control (`ACCESS_CONTROL_API_URL`,
  `/api/access_control/clients`). El BFF los cruza con `external_person_ref` (= `id_client`).
- Cada dominio tiene `server/domains/<grupo>/<feature>/perseo.ts` (adaptador) y su `repository.ts`
  decide la fuente con `modoDemo()` (`server/lib/fuente-datos.ts`). Pantallas, queries y actions no
  cambian entre modos.
- Lecturas de catálogos memoizadas por request (`server/lib/perseo-catalogos.ts`) para evitar N+1.

## Pantallas conectadas

| Pantalla | Endpoints perseo_java |
|---|---|
| Tablas: unidades, áreas, cargos, tipos de contrato, jornadas, EPS/AFP/cesantías/cajas/ARL, tarifas ARL, frecuencias, motivos de retiro, tipos de estudio, calificadores, hábitos, opciones, antecedentes, bancos, centros de trabajo, centros y subcentros de costo | `/catalogs/*` (GET, POST, PUT `/{id}`, POST `/{id}/activate|deactivate`) |
| Configuración › Conceptos | `/payroll/concepts` |
| Nómina › Equivalencias | `/payroll/retroactive/equivalences` (GET, PUT lista completa) |
| Selects de formularios (catálogos) | `/catalogs/*` (solo activos) |
| Empleados: listado, hoja de vida, crear/editar | `/payroll/employees`, `/payroll/employees/files[/{id}]`, `/files/by-document`, `/{id}/dependents`, `/spouses`, `/education`, `/health-profile`, `/payroll/contracts`, access_control `/clients` |
| Contratos, otro sí, retiros | `/payroll/contracts`, `/{id}/amendments`, PUT `/{id}`, `/{id}/terminate`, `/employee/{id}` |
| Aspirantes | `/payroll/applicants` (paginado), `/approved`, `/{id}/approve`, DELETE |
| Inhabilidades | `/payroll/disqualification-checks?year&month`, `/payroll/employees/{id}/disqualification-checks` (multipart), `/download-url`, DELETE |
| Periodos de nómina | `/payroll/periods` + transiciones (`precalculate`, `calculate`, `validate`, `approve`, `pay`, `close`, `void`), `/payroll/reporting/periods/{id}/summary` |
| Novedades y plano DDN | `/payroll/novelties` (POST, `/{id}/reject`), `/payroll/contracts/employee/{id}/active` |
| Parámetros de nómina | `/payroll/parameters`, `/by-code/{code}/versions` (GET y POST versión nueva) |
| Prenómina | `/payroll/settlements?payrollPeriodId=`, `/{id}/details`, POST `/payroll/runs` |
| Liquidación definitiva (acciones) | `/payroll/final-settlements/{empleado}/generate`, `/post` |

## Diferencias y pendientes que requieren decisión

1. **Plan de cuentas que aplica (IdPucAfecta)**: el PHP lo lee de `Nomina2..PucAfecta`; perseo_java no
   expone ese catálogo y la hoja de vida lo exige para empleados de planta. Hasta tenerlo, crear un
   empleado de planta falla con "El campo: Plan de cuentas aplica, es obligatorio".
2. **Ciudades, parentescos, profesiones y estado civil** viven en el servicio de parámetros; la hoja de
   vida envía `residence_city_id` vacío y muestra códigos de parentesco/profesión.
3. **Centro de costo contable del empleado** (`accounting_cost_center_code`): se envía el `legacy_id`
   del subcentro; confirmar que corresponde a `IdSubCentro` del PHP.
4. **Estado civil**: se usan los códigos del PHP (S, C, U, D, V). Se cambió "Separado(a)" por
   "Divorciado(a)" para coincidir con el PHP.
5. **Aspirantes**: perseo_java solo tiene Aspirante → Aprobado → Contratado. Los estados "En proceso" y
   "Rechazado" de la pantalla no existen en el backend.
6. **Novedades**: "Anular" se envía como rechazo (`/reject`), único mecanismo del backend para retirar
   una novedad pendiente.
7. **Liquidación definitiva**: perseo_java no expone el detalle ni el paso de la liquidación; los valores
   en pantalla son la estimación local y el estado se recuerda en memoria del servidor.
8. **Inhabilidades**: la pantalla se rehízo como en el PHP (certificado mensual por empleado); la versión
   de fase 1 (tipo y resultado de consulta) no existía en el PHP.
9. **Listados grandes**: empleados y novedades traen todo el universo (perseo_java no pagina esos
   endpoints) y access_control `/clients` devuelve todas las personas.
10. **Créditos de estudio y retroactivo**: el backend replica el PHP (modalidades S/P/M, cuotas de prima,
    bases SF/SH/SHE, condiciones y rangos); las pantallas de fase 1 son más simples y deben rediseñarse
    antes de conectarlas. Créditos no tiene listado general (solo por empleado).

## Pantallas aún con datos de ejemplo

Vinculación (requisición de personal), actualización de datos, tablas sin endpoint (servicios, estado
civil, parentescos, profesiones, documentos, ciudades, PUC, acumuladores, distribución, centros por
usuario), simulador, créditos de estudio, retroactivo, y los módulos del lote 4 (prestaciones, seguridad
social/PILA, archivos, retención, informes, programación de turnos, servicios, dotación, inicio).
