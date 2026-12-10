# 0001. La cuenta es del administrador, no del conjunto

Fecha: 2026-12-09. Estado: aceptada.

## Contexto

Neivor, Properix, Hipal, Propiedata, Comunidad Feliz y Tu360 le venden al conjunto. Un administrador con varios conjuntos tiene que entrar a una herramienta distinta por cada uno, y ningún conjunto va a pagar por una función que junta información de otros conjuntos.

## Decisión

El administrador paga y es dueño de la cuenta. Cada conjunto es un espacio dentro de ella. Si el administrador deja un conjunto, no se lleva nada: datos, documentos e historial se quedan con el conjunto. Quorum prepara la transición para quien llega y, después, el administrador puede eliminar ese conjunto de su cuenta. Al eliminarlo, Quorum borra sus datos; entregarlos es responsabilidad del administrador.

## Consecuencias

- Todo dato se guarda con referencia al conjunto, y todo conjunto pertenece a un administrador. Las consultas siempre filtran por administrador.
- Hay que poder exportar un conjunto completo (datos, documentos e historial) para la transición y luego borrarlo de verdad.
- No competimos en contabilidad ni recaudo, que lo paga el conjunto.
