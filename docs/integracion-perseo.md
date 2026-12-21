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
| Plan de cuentas de la hoja de vida (IdPucAfecta) | `/payroll/accounting-plans` (solo activos) |
| Servicios › Puntos de venta | `/payroll/pharmacy/links` (GET, POST), `/credits?from&to`, `/credits/approve`, `/credits/reject` |
| Servicios › Pagos por tesorería | `/payroll/outputs/treasury/payments/{año}/{mes}`, POST, PUT `/{id}` |
| Dotación › Inventario | `/payroll/uniforms/stock`, `/articles`, `/suppliers`, POST `/stock/intake` |
| Dotación › Configurar (tipos, dotaciones, artículos, tipos de artículo, proveedores) | `/payroll/uniforms/types`, `/packages`, `/articles`, `/article-types`, `/suppliers` |
| Prestaciones › Generar cesantías y primas | POST `/payroll/social-benefits/generate` (clase C o P) |

## Diferencias y pendientes que requieren decisión

1. **Plan de cuentas que aplica (IdPucAfecta)**: resuelto; la hoja de vida lo toma de
   `/payroll/accounting-plans` y guarda el código.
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
10. **Créditos de estudio y retroactivo**: rediseñadas siguiendo el PHP (ver más abajo). Créditos no tiene
    listado general (solo por empleado).

11. **Puntos de venta**: perseo_java no permite editar ni inactivar enlaces; "Caja" se muestra con el
    archivo remoto (`remote_file`) del enlace.
12. **Pagos por tesorería**: el backend no guarda "valor de ajuste" ni tipo de liquidación; el listado
    trae los meses del año en curso.
13. **Dotación › Inventario**: no hay kardex (movimientos) en perseo_java y el ingreso no guarda factura
    ni fecha; las tallas ofrecidas son las que ya existen en inventario.
14. **Prestaciones**: anticipos de cesantías está conectado (ver más abajo). Los listados de cesantías,
    primas, extralegales, quinquenios y vacaciones siguen con datos de ejemplo porque perseo_java no expone
    esos listados (solo saldos por contrato); se pidieron al backend. "Generar" sí está conectado.

## Pantallas rediseñadas siguiendo el PHP

### Aportes PILA (`/seguridad-social/pila`)

Igual que EstructuraAportes del PHP: por periodo abierto y unidad de negocio (unidad de pago del área), más
la planilla de pasantes.

| Acción | Endpoint |
|---|---|
| Periodos abiertos | GET `/payroll/outputs/pila/open-periods` |
| Unidades y cuáles ya se generaron | GET `/catalogs/business-units`, GET `/payroll/outputs/pila/generated-units` |
| Consultar unidad | GET `/{año}/{mes}/units/{unidad}` (encabezado, cerrada, advertencias) y `/summary` |
| Consultar pasantes | GET `/{año}/{mes}/interns/header` y `/summary` |
| Generar / regenerar | POST `/{año}/{mes}/units/{unidad}` (las advertencias solo vienen aquí) |
| Cerrar mes | POST `/{año}/{mes}/units/{unidad}/close` |
| Archivo plano | GET `.../file` (unidad o pasantes) |

### Ajustes y visto bueno PILA (`/seguridad-social/visto-bueno`)

Une AjusteSeguridadSocial y VistoBuenoSeguridadSocial del PHP. El formulario deja editar los mismos campos
que el PHP (tipo de cotizante, salario integral, novedades ING/RET/VSP/VST/SLN/IGE/LMA/VAC, días, IBC y
montos de fondos, fechas); el resto se conserva de la línea original en el backend.

| Acción | Endpoint |
|---|---|
| Empleados con planilla | GET `/payroll/outputs/pila/{año}/{mes}/employees` |
| Líneas del empleado | GET `/{año}/{mes}/employees/{id}/lines` |
| Borradores del empleado | GET `/drafts?year&month&employeeId` |
| Ajustar línea | PUT `/lines/{lineId}/draft` `{fields}` |
| Nueva línea | POST `/drafts` `{year, month, employee_id, fields}` |
| Copiar línea | POST `/lines/{lineId}/copy` |
| Eliminar borrador | DELETE `/drafts/{id}` |
| Pendientes y aprobados | GET `/drafts/review` |
| Dar / quitar VoBo | POST `/drafts/{id}/approve` · `/unapprove` |

Pendiente de validar contra datos reales: el formato de los campos que espera `fields` (el PHP rellena con
ceros días e IBC; la pantalla envía el valor digitado y el backend aplica el relleno).

### Vale menú (`/servicios/vale-menu`)

Une Valemenu, CausacionMenu y ReporteValeMenu del PHP en cuatro pestañas. Centro = código del centro de
costo; subcentro = código legado del subcentro (`legacy_id` de `/catalogs/sub-cost-centers`).

