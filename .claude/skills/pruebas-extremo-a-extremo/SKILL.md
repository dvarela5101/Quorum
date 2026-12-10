---
name: pruebas-extremo-a-extremo
description: Pruebas de extremo a extremo en Quorum, que recorren un flujo completo como lo viviría la persona, desde el mensaje de WhatsApp hasta lo que ve el administrador en pantalla. Úsala en la fase de prueba del ciclo y al planear qué escenarios cubrir de punta a punta.
---

# Pruebas de extremo a extremo

Una prueba de extremo a extremo arma el sistema completo (base de datos, servidor, interfaz) y recorre un flujo como lo haría una persona. Es lenta, así que se usa poco y para lo que más importa.

## Qué cubrir

- Por cada funcionalidad, el **camino principal** de su escenario más importante y **un caso que debe fallar o bloquearse**. El resto de escenarios va en pruebas unitarias o de integración.
- Escribe los flujos con palabras del dominio. Ejemplo: "Un residente reporta una fuga por WhatsApp, Quorum crea la tarea en Torre 2, el proveedor fijo recibe el mensaje y la administradora ve la tarea en amarillo".

## Servicios externos

Nunca uses WhatsApp, la IA ni el correo reales en estas pruebas.

- **WhatsApp:** simula los mensajes que entran enviando al webhook de Quorum el mismo JSON que manda Meta, guardado como ejemplo en el repo. Los mensajes que salen se capturan con un doble y se revisa su contenido.
- **IA:** usa un doble que devuelva respuestas fijas por caso, incluida una de baja confianza que mande el reporte a la bandeja Revisar.
- **Tiempo:** los plazos (24 horas, 48 horas, 3 días hábiles) se prueban moviendo un reloj falso, nunca esperando.

## Interfaz

Herramienta según el stack. Para web, la opción recomendada es Playwright. Las pruebas de pantalla:

- Buscan los elementos por el texto o el rol que ve la persona ("Aprobar", "Bombillo dañado en Torre 3"), no por clases CSS.
- Se corren también en tamaño de celular, porque así trabaja la usuaria principal.
- Revisan las reglas de `pantallas-para-mayores` que se pueden medir: tamaño de letra, alto de botones, que el color siempre lleve palabra e ícono.

Mientras no haya framework web ni servidor, el recorrido se prueba con Vitest en `tests/recorrido/`, usando solo la interfaz pública del módulo y el reloj falso de `tests/apoyo/reloj-falso.ts`. Se corre con `npm test -- tests/recorrido`. Los comandos de Playwright se agregan aquí cuando una tarea elija el framework web.
