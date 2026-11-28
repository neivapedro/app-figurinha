# Figurinhas

App (PWA) para iPhone: cria figurinhas para o WhatsApp a partir de fotos, texto e emoji. Sem anúncios, sem conta, sem servidor. Tudo fica no próprio aparelho. Abre no Safari e fica na Tela de Início, em tela cheia.

Mesma base do app-pace-esteira (React + Vite + TypeScript, GitHub Pages).

## O que o app faz

- **Criar:** escolher foto da galeria, tirar foto na hora ou começar só com texto/emoji.
- **Editor** (figurinha de 512 × 512, com o recorte de adesivo):
  - **Mover:** arraste; com dois dedos, amplie e gire. Cada texto e emoji é um item separado.
  - **Recortar:** tira o fundo por IA, no aparelho (baixa o modelo, ~40 MB, na 1ª vez; precisa de internet só nessa vez).
  - **Varinha:** toque no fundo para apagar a cor parecida. Funciona sem internet.
  - **Apagar / Restaurar:** pincel para acertar o recorte.
  - **Contorno:** borda branca (ou colorida) que acompanha a forma, como um adesivo.
  - **Texto** (6 fontes, cor e borda) e **Emoji**.
  - Desfazer (até 10 passos nos pixels da foto).
- **Coleção:** guarda as figurinhas (IndexedDB), com favoritas, seleção em lote e compartilhar várias de uma vez.
- **Compartilhar:** abre a folha de compartilhar do iPhone (WhatsApp, Fotos, Arquivos).

### Limite importante

O botão "Adicionar ao WhatsApp" direto exige um app nativo de iPhone (conta de desenvolvedor Apple, US$ 99/ano). Como PWA, o caminho é **Compartilhar → WhatsApp** (ou salvar nas Fotos e criar a figurinha dentro do WhatsApp).

O arquivo sai em WebP quando o Safari sabe gerar, senão em PNG com fundo transparente (Ajustes → Formato).

## Rodar localmente

```bash
npm install
npm run dev     # app em http://localhost:5173
npm test        # testes (recorte, geometria)
npm run build
```

Ícone e telas de abertura: `python3 scripts/gerar-icones.py` (precisa do Pillow).

## Colocar no ar (uma vez)

1. **Settings → General → Danger Zone → Change visibility → Public** (o GitHub Pages grátis exige repositório público).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Faça o merge na `main` ou rode **Actions → Publicar app → Run workflow**.

O app fica em <https://neivapedro.github.io/app-figurinha/>. No iPhone, abra no **Safari**, toque em **Compartilhar → Adicionar à Tela de Início** e abra pelo ícone.

## Publicar uma mudança

O service worker troca de versão sozinho a cada publicação (vem do hash do commit). O app confere a versão ao voltar para ele e recarrega se houver uma nova.

## Licenças

O recorte por IA usa [@imgly/background-removal](https://github.com/imgly/background-removal-js) (AGPL-3.0). O código deste app é público, então a licença é atendida para uso pessoal.