| Acción | Endpoint |
|---|---|
| Calendario del mes del funcionario | GET `/payroll/meal-vouchers/employees/{id}?year&month` |
| Valor del menú (≤ 2 SMLV: menú 1) | GET `/employees/{id}/category` |
| Autorizar días | POST `/payroll/meal-vouchers` `{employee_id, dates, center, sub_center, observation}` |
| Anular autorización | DELETE `/{id}` |
| Entregar (hoy o fecha especial) | POST `/deliveries` `{employee_id, date}` |
| Entregas de hoy / anular entrega | GET `/deliveries/today` · DELETE `/deliveries/{id}` |
| Cuentas por centro | GET/POST/PUT/DELETE `/accounting-parameters` (DELETE inactiva) |
| Causar y enviar a Siesa / externos | POST `/accrual?from&to` · POST `/externals?from&to` |
| Reportes | GET `/reports/deliveries?months&date` · GET `/reports/externals?months` |

Brecha: la grabación de novedades de nómina por vales entregados (NovedadesMenu del PHP,
`crearNovedadEmpleado`) no tiene endpoint en perseo_java; la pantalla lo indica con un aviso.

### Viáticos (`/servicios/viaticos` y `/servicios/viaticos/autorizacion`)

Sigue SolicitudViaticos, ParametrosViaticos y la autorización del PHP: tarifas por jerarquía del cargo,
necesidades (aéreo, intermunicipal, municipal, recorrido, alojamiento, alimentación, otros), traslados casa
↔ aeropuerto/terminal y VoBo de jefe de área, jefe de unidad y nómina. El formulario muestra una vista previa
del cálculo con la misma regla de `TravelCalculator`; el valor oficial es el que devuelve el backend.

| Acción | Endpoint |
|---|---|
| Jerarquía, jefes y tarifas del funcionario | GET `/payroll/travel-requests/hierarchy/{employeeId}` |
| Listado (P, A, T; salida desde) | GET `/payroll/travel-requests?status&from` |
| Detalle / crear / editar (solo sin VoBo) | GET `/{id}` · POST · PUT `/{id}` |
| Dar / quitar VoBo (A, U, N) | POST · DELETE `/{id}/approvals/{tipo}` |
| Tarifas por jerarquía | GET · PUT `/payroll/travel-requests/parameters` |
| Departamentos y municipios (DIVIPOLA) | GET `/catalogs/states` · GET `/catalogs/states/{id}/cities` |

El id del municipio son sus 3 dígitos dentro del departamento (Armenia = 63 / 1). Si el catálogo no responde
(404/503), la pantalla deja digitar los códigos. Pendiente de verificar con datos: que los códigos de
Maestra.Departamentos/Municipios del legado sean DANE.

### Dotación: tallas y entrega (`/dotacion/tallas`, `/dotacion/entrega`)

Siguen TallasEmpleado, CargueTallasEmpleados, EntregaDotacion y ContabilizacionDotacion del PHP. Las tallas
son una por tipo de artículo que lleva talla (`size_kind` distinto de NO-APLICA) y la entrega es por paquete,
solo de lo pendiente; la talla y la salida de inventario las resuelve el backend con las tallas del empleado.
La hoja de vida del empleado también muestra estas tallas.

| Acción | Endpoint |
|---|---|
| Colaboradores por unidad y área | GET `/payroll/uniforms/employees/eligible?businessUnitId&areaId` |
| Tipos de artículo | GET `/payroll/uniforms/article-types` |
| Tallas del empleado / guardar / retirar | GET · PUT · DELETE `/employees/{id}/sizes` |
| Cargue masivo | validación en el frontend y PUT `/employees/{id}/sizes` por fila |
| Buscar inscritos por documento | GET `/employees/enrolled?document` |
| Paquetes / pendientes del empleado | GET `/packages` · GET `/packages/{id}/pending?employeeId` |
| Entregar | POST `/deliveries` `{package_id, employee_id, lines[{article_id, quantity, voucher_reference}]}` |
| Historial y artículos entregados | GET `/deliveries` · GET `/deliveries/{id}/items` |
| Contabilizar / enviar a Siesa | GET `/accounting?month` · POST `/accounting` · POST `/accounting/siesa` |

### Créditos de estudio (`/nomina/creditos-estudio`)

