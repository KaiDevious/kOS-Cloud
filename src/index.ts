import "dotenv/config";
import express from "express";
import helmet from "helmet";

const app = express();
const port = Number(process.env.PORT ?? 8080);

app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "kOS-Cloud",
  });
});

app.get("/", (_request, response) => {
  response.status(200).json({
    name: "kOS-Cloud",
    status: "running",
    health: "/health",
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(\`kOS-Cloud listening on port \${port}\`);
});
