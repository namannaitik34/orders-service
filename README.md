# orders-service

A small sample shop backend written in TypeScript on `node:http`, with no runtime
dependencies. It is a sample service made for testing: the data is invented, it is
kept in memory, and the included traffic is synthetic.

## Requirements

Node.js 24 or newer.

## Run

```sh
npm ci --ignore-scripts
npm start          # http://127.0.0.1:3000
npm run traffic    # in a second terminal
```

`npm run traffic -- --fast` sends a condensed run that finishes in under 20 seconds.

| Variable              | Default                 | Used by | Meaning                            |
| --------------------- | ----------------------- | ------- | ---------------------------------- |
| `PORT`                | `3000`                  | server  | Listening port                     |
| `HOST`                | `127.0.0.1`             | server  | Listening address                  |
| `LOG_FILE`            | `logs/service.log`      | server  | JSON-lines log file                |
| `BASE_URL`            | `http://127.0.0.1:3000` | traffic | Service to send requests to        |
| `TRAFFIC_INTERVAL_MS` | `2000`                  | traffic | Pause between requests             |
| `TRAFFIC_HOURS`       | `6`                     | traffic | Period over which the mix broadens |

## Endpoints

| Method | Path                        |
| ------ | --------------------------- |
| GET    | `/health`                   |
| GET    | `/products?page=&size=`     |
| GET    | `/products/:id`             |
| GET    | `/stock/:id`                |
| POST   | `/cart/price`               |
| POST   | `/shipping/quote`           |
| GET    | `/orders?page=&size=`       |
| POST   | `/orders`                   |
| GET    | `/orders/:id`               |
| POST   | `/orders/:id/cancel`        |
| GET    | `/reports/sales?day=`       |

## Logging

Each request adds one JSON line to the log file. Completed requests have level
`info`; unhandled errors are answered with HTTP 500 and logged with level `error`,
including the stack trace and the request.

## Development

```sh
npm run typecheck
npm test
npm run coverage   # writes coverage/lcov.info
```

## License

MIT

## Known limits

This service was written as a repair target for [night-alert-desk](https://github.com/namannaitik34/night-alert-desk). It contains several bugs placed on purpose, which show up as errors for unusual requests. Don't use it for real orders.
