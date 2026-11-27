This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Study session scheduling

Open `/personal` to manage a timetable in Hong Kong time. Select a date in the monthly calendar to see its schedule and add bookable study times or private blocks. The weekly timetable, monthly list, and day list are also available. Each invitation link can book one session within seven days. Guests choose an open time and leave their name and email. Confirmation appears on the booking link.

Set `PERSONAL_ADMIN_PASSWORD` to a randomly generated password of at least 24 characters in `.env.local` or in the deployment environment. Changing it expires existing admin sessions.

For local development with Node.js 24, the app stores scheduling data in `.personal/study-sessions.sqlite`. To enable scheduling on a serverless deployment, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` using the database’s standard read/write REST credentials. Use a separate database for each environment. For a self-hosted Node.js 24 server, `PERSONAL_DB_FILE` can instead point to a SQLite file on a persistent, writable volume. Production requires one of these storage configurations.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
