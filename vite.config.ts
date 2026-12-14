import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'local-ai-api',
    configureServer(server) {
      Object.assign(process.env, loadEnv(mode, process.cwd(), 'GROQ_'));
      server.middlewares.use('/api/chat', async (req, res) => {
        let body = '';
        for await (const chunk of req) body += chunk;
        const request = req as typeof req & { body: string };
        request.body = body;
        const { default: handler } = await import('./api/chat.js');
        const response = res as typeof res & { status: (code: number) => typeof response; json: (value: unknown) => typeof response };
        response.status = (code: number) => { response.statusCode = code; return response; };
        response.json = (value: unknown) => { response.setHeader('Content-Type', 'application/json'); response.end(JSON.stringify(value)); return response; };
        await handler(request, response);
      });
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 8081,
  },
}));
