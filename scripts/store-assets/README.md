# Imagens da Play Store

Gera as 6 capturas (1080 × 1920) e o gráfico de recursos (1024 × 500) de cada idioma em `docs/store-assets/<idioma>/`.

```
npx expo export -p web
node scripts/store-assets/serve.js "$PWD/dist" &       # site em http://localhost:8090/inteligencia-transcendental
node scripts/store-assets/raw.js /tmp/raw              # capturas cruas
node scripts/store-assets/card.js /tmp/raw "$PWD"      # card de Stories recortado
node scripts/store-assets/compose.js /tmp/raw docs/store-assets "$PWD"
```

Precisam do `playwright-core` e do Chromium em `/opt/pw-browsers` (ambiente do Claude Code na nuvem).
As frases de destaque ficam em `captions.json`. Depois, converta os PNG para JPEG (a Play Store não aceita transparência).
