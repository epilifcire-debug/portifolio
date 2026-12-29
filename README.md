# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Duas etapas no painel (v1.4.0)
O `/admin` pede a senha e o código do Google Authenticator (cadastro com QR na primeira vez). No Supabase, rodar `supabase/migrations/20261229000100_duas_etapas.sql`; depois do cadastro, `supabase/duas-etapas-obrigatoria.sql`. Detalhes e saída para celular perdido em `docs/duas-etapas.md`.
