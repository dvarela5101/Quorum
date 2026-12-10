# Diseño de la interfaz

Propuesta del 2026-12-10, pedida por Yeiner. Todavía no es una decisión: falta probarla con personas reales (regla 10 de `pantallas-para-mayores`) y fijar el stack en un ADR.

- `propuesta-frontend.md`: paleta, letra, pantallas, stack y decisiones abiertas.
- `tokens.css`: única fuente de colores, letra y espacios. Sigue el tema del sistema (oscuro azul noche o claro); se fija con `<html data-tema="claro">` o `"oscuro"`. El color de estado va solo en las etiquetas.
- `contraste.md`: los 25 pares de texto y fondo medidos en los dos temas, todos AA.
- `verificar-contraste.py`: vuelve a medir el contraste. Corre `python3 docs/diseno/verificar-contraste.py docs/diseno/tokens.css` después de cambiar un color.
- `prototipos/`: fuentes de las pantallas del lienzo de diseño (paleta, inicio en escritorio y celular en los dos temas, obras, daños y solicitudes). Se ven en el lienzo: https://claude.ai/artifact/6SYnqhH91vCh9qsrXay9m3. Los archivos `.dc.html` necesitan el editor del lienzo para mostrarse; aquí quedan como referencia.
- Moodboard en Canva: https://canva.link/xgfzwda8ttxlm5y

Los datos de los prototipos (Gloria, Los Almendros, proveedores, montos) son de ejemplo.
