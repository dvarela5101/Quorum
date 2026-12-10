# 0001. La cuenta es del administrador, no del conjunto

Fecha: 2026-12-09. Estado: aceptada.

## Contexto

Neivor, Properix, Hipal, Propiedata, Comunidad Feliz y Tu360 le venden al conjunto. Un administrador con varios conjuntos tiene que entrar a una herramienta distinta por cada uno, y ningún conjunto va a pagar por una función que junta información de otros conjuntos.

## Decisión

El administrador paga y es dueño de la cuenta. Cada conjunto es un espacio dentro de ella. Si el administrador deja un conjunto, se lleva su historial de gestión, y los datos personales y documentos del conjunto pasan al nuevo administrador o al consejo.

## Consecuencias

- Todo dato se guarda con referencia al conjunto, y todo conjunto pertenece a un administrador. Las consultas siempre filtran por administrador.
- Hay que poder separar el historial de gestión de los datos del conjunto al momento de la salida.
- No competimos en contabilidad ni recaudo, que lo paga el conjunto.