Sigue CreditoEstudio_view.php: se busca el funcionario, se muestra contrato, salario, capacidad de pago y
última/próxima nómina, sus créditos vigentes y el formulario de crédito nuevo. "Liquidar" aplica en el
frontend las mismas validaciones y mensajes de CreditoEstudio.js (tope de 5 SMMLV, cuotas de prima según
modalidad, capacidad de pago); las dos advertencias que el PHP muestra sin bloquear (valor mayor al salario
cuando gana menos de 2 SMMLV, más de 12 cuotas en frecuencia no mensual) se muestran igual sin bloquear.
Con cuota variable se registran las cuotas una a una antes de liquidar. Cada crédito vigente abre un panel con
cuotas en nómina, abonos de tesorería, abono (reliquidación en cuota fija como `liquidar_pago`) y anulación.

| Acción | Endpoint |
|---|---|
| Tipos de crédito | GET `/payroll/study-credits/types` |
| Estado del empleado y créditos vigentes | GET `/payroll/study-credits/employees/{id}` |
| Liquidar / guardar | POST `/plan` · POST `/payroll/study-credits` |
| Detalle (cuotas y abonos) | GET `/payroll/study-credits/{id}` |
| Liquidar abono / abonar | POST `/{id}/payments/plan` · POST `/{id}/payments` |
| Anular | POST `/{id}/cancel` |

No se replican los bloqueos por cantidad de créditos escolares/universitarios del año: en el PHP están
desactivados (el controlador fija los conteos en 0 desde el ticket 51973).

### Ajuste de salario y retroactivo (`/nomina/retroactivo`)

Sigue Retroactivo_view.php: filtro por condición sobre el salario mensual (menor, mayor, igual, entre), unidades,
bases salariales (X horas, fijos, X horas médicos), funcionarios a incluir o excluir, tipo de aumento
(porcentaje, aumento fijo, nuevo salario), meses y periodo desde, fecha del cambio de salario y cambios/año.
"Buscar" simula y muestra funcionarios afectados, resumen por concepto con su equivalencia y detalle por
funcionario. Las acciones son las del PHP con los mismos textos de confirmación: "Ajustar" (solo salario) y
"Ajuste + Retroactivo", que solo aparece con las equivalencias completas. "Hacer solo retroactivo" no se
incluyó porque en el PHP está comentado; tampoco el selector de año ni la marca de conceptos a ignorar, que en
el PHP no envían valor. La pestaña Equivalencias edita la tabla de conceptos equivalentes.

| Acción | Endpoint |
|---|---|
| Conceptos / equivalencias | GET `/payroll/retroactive/concepts` · GET y PUT `/payroll/retroactive/equivalences` |
| Simular (Buscar) | POST `/payroll/retroactive/simulation` |
| Solo ajustar salario | POST `/payroll/retroactive/salary-adjustment` |
| Ajuste + retroactivo | POST `/payroll/retroactive` |

Supuestos: el tipo "Nuevo salario" (NS en el PHP) se envía como `VA` y la condición "Igual" (`==`) como `=`.
Los funcionarios por unidad se filtran en el frontend por el nombre de la unidad del empleado.

### Anticipos de cesantías (`/prestaciones/anticipos`)

Sigue CesantiasYPrimas::anticiposCesantias: se busca el funcionario, se muestra la liquidación al corte de la
última nómina (periodo, días, salario base, cesantías e intereses del periodo y disponibles) y sus anticipos
activos con anulación. El formulario pide fecha de solicitud, fecha de pago, motivo, valor, observación y,
en los motivos con contrapartida, el memorando. Los intereses a pagar se calculan como en el PHP:
valor × (días × 12 / 360) / 100, más los intereses anteriores si se retira todo lo disponible.

| Acción | Endpoint |
|---|---|
| Motivos | GET `/payroll/severance-advances/types` |
| Liquidación disponible | GET `/payroll/severance-advances/{employeeId}/quote` |
| Anticipos activos | GET `/payroll/severance-advances/{employeeId}` |
| Registrar / anular | POST `/{employeeId}` · DELETE `/{employeeId}/{controlId}` |

Pendientes pedidos al backend: el quote no trae el embargo de cesantías ni el de intereses (se envían en 0);
no hay endpoint para cargar la plantilla del memorando (se escribe a mano) ni para imprimir el anticipo.
Los "intereses anteriores" se toman como intereses disponibles menos intereses del periodo.

## Pantallas que deben rediseñarse para conectarse

El backend replica el PHP y estas pantallas de la fase 1 usan un modelo distinto:

- Programación de turnos, archivos (banco, nómina electrónica, contable), retención e informes:
  pendientes de revisar contra `/payroll/outputs/*` y `/payroll/shift-schedulers`.

## Pantallas aún con datos de ejemplo

Vinculación (requisición de personal), actualización de datos, tablas sin endpoint (servicios, estado
civil, parentescos, profesiones, documentos, ciudades, PUC, acumuladores, distribución, centros por
usuario), simulador, y los módulos del lote 4 (prestaciones, archivos, retención, informes, programación de turnos, servicios, dotación, inicio).
